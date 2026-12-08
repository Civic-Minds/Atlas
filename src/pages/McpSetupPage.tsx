import { useEffect } from 'react';
/**
 * CIV-4287: the help page with each AI app's steps for adding the Atlas Studio MCP (dev server only, linked from the MCP
 * page's Connect section). The words are in shared/mcpDocsCopy.ts (MCP_SETUP); the layout is the shared docs layout.
 */
import AppLink from '../components/ui/AppLink';
import CodeBlock from '../components/ui/CodeBlock';
import DocsPageLayout from '../components/ui/DocsPageLayout';
import { PAGE_LEAD } from '../components/ui/PageSection';
import { PageTitle, SectionTitle } from '../components/ui/PageTitle';
import { MCP_SETUP as S, MCP_TESTERS_SECTION_ID, mcpSetupApps } from '../../shared/mcpDocsCopy';
import { MCP_TEST_TALLY, supportedAiApps } from '../../shared/mcpTestTally';

type SetupApp = ReturnType<typeof mcpSetupApps>[number];
import { MCP_DOCS_PATH } from '../../shared/rules/paths';
import { tabTitle } from '../../shared/pageNames';
import { LINK } from './pageStyles';

const PARAGRAPH = PAGE_LEAD;
const STEPS = 'mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--text-muted)]';
const sectionId = (app: SetupApp) => `setup-${app.id}`;
// CIV-4494 (Ryan: "this page is not complete"): every app the test tally lists has been tested, so each gets its steps
// (CIV-4287: "once we test them"); naming an app elsewhere still waits on the bar (appsForStudioPage).
const APPS = mcpSetupApps(supportedAiApps(MCP_TEST_TALLY.apps));
const TODO_ID = 'setup-todo';
const STEPS_ID = 'setup-steps';
const CONTENTS = [{ id: TODO_ID, label: S.todoHeading }, { id: STEPS_ID, label: S.stepsHeading }, ...APPS.map(app => ({ id: sectionId(app), label: app.name }))];

function AppSteps({ app }: { app: SetupApp }) {
  const id = sectionId(app);
  return (
    <section className="mt-12" aria-labelledby={id}>
      <SectionTitle id={id}>{app.name}</SectionTitle>
      {app.who && <p className={PARAGRAPH}>{app.who}</p>}
      <ol className={STEPS}>
        {app.steps.map(step => <li key={step.text}>{step.text}{'code' in step && step.code && <CodeBlock text={step.code} />}</li>)}
      </ol>
    </section>
  );
}

export default function McpSetupPage() {
  useEffect(() => { document.title = tabTitle(S.title); }, []);
  return (
    <DocsPageLayout contents={{ title: S.contentsTitle, items: CONTENTS }}>
      <PageTitle>{S.title}</PageTitle>
      <p className={PARAGRAPH}>{S.purpose}</p>
      <section className="mt-12" aria-labelledby={TODO_ID}>
        <SectionTitle id={TODO_ID}>{S.todoHeading}</SectionTitle>
        <ol className={STEPS}>{S.todo.map(step => <li key={step}>{step}</li>)}</ol>
        <p className={PARAGRAPH}><AppLink to={`${MCP_DOCS_PATH}#${MCP_TESTERS_SECTION_ID}`} className={LINK}>{S.testersLink}</AppLink></p>
      </section>
      <section className="mt-12" aria-labelledby={STEPS_ID}>
        <SectionTitle id={STEPS_ID}>{S.stepsHeading}</SectionTitle>
        <p className={PARAGRAPH}>{S.intro}</p>
        <p className={PARAGRAPH}>{S.keepPrivate}</p>
      </section>
      {APPS.map(app => <AppSteps key={app.id} app={app} />)}
      <p className={`${PARAGRAPH} mt-12`}><AppLink to={MCP_DOCS_PATH} className={LINK}>{S.back}</AppLink></p>
    </DocsPageLayout>
  );
}
