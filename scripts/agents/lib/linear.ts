/**
 * Minimal Linear GraphQL client for Atlas background agents (CIV-4024, CIV-4025).
 * The key comes from the caller (each agent has its own secret, e.g.
 * LINEAR_API_KEY_REVIEW_CRITIC, LINEAR_API_KEY_BUG_TRIAGE). Logs nothing.
 */

const ENDPOINT = 'https://api.linear.app/graphql';

export interface LinearComment {
  id: string;
  body: string;
  createdAt: string;
  author: string | null;
  parentId: string | null;
}

export interface LinearIssue {
  id: string;
  identifier: string;
  title: string;
  description: string;
  url: string;
  state: string;
  labels: string[];
  teamId: string;
  attachments: { title: string; url: string }[];
  comments: LinearComment[];
}

export class LinearClient {
  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    if (!apiKey) throw new Error('Linear API key missing');
  }

  async query<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const res = await this.fetchImpl(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: this.apiKey },
      body: JSON.stringify({ query, variables }),
    });
    const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
    if (!res.ok || body.errors?.length) {
      throw new Error(`Linear ${res.status}: ${body.errors?.map((e) => e.message).join('; ') ?? 'request failed'}`);
    }
    return body.data as T;
  }

  /** Issue by identifier (e.g. CIV-4025) with all comments and attachments. */
  async getIssue(identifier: string): Promise<LinearIssue> {
    type Raw = {
      issue: {
        id: string;
        identifier: string;
        title: string;
        description: string | null;
        url: string;
        state: { name: string };
        team: { id: string };
        labels: { nodes: { name: string }[] };
        attachments: { nodes: { title: string; url: string }[] };
        comments: {
          nodes: { id: string; body: string; createdAt: string; user: { name: string } | null; parent: { id: string } | null }[];
        };
      };
    };
    const d = await this.query<Raw>(
      `query($id: String!) { issue(id: $id) {
        id identifier title description url
        state { name } team { id }
        labels { nodes { name } }
        attachments(first: 100) { nodes { title url } }
        comments(first: 250) { nodes { id body createdAt user { name } parent { id } } }
      } }`,
      { id: identifier },
    );
    const i = d.issue;
    return {
      id: i.id,
      identifier: i.identifier,
      title: i.title,
      description: i.description ?? '',
      url: i.url,
      state: i.state.name,
      labels: i.labels.nodes.map((l) => l.name),
      teamId: i.team.id,
      attachments: i.attachments.nodes,
      comments: i.comments.nodes
        .map((c) => ({ id: c.id, body: c.body, createdAt: c.createdAt, author: c.user?.name ?? null, parentId: c.parent?.id ?? null }))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    };
  }

  /** Full-text search over issues (title, description, comments). */
  async searchIssues(term: string, first = 20): Promise<{ identifier: string; title: string; url: string; state: string }[]> {
    type Raw = { searchIssues: { nodes: { identifier: string; title: string; url: string; state: { name: string } }[] } };
    const d = await this.query<Raw>(
      `query($term: String!, $first: Int!) { searchIssues(term: $term, first: $first) {
        nodes { identifier title url state { name } } } }`,
      { term, first },
    );
    return d.searchIssues.nodes.map((n) => ({ identifier: n.identifier, title: n.title, url: n.url, state: n.state.name }));
  }

  /** An open issue (not completed or canceled) whose description contains `marker`, for dedupe. */
  async findOpenIssueByText(marker: string): Promise<{ identifier: string; url: string } | null> {
    type Raw = {
      searchIssues: { nodes: { identifier: string; url: string; description: string | null; state: { type: string } }[] };
    };
    const d = await this.query<Raw>(
      `query($term: String!) { searchIssues(term: $term, first: 50) {
        nodes { identifier url description state { type } } } }`,
      { term: marker },
    );
    const hit = d.searchIssues.nodes.find(
      (n) => !['completed', 'canceled'].includes(n.state.type) && (n.description ?? '').includes(marker),
    );
    return hit ? { identifier: hit.identifier, url: hit.url } : null;
  }

  async addComment(issueId: string, body: string): Promise<{ id: string; url: string }> {
    type Raw = { commentCreate: { success: boolean; comment: { id: string; url: string } } };
    const d = await this.query<Raw>(
      `mutation($input: CommentCreateInput!) { commentCreate(input: $input) { success comment { id url } } }`,
      { input: { issueId, body } },
    );
    if (!d.commentCreate.success) throw new Error('Linear commentCreate failed');
    return d.commentCreate.comment;
  }

  /**
   * Creates an issue, resolving team key, project, labels and state by name.
   * Labels prefer the team's own label when a workspace label shares the name;
   * names ending "(old workspace)" are never used.
   */
  async createIssue(input: {
    teamKey: string;
    title: string;
    description: string;
    project?: string;
    labels?: string[];
    state?: string;
    /** Parent issue identifier (e.g. CIV-1817); the new issue is filed as its sub-issue (CIV-4028). */
    parent?: string;
  }): Promise<{ id: string; identifier: string; url: string }> {
    // Kept small on purpose: Linear rejects a query whose worst-case node count is too high
    // ("Query too complex"), and an unbounded teams list times 250 labels was over it (CIV-4026 test run).
    type TeamRaw = {
      teams: { nodes: { id: string; states: { nodes: { id: string; name: string }[] } }[] };
      issueLabels: { nodes: { id: string; name: string; team: { id: string } | null }[] };
      projects: { nodes: { id: string; name: string }[] };
    };
    const names = input.labels ?? [];
    const d = await this.query<TeamRaw>(
      `query($key: String!, $labels: [String!]!, $project: String!) {
        teams(first: 1, filter: { key: { eq: $key } }) { nodes { id states(first: 50) { nodes { id name } } } }
        issueLabels(first: 50, filter: { name: { in: $labels } }) { nodes { id name team { id } } }
        projects(first: 1, filter: { name: { eq: $project } }) { nodes { id name } }
      }`,
      { key: input.teamKey, labels: names, project: input.project ?? '' },
    );
    const team = d.teams.nodes[0];
    if (!team) throw new Error(`Linear team ${input.teamKey} not found`);

    // A name can exist as the team's own label and as a workspace label: the team's wins.
    const labelIds = names.map((name) => {
      const matches = d.issueLabels.nodes.filter((l) => l.name === name && (!l.team || l.team.id === team.id));
      const hit = matches.find((l) => l.team) ?? matches[0];
      if (!hit) throw new Error(`Linear label "${name}" not found`);
      return hit.id;
    });
    const stateId = input.state ? team.states.nodes.find((s) => s.name === input.state)?.id : undefined;
    if (input.state && !stateId) throw new Error(`Linear state "${input.state}" not found`);
    const projectId = input.project ? d.projects.nodes[0]?.id : undefined;
    if (input.project && !projectId) throw new Error(`Linear project "${input.project}" not found`);
    const parentId = input.parent ? (await this.getIssue(input.parent)).id : undefined;

    type CreateRaw = { issueCreate: { success: boolean; issue: { id: string; identifier: string; url: string } } };
    const c = await this.query<CreateRaw>(
      `mutation($input: IssueCreateInput!) { issueCreate(input: $input) { success issue { id identifier url } } }`,
      {
        input: {
          teamId: team.id,
          title: input.title,
          description: input.description,
          ...(labelIds.length ? { labelIds } : {}),
          ...(stateId ? { stateId } : {}),
          ...(projectId ? { projectId } : {}),
          ...(parentId ? { parentId } : {}),
        },
      },
    );
    if (!c.issueCreate.success) throw new Error('Linear issueCreate failed');
    return c.issueCreate.issue;
  }

  /** Downloads a Linear upload (uploads.linear.app needs the API key). */
  async download(url: string): Promise<Buffer> {
    const res = await this.fetchImpl(url, { headers: { Authorization: this.apiKey } });
    if (!res.ok) throw new Error(`Linear download ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }
}
