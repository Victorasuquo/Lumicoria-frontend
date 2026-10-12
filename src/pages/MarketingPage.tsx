import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BrainCircuit, Check, FileText,
  FolderKanban, LockKeyhole, Menu, MessagesSquare, Search, ShieldCheck,
  Sparkles, UsersRound, Workflow, X,
} from 'lucide-react';
import './marketing-page.css';

type Section = 'product' | 'solutions' | 'use-cases' | 'ai-workers' | 'studio' | 'responsible-ai';
type Variant = 'catalog' | 'flow' | 'people' | 'governance' | 'studio';

type MarketingModel = {
  eyebrow: string;
  title: string;
  intro: string;
  cta: string;
  ctaHref: string;
  secondary?: string;
  secondaryHref?: string;
  image: string;
  imageAlt: string;
  variant: Variant;
  cards: Array<{ title: string; copy: string; icon: React.ComponentType<{ size?: number }> }>;
  steps: Array<{ label: string; title: string; copy: string }>;
  note: string;
};

const portraitSheets = [
  { src: '/images/people/global-01.png', label: 'Global team portraits' },
  { src: '/images/people/white-01.png', label: 'Professional portraits' },
  { src: '/images/people/white-02.png', label: 'Professional portraits' },
  { src: '/images/people/black-01.png', label: 'Black professional portraits' },
];

const positions = ['0%', '25%', '50%', '75%', '100%'];

