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
import { MCP_SETUP as S, mcpSetupApps } from '../../shared/mcpDocsCopy';

type SetupApp = ReturnType<typeof mcpSetupApps>[number];
import { MCP_DOCS_PATH } from '../../shared/rules/paths';
import { tabTitle } from '../../shared/pageNames';
import { LINK } from './pageStyles';

const PARAGRAPH = PAGE_LEAD;
const STEPS = 'mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--text-muted)]';
const sectionId = (app: SetupApp) => `setup-${app.id}`;
const APPS = mcpSetupApps();
const CONTENTS = APPS.map(app => ({ id: sectionId(app), label: app.name }));

function AppSteps({ app }: { app: SetupApp }) {
  const id = sectionId(app);
  return (
    <section className="mt-12" aria-labelledby={id}>
      <SectionTitle id={id}>{app.name}</SectionTitle>
      {app.who && <p className={PARAGRAPH}>{app.who}</p>}
      {app.steps && <ol className={STEPS}>{app.steps.map(step => <li key={step}>{step}</li>)}</ol>}
      {app.note && <p className={PARAGRAPH}>{app.note}</p>}
      {app.code && <CodeBlock text={app.code} />}
    </section>
  );
}

export default function McpSetupPage() {
  useEffect(() => { document.title = tabTitle(S.title); }, []);
  return (
    <DocsPageLayout contents={{ title: S.contentsTitle, items: CONTENTS }}>
      <PageTitle>{S.title}</PageTitle>
      <p className={PARAGRAPH}>{APPS.length ? S.intro : S.introNoneNamed}</p>
      {APPS.length === 0 && <CodeBlock text={S.link} />}
      <p className={PARAGRAPH}>{S.keepPrivate}</p>
      {APPS.map(app => <AppSteps key={app.id} app={app} />)}
      <p className={`${PARAGRAPH} mt-12`}><AppLink to={MCP_DOCS_PATH} className={LINK}>{S.back}</AppLink></p>
    </DocsPageLayout>
  );
}