const models: Record<string, MarketingModel> = {
  'product/index': {
    eyebrow: 'The Lumicoria workspace',
    title: 'One workspace. More work finished.',
    intro: 'Lumicoria brings your projects, documents, meetings, tasks, knowledge, and AI workers into one calm place to get useful work done.',
    cta: 'Start for free', ctaHref: '/signup', secondary: 'See AI Workers', secondaryHref: '/ai-workers',
    image: '/images/people/huddle-01.png', imageAlt: 'A diverse team collaborating around a Lumicoria workspace', variant: 'catalog',
    cards: [
      { title: 'AI workers', copy: 'Delegate research, documents, analysis, learning, and operations to specialists.', icon: BrainCircuit },
      { title: 'Shared context', copy: 'Keep the files, decisions, and instructions a worker needs beside the work.', icon: FolderKanban },
      { title: 'Human review', copy: 'Set clear moments for people to approve, edit, or take over.', icon: ShieldCheck },
    ],
    steps: [
      { label: '01', title: 'Bring the work in', copy: 'Connect the documents, projects, people, and tools already in your flow.' },
      { label: '02', title: 'Give AI a goal', copy: 'Choose a specialist or create a worker around the job you need handled.' },
      { label: '03', title: 'Keep the result', copy: 'Review the output, share it with your team, and keep the activity trail.' },
    ],
    note: 'Built for personal work today and shared team work when you are ready.',
  },
  'product/huddle': {
    eyebrow: 'Lumicoria Huddle',
    title: 'A huddle that leaves work behind.',
    intro: 'Meetings should create momentum, not another pile of notes. Huddle captures the conversation, decisions, owners, and next steps in the workspace where the work continues.',
    cta: 'Explore Huddle', ctaHref: '/agents/meeting', secondary: 'Start for free', secondaryHref: '/signup',
    image: '/images/people/huddle-01.png', imageAlt: 'A diverse project team in a focused collaborative huddle', variant: 'flow',
    cards: [
      { title: 'Capture the conversation', copy: 'Keep the useful context close to the project instead of losing it in a recording folder.', icon: MessagesSquare },
      { title: 'Find the decisions', copy: 'Surface what changed, what is still open, and where a human needs to weigh in.', icon: Search },
      { title: 'Turn talk into work', copy: 'Create owned tasks and follow-ups while the conversation is still fresh.', icon: Check },
    ],
    steps: [
      { label: '01', title: 'Start Huddle', copy: 'Bring your team into a focused room with the project context already nearby.' },
      { label: '02', title: 'Talk naturally', copy: 'Discuss the work while Huddle keeps a useful record of the conversation.' },
      { label: '03', title: 'Leave with ownership', copy: 'Decisions, action items, and follow-ups are ready for the people responsible.' },
    ],
    note: 'Already in the product: Meeting Assistant, Huddle rooms, recording, and follow-up workflows.',
  },
  'product/integrations': {
    eyebrow: 'Connected work',
    title: 'Bring AI into the tools you already use.',
    intro: 'You do not have to move your work to Lumicoria. Connect the systems your team already trusts and give workers the context to act.',
    cta: 'Explore integrations', ctaHref: '/integrations', secondary: 'Talk to us', secondaryHref: '/contact',
    image: '/images/dashboard_hero.png', imageAlt: 'Lumicoria workspace with connected work', variant: 'catalog',
    cards: [
      { title: 'Google Workspace', copy: 'Docs, Drive, Sheets, Calendar, Gmail, and Meet.', icon: FileText },
      { title: 'Work and communication', copy: 'Slack, Notion, and the conversations where decisions happen.', icon: MessagesSquare },
      { title: 'Models without lock-in', copy: 'Use OpenAI, Anthropic, Gemini, Perplexity, Mistral, or local models.', icon: Sparkles },
    ],
    steps: [
      { label: '01', title: 'Choose a connection', copy: 'Pick the source where the useful context already lives.' },
      { label: '02', title: 'Set the boundary', copy: 'Decide what the workspace and worker can see and use.' },
      { label: '03', title: 'Keep moving', copy: 'Let the result return to the project, task, or review path that needs it.' },
    ],
    note: 'Lumicoria handles the environment. You choose the intelligence and the tools.',
  },
  'solutions/index': {
    eyebrow: 'Solutions',
    title: 'AI that grows from your own work.',
    intro: 'Start with one task, one worker, or one person. Add shared context, teammates, and organization controls when the work earns it.',
    cta: 'Start for free', ctaHref: '/signup', secondary: 'Talk to Enterprise', secondaryHref: '/enterprise',
    image: '/images/people/global-01.png', imageAlt: 'A diverse group of professionals ready to work together', variant: 'people',
    cards: [
      { title: 'For individuals', copy: 'Research, learn, plan, and organize without needing a company account.', icon: Search },
      { title: 'For professionals', copy: 'Move from information to a useful result without doing every routine step yourself.', icon: Workflow },
      { title: 'For teams', copy: 'Give everyone a shared place for AI workers, knowledge, projects, and decisions.', icon: UsersRound },
      { title: 'For organizations', copy: 'Deploy AI in real workflows with permissions, review, and accountability.', icon: LockKeyhole },
    ],
    steps: [
      { label: 'Start', title: 'Use what is ready', copy: 'Pick a worker for the job in front of you and keep your focus on the result.' },
      { label: 'Shape', title: 'Build what is missing', copy: 'Add your own instructions, knowledge, tools, rules, and approval steps.' },
      { label: 'Scale', title: 'Share what works', copy: 'Bring in teammates and organization controls when the workflow is proven.' },
    ],
    note: 'One platform, from personal productivity to organizational AI.',
  },
  'solutions/individuals': {
    eyebrow: 'For you', title: 'Your personal AI team.',
    intro: 'Research a topic, study for an exam, analyze a document, plan a project, write a report, or organize the work that keeps moving in your head.',
    cta: 'Start using Lumicoria free', ctaHref: '/signup', secondary: 'See AI Workers', secondaryHref: '/ai-workers',
    image: '/images/dashboard_hero.png', imageAlt: 'Personal Lumicoria workspace', variant: 'people',
    cards: [
      { title: 'Research a question', copy: 'Turn a question and a few sources into a clear brief.', icon: Search },
      { title: 'Make a plan', copy: 'Turn a goal into a sequence of next steps you can actually follow.', icon: Workflow },
      { title: 'Keep the thread', copy: 'Save the documents, decisions, and context you will need next time.', icon: FolderKanban },
    ],
    steps: [
      { label: '01', title: 'Bring your context', copy: 'Upload a document, add a note, or start from a question.' },
      { label: '02', title: 'Ask for the work', copy: 'Tell a worker what a useful outcome looks like.' },
      { label: '03', title: 'Make it yours', copy: 'Review, edit, and keep the output in your workspace.' },
    ],
    note: 'No sales call. No team required. Start with the work already waiting for you.',
  },
  'solutions/professionals': {
    eyebrow: 'For professionals', title: 'Spend less time doing the routine work.',
    intro: 'Consultants, researchers, managers, marketers, analysts, designers, and founders can move from information to work to result without manually handling every step.',
    cta: 'Explore professional workflows', ctaHref: '/ai-workers', secondary: 'Start for free', secondaryHref: '/signup',
    image: '/images/people/white-01.png', imageAlt: 'Professionals using Lumicoria for focused work', variant: 'people',
    cards: [
      { title: 'Brief faster', copy: 'Summarize the source material and highlight what deserves attention.', icon: FileText },
      { title: 'Prepare better', copy: 'Give your next meeting, proposal, or analysis a running start.', icon: Sparkles },
      { title: 'Hand off clearly', copy: 'Make the owner, next step, and open decision visible to everyone.', icon: UsersRound },
    ],
    steps: [
      { label: 'Information', title: 'Briefs, data, notes, documents', copy: 'Keep the source material connected to the job it supports.' },
      { label: 'Work', title: 'Research, analyze, create, organize', copy: 'Let a specialist carry the repetitive middle of the workflow.' },
      { label: 'Result', title: 'A useful output, ready to review', copy: 'Stay close to judgment without owning every mechanical step.' },
    ],
    note: 'The goal is not less craft. It is more time for the decisions only you can make.',
  },
  'solutions/teams': {
    eyebrow: 'For teams', title: 'Give your team AI that works with everyone.',
    intro: 'Do not let useful knowledge disappear into someone’s private chat. Give your team a shared environment for workers, projects, documents, tasks, decisions, and activity.',
    cta: 'Create a team workspace', ctaHref: '/signup', secondary: 'See Huddle', secondaryHref: '/product/huddle',
    image: '/images/people/huddle-01.png', imageAlt: 'A diverse team collaborating around shared work', variant: 'people',
    cards: [
      { title: 'Shared knowledge', copy: 'Let workers use the context your team has already built.', icon: FolderKanban },
      { title: 'Visible ownership', copy: 'Make handoffs, approvals, and next steps easy to find.', icon: UsersRound },
      { title: 'A place for decisions', copy: 'Keep the conversation connected to the work it changed.', icon: MessagesSquare },
    ],
    steps: [
      { label: '01', title: 'Start with one person', copy: 'Prove the workflow before you ask everyone to change their habits.' },
      { label: '02', title: 'Add the team', copy: 'Share the worker, knowledge, project, and activity history.' },
      { label: '03', title: 'Keep the standard', copy: 'Use review paths and clear roles as the work becomes shared.' },
    ],
    note: 'Teams get the speed of delegation without losing the context that makes collaboration work.',
  },
  'solutions/organizations': {
    eyebrow: 'For organizations', title: 'Turn your workflows into an AI workforce.',
    intro: 'Introduce AI into real business processes without forcing teams to replace everything they already use. Start with the work and add control around it.',
    cta: 'Talk to Enterprise', ctaHref: '/enterprise', secondary: 'Explore responsible AI', secondaryHref: '/responsible-ai',
    image: '/images/dashboard_hero.png', imageAlt: 'Lumicoria organization workspace', variant: 'governance',
    cards: [
      { title: 'Connect your work', copy: 'Bring existing tools, documents, and knowledge together.', icon: FolderKanban },
      { title: 'Deploy AI workers', copy: 'Give teams specialists for the work they actually do.', icon: BrainCircuit },
      { title: 'Keep humans involved', copy: 'Review important decisions and outputs before they move forward.', icon: ShieldCheck },
      { title: 'Stay in control', copy: 'Manage permissions, activity, integrations, and usage in one environment.', icon: LockKeyhole },
    ],
    steps: [
      { label: '01', title: 'Map the workflow', copy: 'Find where context is lost, work is repeated, or decisions wait.' },
      { label: '02', title: 'Deploy with review', copy: 'Give a worker a job and make the human checkpoints explicit.' },
      { label: '03', title: 'Measure and expand', copy: 'Use activity and outcomes to decide what deserves to scale.' },
    ],
    note: 'Powerful enough to work. Controlled enough to trust.',
  },
  'use-cases/index': {
    eyebrow: 'Use cases', title: 'Turn work into something you can delegate.',
    intro: 'Lumicoria is designed around the actual jobs people do: research, documents, meetings, planning, analysis, learning, and repeatable operations.',
    cta: 'Explore AI Workers', ctaHref: '/ai-workers', secondary: 'Start for free', secondaryHref: '/signup',
    image: '/images/dashboard_hero.png', imageAlt: 'Lumicoria turning tasks into completed work', variant: 'catalog',
    cards: [
      { title: 'Research a market', copy: 'Research, compare, and turn the findings into a useful brief.', icon: Search },
      { title: 'Turn documents into action', copy: 'Extract what matters from contracts, reports, policies, and receipts.', icon: FileText },
      { title: 'Turn meetings into owned work', copy: 'Capture decisions, action items, ownership, and follow-up.', icon: MessagesSquare },
      { title: 'Automate repetitive work', copy: 'Handle routine steps while people stay involved where judgment matters.', icon: Workflow },
    ],
    steps: [
      { label: 'Research', title: 'Find and compare', copy: 'Give a worker a question, a source, or a project to investigate.' },
      { label: 'Create', title: 'Shape the output', copy: 'Turn raw information into a brief, plan, draft, or decision surface.' },
      { label: 'Move', title: 'Keep the work moving', copy: 'Assign ownership, request approval, and carry the result into the next step.' },
    ],
    note: 'The work changes by role. The Lumicoria pattern stays simple: context, delegation, useful output.',
  },
  'use-cases/research': {
    eyebrow: 'Use case · Research', title: 'Start with a question. Leave with a brief.',
    intro: 'Give Lumicoria a question and the context you have. A research worker can gather, compare, organize, and shape the findings for a decision.',
    cta: 'Try research work', ctaHref: '/agents/research', secondary: 'See all use cases', secondaryHref: '/use-cases',
    image: '/images/dashboard_hero.png', imageAlt: 'Research brief in the Lumicoria workspace', variant: 'flow',
    cards: [
      { title: 'Gather', copy: 'Collect relevant sources without losing the question that matters.', icon: Search },
      { title: 'Compare', copy: 'Surface patterns, differences, gaps, and signals worth a closer look.', icon: Sparkles },
      { title: 'Report', copy: 'Create a structured brief with sources, caveats, and next questions.', icon: FileText },
    ],
    steps: [
      { label: '01', title: 'Set the question', copy: 'Name the decision or outcome the research should support.' },
      { label: '02', title: 'Connect context', copy: 'Add documents, notes, projects, and preferred sources.' },
      { label: '03', title: 'Review the brief', copy: 'Edit the output and decide what deserves action next.' },
    ],
    note: 'For product discovery, market scans, customer research, competitor analysis, and more.',
  },
  'use-cases/documents': {
    eyebrow: 'Use case · Documents', title: 'Make every document useful.',
    intro: 'Upload contracts, reports, policies, receipts, or other documents. Lumicoria can extract what matters and turn it into summaries, risks, tasks, and next steps.',
    cta: 'Work with documents', ctaHref: '/agents/document', secondary: 'See all use cases', secondaryHref: '/use-cases',
    image: '/images/dashboard_hero.png', imageAlt: 'Documents and extracted actions in Lumicoria', variant: 'flow',
    cards: [
      { title: 'Read', copy: 'Find the sections, terms, numbers, and commitments worth attention.', icon: FileText },
      { title: 'Understand', copy: 'Summarize the meaning in language the team can use.', icon: BrainCircuit },
      { title: 'Act', copy: 'Create risks, tasks, owners, and follow-ups from the source.', icon: Check },
    ],
    steps: [
      { label: '01', title: 'Add the source', copy: 'Drop the file into a project with the context around it.' },
      { label: '02', title: 'Ask for the outcome', copy: 'Choose a summary, review, extraction, comparison, or next-step plan.' },
      { label: '03', title: 'Keep the thread', copy: 'Store the useful result with the document and the people responsible.' },
    ],
    note: 'Documents become part of the workflow instead of a dead end at the edge of it.',
  },
  'use-cases/meetings': {
    eyebrow: 'Use case · Meetings', title: 'Leave every meeting with owned work.',
    intro: 'Huddle captures the conversation, identifies decisions and action items, assigns ownership, and keeps the follow-up connected to the project.',
    cta: 'Explore Huddle', ctaHref: '/product/huddle', secondary: 'Start for free', secondaryHref: '/signup',
    image: '/images/people/huddle-01.png', imageAlt: 'Team members using a collaborative huddle', variant: 'flow',
    cards: [
      { title: 'Capture', copy: 'Keep the useful conversation available to the people doing the work.', icon: MessagesSquare },
      { title: 'Decide', copy: 'Separate decisions, open questions, and context that needs a follow-up.', icon: Check },
      { title: 'Assign', copy: 'Turn action items into owned work before they disappear into memory.', icon: UsersRound },
    ],
    steps: [
      { label: '01', title: 'Start Huddle', copy: 'Open a room with the project context already nearby.' },
      { label: '02', title: 'Work the conversation', copy: 'Talk naturally while Huddle keeps the thread useful.' },
      { label: '03', title: 'Follow up', copy: 'Leave with owners, tasks, and a clear next step.' },
    ],
    note: 'A meeting is only useful when the work after it is easier to own.',
  },
  'use-cases/automation': {
    eyebrow: 'Use case · Automation', title: 'Automate the routine. Keep the judgment.',
    intro: 'Give Lumicoria a process that happens again and again. Build a workflow that handles routine steps while people stay involved where judgment matters.',
    cta: 'Build a workflow', ctaHref: '/agent-builder', secondary: 'Explore Studio', secondaryHref: '/studio',
    image: '/images/dashboard_hero.png', imageAlt: 'Lumicoria workflow with review checkpoints', variant: 'studio',
    cards: [
      { title: 'Trigger', copy: 'Start from a request, document, event, or schedule.', icon: Sparkles },
      { title: 'Process', copy: 'Let a worker carry the repeatable middle of the workflow.', icon: Workflow },
      { title: 'Review', copy: 'Pause for approval, exceptions, or the call only a person can make.', icon: ShieldCheck },
    ],
    steps: [
      { label: '01', title: 'Describe the job', copy: 'Make the process legible before you automate it.' },
      { label: '02', title: 'Connect the context', copy: 'Give the worker the documents, tools, and rules it needs.' },
      { label: '03', title: 'Publish with care', copy: 'Test the flow, define review points, and share it when it is ready.' },
    ],
    note: 'Automation should reduce repetition without hiding responsibility.',
  },
  'ai-workers/index': {
    eyebrow: 'Meet your AI team', title: 'A specialist for every kind of work.',
    intro: 'Lumicoria comes with specialized AI workers for the work people do every day. Use them as they are, or shape them around your own process.',
    cta: 'Explore the worker library', ctaHref: '/agents', secondary: 'Build your own', secondaryHref: '/studio',
    image: '/images/people/global-01.png', imageAlt: 'A diverse group representing Lumicoria AI workers', variant: 'people',
    cards: [
      { title: 'Research and knowledge', copy: 'Find, understand, compare, and organize information.', icon: Search },
      { title: 'Documents', copy: 'Read, extract, summarize, review, and transform documents.', icon: FileText },
      { title: 'Productivity and operations', copy: 'Plan work, manage tasks, and keep processes moving.', icon: Workflow },
      { title: 'Learning and personal', copy: 'Understand difficult topics and manage the things that matter to you.', icon: BrainCircuit },
    ],
    steps: [
      { label: 'Choose', title: 'Start with a specialist', copy: 'Find the worker that matches the job in front of you.' },
      { label: 'Context', title: 'Give it what matters', copy: 'Connect the project, documents, tools, and rules it needs.' },
      { label: 'Result', title: 'Keep the useful output', copy: 'Review the result and move it into the work that follows.' },
    ],
    note: 'Twenty-one workers to start. Studio when your workflow is specific.',
  },
  'studio/index': {
    eyebrow: 'Lumicoria Studio', title: 'Build what you need.',
    intro: 'Create your own AI workers and workflows without building the whole system from scratch. Start with a template or build from the ground up.',
    cta: 'Open Studio', ctaHref: '/agent-builder', secondary: 'Explore templates', secondaryHref: '/agent-builder',
    image: '/images/dashboard_hero.png', imageAlt: 'Lumicoria Studio workflow builder', variant: 'studio',
    cards: [
      { title: 'Instructions', copy: 'Define the job, tone, boundaries, and useful outcome.', icon: FileText },
      { title: 'Knowledge and tools', copy: 'Connect the context and systems your worker can use.', icon: FolderKanban },
      { title: 'Approval steps', copy: 'Keep people involved before important actions move forward.', icon: ShieldCheck },
    ],
    steps: [
      { label: '01', title: 'Define the work', copy: 'Choose what you want your AI worker to accomplish.' },
      { label: '02', title: 'Add context', copy: 'Connect documents, knowledge, tools, and instructions.' },
      { label: '03', title: 'Test and publish', copy: 'Run real examples, then share the worker with yourself or your team.' },
    ],
    note: 'No empty canvas anxiety. Start with a clear job and add only what it needs.',
  },
  'responsible-ai/index': {
    eyebrow: 'Built for responsible AI', title: 'Powerful enough to work. Controlled enough to trust.',
    intro: 'As AI becomes part of real work, teams need visibility, permissions, review, accountability, and clear data boundaries.',
    cta: 'Talk to Enterprise', ctaHref: '/enterprise', secondary: 'Contact security', secondaryHref: '/contact',
    image: '/images/dashboard_hero.png', imageAlt: 'Lumicoria workspace with review and activity controls', variant: 'governance',
    cards: [
      { title: 'Access controls', copy: 'Control who can access workspaces, workers, and information.', icon: LockKeyhole },
      { title: 'Review paths', copy: 'Keep humans involved when an AI action needs approval.', icon: ShieldCheck },
      { title: 'Activity history', copy: 'See what happened, where it happened, and what information was involved.', icon: Search },
    ],
    steps: [
      { label: 'Scope', title: 'Set the boundary', copy: 'Make the workspace, people, data, and worker permissions explicit.' },
      { label: 'Review', title: 'Keep judgment visible', copy: 'Pause important work for a person to review or approve.' },
      { label: 'Learn', title: 'See what happened', copy: 'Use activity history to improve the workflow and the trust around it.' },
    ],
    note: 'The right AI system is not only capable. It is legible to the people responsible for it.',
  },
};

function Brand() {
  return <Link className="lumi-sub-brand" to="/" aria-label="Lumicoria home"><span className="lumi-sub-mark"><img src="/images/lumicoria-logo-gradient.png" alt="" /></span><span>Lumicoria</span></Link>;
}

function MarketingNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <header className="lumi-sub-nav-wrap"><nav className="lumi-sub-nav" aria-label="Marketing navigation"><Brand /><button className="lumi-sub-toggle" type="button" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)}>{open ? <X size={20} /> : <Menu size={20} />}</button><div className={`lumi-sub-nav-links ${open ? 'is-open' : ''}`}><Link to="/product" onClick={close}>Product</Link><Link to="/solutions" onClick={close}>Solutions</Link><Link to="/ai-workers" onClick={close}>AI Workers</Link><Link to="/studio" onClick={close}>Studio</Link><Link to="/use-cases" onClick={close}>Use Cases</Link><Link to="/blog" onClick={close}>Resources</Link><Link to="/pricing" onClick={close}>Pricing</Link><span className="lumi-sub-nav-divider" /><Link to="/login" onClick={close}>Log in</Link><Link className="lumi-sub-nav-cta" to="/signup" onClick={close}>Start free <ArrowRight size={15} /></Link></div></nav></header>;
}

function PortraitRail() {
  const people = portraitSheets.flatMap((sheet) => positions.map((position, index) => ({ ...sheet, position, index })));
  return <div className="lumi-portrait-rail" aria-label="A diverse Lumicoria community">{people.slice(0, 20).map((person, index) => <span key={`${person.src}-${person.index}`} role="img" aria-label={`${person.label} ${index + 1}`} className="lumi-portrait" style={{ backgroundImage: `url(${person.src})`, backgroundPosition: person.position }} />)}</div>;
}

function SubpageFooter() {
  return <footer className="lumi-sub-footer"><div className="lumi-sub-footer-word">Lumicoria</div><div className="lumi-sub-footer-grid"><div><Brand /><p>Give AI the work. A calmer workspace for people, teams, and organizations.</p></div><div><strong>Explore</strong><Link to="/product">Product</Link><Link to="/solutions">Solutions</Link><Link to="/ai-workers">AI Workers</Link><Link to="/studio">Studio</Link></div><div><strong>Use cases</strong><Link to="/use-cases/research">Research</Link><Link to="/use-cases/documents">Documents</Link><Link to="/use-cases/meetings">Meetings</Link><Link to="/use-cases/automation">Automation</Link></div><div><strong>Company</strong><Link to="/about">About</Link><Link to="/careers">Careers</Link><Link to="/contact">Contact</Link><Link to="/privacy">Privacy</Link></div></div><div className="lumi-sub-footer-bottom"><span>© {new Date().getFullYear()} Lumicoria.ai</span><span>Built for useful work.</span></div></footer>;
}

function MarketingPage({ section }: { section: Section }) {
  const { slug } = useParams();
  const key = `${section}/${slug || 'index'}`;
  const page = models[key] || models[`${section}/index`] || models['product/index'];
  const [active, setActive] = useState(0);
  const ActiveIcon = page.cards[active % page.cards.length]?.icon || Sparkles;
  return <div className="lumi-subpage"><MarketingNav /><main>
    <section className="lumi-sub-hero"><div className="lumi-sub-shell lumi-sub-hero-grid"><div className="lumi-sub-hero-copy"><p className="lumi-sub-kicker">{page.eyebrow}</p><h1>{page.title}</h1><p>{page.intro}</p><div className="lumi-sub-actions"><Link className="lumi-sub-button lumi-sub-button--primary" to={page.ctaHref}>{page.cta} <ArrowRight size={16} /></Link>{page.secondary && page.secondaryHref && <Link className="lumi-sub-button lumi-sub-button--secondary" to={page.secondaryHref}>{page.secondary} <ArrowUpRight size={16} /></Link>}</div><small>{page.note}</small></div><div className="lumi-sub-hero-visual"><img src={page.image} alt={page.imageAlt} /><div className="lumi-sub-visual-caption"><span>Context connected</span><strong>Work that keeps moving</strong></div></div></div></section>
    <section className="lumi-sub-section lumi-sub-proof"><div className="lumi-sub-shell"><div className="lumi-sub-proof-line"><span>21 AI workers</span><span>6 model providers</span><span>Human review built in</span><span>Personal to enterprise</span></div>{page.variant === 'people' && <><PortraitRail /><p className="lumi-sub-proof-note">A global product for the many ways people think, make, decide, and move work forward.</p></>}{page.variant !== 'people' && <div className="lumi-sub-featured"><ActiveIcon size={24} /><div><strong>{page.cards[active % page.cards.length].title}</strong><p>{page.cards[active % page.cards.length].copy}</p></div><span>0{(active % page.cards.length) + 1}</span></div>}</div></section>
    <section className="lumi-sub-section lumi-sub-cards"><div className="lumi-sub-shell"><div className="lumi-sub-heading"><p className="lumi-sub-kicker">How it works here</p><h2>Make the next step easier to see.</h2><p>Choose the part of the experience you want to explore. The same context stays connected as the work changes shape.</p></div><div className="lumi-sub-card-grid">{page.cards.map((card, index) => { const Icon = card.icon; return <button key={card.title} type="button" className={`lumi-sub-card ${active === index ? 'is-active' : ''}`} onClick={() => setActive(index)} aria-pressed={active === index}><Icon size={22} /><span>0{index + 1}</span><h3>{card.title}</h3><p>{card.copy}</p><ArrowRight size={17} /></button>; })}</div></div></section>
    <section className={`lumi-sub-section lumi-sub-process lumi-sub-process--${page.variant}`}><div className="lumi-sub-shell"><div className="lumi-sub-heading"><p className="lumi-sub-kicker">A useful path</p><h2>{page.variant === 'governance' ? 'Make responsibility part of the workflow.' : page.variant === 'studio' ? 'From idea to AI worker.' : 'From context to useful output.'}</h2></div><div className="lumi-sub-process-grid">{page.steps.map((step) => <article key={step.label}><span>{step.label}</span><h3>{step.title}</h3><p>{step.copy}</p></article>)}</div>{page.variant === 'studio' && <div className="lumi-sub-flow-demo"><div><small>Request</small><strong>Prepare a partner proposal</strong></div><ArrowRight size={19} /><div><small>Worker</small><strong>Use connected context</strong></div><ArrowRight size={19} /><div className="is-highlight"><small>Review</small><strong>Human approval required</strong></div></div>}{page.variant === 'governance' && <div className="lumi-sub-governance"><div><LockKeyhole size={22} /><span><strong>Scoped access</strong><small>People only see the work and context available to them.</small></span></div><div><ShieldCheck size={22} /><span><strong>Visible review</strong><small>Important work can pause for judgment before it moves.</small></span></div><div><Workflow size={22} /><span><strong>Activity history</strong><small>Teams can see what happened and what changed.</small></span></div></div>}</div></section>
    <section className="lumi-sub-section lumi-sub-next"><div className="lumi-sub-shell lumi-sub-next-inner"><div><p className="lumi-sub-kicker">Keep exploring</p><h2>Start with the work in front of you.</h2><p>Use a ready-made worker, bring in your team, or build the workflow you have been carrying around.</p></div><div className="lumi-sub-next-links"><Link to="/ai-workers">Explore AI Workers <ArrowRight size={16} /></Link><Link to="/product/huddle">See Huddle <ArrowRight size={16} /></Link><Link to="/signup">Start free <ArrowRight size={16} /></Link></div></div></section>
  </main><SubpageFooter /></div>;
}

export default MarketingPage;
