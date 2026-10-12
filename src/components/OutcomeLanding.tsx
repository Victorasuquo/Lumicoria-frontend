/**
 * THESIS: Lumicoria is the place where scattered context becomes owned, visible work. The page refuses the generic AI-card catalogue.
 * OWN-WORLD: Porcelain white, ink violet, pale signal blue, one cognitive-violet accent, product frames, translucent operating layers, and broad editorial spacing.
 * STORY: A visitor sees the outcome, watches one request move through context and review, then understands personal, team, Studio, integration, and governance paths.
 * FIRST VIEWPORT: A compact floating nav, a left-aligned outcome promise, and one large real dashboard entering from the right inside a solid violet product stage.
 * FORM: User-pinned product theater informed by the supplied Glean, Ron Design Lab, Retell, and product UI references.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BarChart3, BookOpen, Boxes, BrainCircuit, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, ChevronRight, CircleUserRound, Database, FileCheck2,
  FileText, FolderKanban, GraduationCap, History, LibraryBig, LockKeyhole, Megaphone,
  Menu, MessagesSquare, PanelTop, PenTool, Repeat2, Search, ShieldCheck,
  SquareKanban, UsersRound, Workflow, X,
} from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import './outcome-landing.css';

const ease = [0.16, 1, 0.3, 1] as const;

const workflowStages = [
  { key: 'request', label: 'Request received', title: 'Prepare a partner proposal', copy: 'The request lands with a deadline, an owner, and the source conversation attached.', state: 'New request' },
  { key: 'context', label: 'Context connected', title: 'The right material comes together', copy: 'Lumicoria finds the brief, earlier decisions, pricing notes, and the latest account conversation.', state: 'Sources ready' },
  { key: 'draft', label: 'Draft prepared', title: 'A proposal is ready to review', copy: 'The draft keeps the commercial terms and prior commitments visible beside the work.', state: 'Needs review' },
  { key: 'approval', label: 'Human approved', title: 'Judgment stays with the team', copy: 'A person reviews the proposal, confirms the decision, and releases the next step.', state: 'Approved' },
  { key: 'followup', label: 'Follow-up created', title: 'The work keeps moving', copy: 'The proposal is submitted and follow-up tasks are assigned with the full activity history intact.', state: 'Submitted' },
] as const;

const outcomeCards = [
  { title: 'Meetings become owned work.', copy: 'Decisions, commitments, and follow-ups leave the call with a clear owner.', icon: MessagesSquare, tone: 'blue' },
  { title: 'Documents become next steps.', copy: 'Policies, reports, and requests turn into structured work people can review.', icon: FileCheck2, tone: 'violet' },
  { title: 'Requests stay visible.', copy: 'Approvals, handoffs, blockers, and exceptions keep a place in the workflow.', icon: History, tone: 'gold' },
] as const;

const workerCategories = [
  { name: 'Research & Knowledge', copy: 'Find, understand, compare, and organize information.', icon: Search, worker: 'Research Worker', example: 'Research the fintech market', output: 'Market brief ready for review' },
  { name: 'Documents', copy: 'Read, extract, summarize, review, and transform documents.', icon: FileText, worker: 'Document Worker', example: 'Review supplier agreements', output: 'Risks and next steps extracted' },
  { name: 'Productivity', copy: 'Plan work, manage tasks, and keep projects moving.', icon: SquareKanban, worker: 'Productivity Worker', example: 'Organize the product launch', output: 'Plan, owners, and deadlines created' },
  { name: 'Data & Analysis', copy: 'Turn information and data into useful insights and decisions.', icon: BarChart3, worker: 'Analysis Worker', example: 'Explain last quarter performance', output: 'Findings and decision points prepared' },
  { name: 'Marketing & Content', copy: 'Research audiences, create content, and support campaigns.', icon: Megaphone, worker: 'Marketing Worker', example: 'Prepare a campaign brief', output: 'Audience, message, and assets outlined' },
  { name: 'Learning', copy: 'Understand difficult topics, study, and build knowledge.', icon: GraduationCap, worker: 'Learning Worker', example: 'Build a study plan for this course', output: 'Study guide and checkpoints created' },
  { name: 'Operations', copy: 'Handle repetitive processes and keep work moving.', icon: Repeat2, worker: 'Operations Worker', example: 'Process the weekly intake', output: 'Requests sorted and follow-ups assigned' },
  { name: 'Personal', copy: 'Plan, organize, and manage the things that matter to you.', icon: CircleUserRound, worker: 'Personal Worker', example: 'Plan my research week', output: 'A focused plan is ready' },
] as const;

const useCases = [
  { title: 'Research a market', copy: 'Give Lumicoria a question and the context you have. It can research, compare information, and turn the findings into a useful brief.', steps: ['Research', 'Analyze', 'Report'], icon: Search },
  { title: 'Turn documents into action', copy: 'Upload contracts, reports, policies, receipts, or other documents. Lumicoria can extract what matters and turn it into summaries, tasks, risks, and next steps.', steps: ['Read', 'Understand', 'Act'], icon: FileCheck2 },
  { title: 'Turn meetings into owned work', copy: 'Capture the conversation, identify decisions and action items, assign ownership, and keep the follow-up connected to the project.', steps: ['Meet', 'Decide', 'Assign', 'Follow up'], icon: MessagesSquare },
  { title: 'Automate repetitive work', copy: 'Give Lumicoria a process that happens again and again. Build a workflow that handles routine steps while keeping people involved where judgment matters.', steps: ['Trigger', 'Process', 'Review', 'Complete'], icon: Workflow },
] as const;

const workspaceFeatures = [
  ['Projects', 'Keep goals, files, tasks, and AI work together.', FolderKanban],
  ['Documents', 'Give AI the information it needs to work with your real context.', FileText],
  ['Tasks', 'Turn ideas and information into work that can be assigned and completed.', Check],
  ['Knowledge', 'Build a shared source of information for you or your team.', LibraryBig],
  ['Calendar', 'Connect work to the time and people responsible for it.', CalendarDays],
  ['AI Workers', 'Delegate work to the right specialist.', BrainCircuit],
] as const;

const modelProviders = [
  ['OpenAI', '/images/integrations/openai.jpg'],
  ['Anthropic', '/images/integrations/anthropic.svg'],
  ['Gemini', '/images/integrations/gemini.png'],
  ['Perplexity', '/images/integrations/perplexity.png'],
  ['Mistral', '/images/integrations/mistral.png'],
] as const;

const integrations = [
  ['Google Docs', '/images/integrations/google-docs.png'],
  ['Google Drive', '/images/integrations/google-drive.png'],
  ['Gmail', '/images/integrations/gmail.svg'],
  ['Calendar', '/images/integrations/google-calendar.svg'],
  ['Slack', '/images/integrations/slack.png'],
  ['Notion', '/images/integrations/notion.png'],
  ['Salesforce', '/images/integrations/salesforce.png'],
  ['Stripe', '/images/integrations/stripe.png'],
] as const;

const plans = [
  { name: 'Free', price: '$0', description: 'For exploring Lumicoria and getting started.', features: ['2 AI workers', '50 AI runs', '10 documents', 'Basic workspace', 'Core models'], cta: 'Start free', href: '/signup' },
  { name: 'Starter', price: '$29/month', description: 'For professionals doing serious work with AI.', features: ['5 AI workers', '500 AI runs', '100 documents', 'More models', 'Projects', 'Advanced productivity features'], cta: 'Choose Starter', href: '/signup' },
  { name: 'Professional', price: '$79/user/month', description: 'For professionals and growing teams.', features: ['15 AI workers', '5,000 AI runs', '1,000 documents', '6 model providers', 'Shared workspace', 'Advanced features', 'API access', 'Priority support'], cta: 'Choose Professional', href: '/contact', featured: true },
  { name: 'Enterprise', price: 'Custom', description: 'For organizations deploying AI across teams and workflows.', features: ['Unlimited AI workers', 'Custom capacity', 'Organization controls', 'Advanced governance', 'SSO and SCIM', 'Audit capabilities', 'Dedicated support', 'Custom deployment options'], cta: 'Talk to Enterprise', href: '/enterprise' },
] as const;

const faqs = [
  ['What is Lumicoria?', 'Lumicoria is a work environment where AI workers can use your context to research, analyze, create, organize, and carry work forward.'],
  ['Do I need a company to use Lumicoria?', 'No. Lumicoria is designed for individuals, professionals, builders, teams, and organizations. You can start on your own and bring in your team later.'],
  ['What are AI workers?', 'AI workers are specialized helpers designed to handle specific types of work. They can take context, follow instructions, work through tasks, and produce useful results.'],
  ['Can I build my own AI worker?', 'Yes. Lumicoria Studio lets you create custom AI workers and workflows using your own instructions, knowledge, tools, and processes.'],
  ['Do I have to know how to code?', 'No. You can use ready-made AI workers without coding. Studio also provides a visual way to create custom workers and workflows.'],
  ['What can I use Lumicoria for?', 'Use Lumicoria for research, documents, writing, data analysis, learning, productivity, meetings, marketing, customer support, operations, and other types of work.'],
  ['Can I use my own documents and knowledge?', 'Yes. Bring your documents and other sources into Lumicoria so your AI workers can work with the context that matters to you.'],
  ['Can Lumicoria connect to my existing tools?', 'Yes. Lumicoria supports tools such as Google Workspace, Slack, Notion, Salesforce, Stripe, and multiple AI model providers.'],
  ['Does Lumicoria use only one AI model?', 'No. Lumicoria supports multiple model providers, allowing different AI models to be used for different workloads.'],
  ['Is Lumicoria only for enterprise companies?', 'No. Lumicoria starts with individuals and professionals and can grow into shared team workspaces and organization-wide deployments.'],
  ['Will AI make decisions without me?', 'Lumicoria keeps people involved where human judgment or approval is needed. Teams can define review paths and controls around important work.'],
  ['How much does Lumicoria cost?', 'Lumicoria has a free plan, paid plans for professionals and teams, and custom plans for organizations with larger requirements.'],
] as const;

function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return <span className={`lumi-brand ${inverted ? 'lumi-brand--inverted' : ''}`}><img src="/images/lumicoria-logo-gradient.png" alt="" /><span>Lumicoria</span></span>;
}

function ArrowLink({ to, children, variant = 'text' }: { to: string; children: React.ReactNode; variant?: 'primary' | 'secondary' | 'text' }) {
  const content = <>{children}<ArrowUpRight aria-hidden="true" size={16} /></>;
  const className = `lumi-link lumi-link--${variant}`;
  return to.startsWith('#') ? <a className={className} href={to}>{content}</a> : <Link className={className} to={to}>{content}</Link>;
}

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: '-80px' });
  const reduce = useReducedMotion();
  return <motion.div ref={ref} className={className} initial={reduce ? false : { opacity: 0, y: 28, filter: 'blur(8px)' }} animate={visible || reduce ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined} transition={{ duration: 0.72, ease }}>{children}</motion.div>;
}

function LandingNav() {
  const [open, setOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && (setOpen(false), setProductOpen(false));
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <header className="lumi-nav-wrap"><nav className="lumi-nav" aria-label="Primary navigation">
    <Link to="/" aria-label="Lumicoria home"><BrandMark /></Link>
    <button className="lumi-nav-toggle" type="button" aria-expanded={open} aria-controls="landing-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
    <div id="landing-navigation" className={`lumi-nav-content ${open ? 'is-open' : ''}`}>
      <div className="lumi-nav-links"><button className="lumi-product-trigger" type="button" aria-expanded={productOpen} aria-controls="product-menu" onClick={() => setProductOpen((value) => !value)}>Product <ChevronDown size={14} /></button><Link to="/solutions" onClick={() => setOpen(false)}>Solutions</Link><Link to="/ai-workers" onClick={() => setOpen(false)}>AI Workers</Link><Link to="/studio" onClick={() => setOpen(false)}>Studio</Link><Link to="/use-cases" onClick={() => setOpen(false)}>Use Cases</Link><Link to="/blog" onClick={() => setOpen(false)}>Resources</Link><Link to="/pricing" onClick={() => setOpen(false)}>Pricing</Link></div>
      <AnimatePresence>{productOpen && <motion.div id="product-menu" className="lumi-product-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}><div><strong>Product</strong><span>Everything you need to work with AI.</span></div><div><strong>AI Workspace</strong><Link to="/product">Projects</Link><Link to="/product">Documents</Link><Link to="/product">Tasks</Link><Link to="/product">Knowledge</Link><Link to="/product/integrations">Integrations</Link></div><div><strong>Build</strong><Link to="/studio">Agent Studio</Link><Link to="/studio">Custom AI Workers</Link><Link to="/use-cases/automation">Workflows</Link><Link to="/studio">Templates</Link></div><div><strong>For Teams</strong><Link to="/solutions/teams">Team Workspace</Link><Link to="/solutions/teams">Shared Knowledge</Link><Link to="/ai-workers">Team Workers</Link><Link to="/solutions/organizations">Administration</Link></div></motion.div>}</AnimatePresence>
      <div className="lumi-nav-actions"><Link to="/login">Log in</Link><Link className="lumi-nav-cta" to="/signup">Start free <ArrowRight size={15} /></Link></div>
    </div>
  </nav></header>;
}

function HeroProduct() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 44]);
  return <motion.div ref={ref} className="lumi-hero-product" initial={reduce ? false : { opacity: 0, x: 72, rotate: 1.5 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ duration: 1.05, delay: 0.18, ease }} style={{ y }}>
    <div className="lumi-product-stage" aria-hidden="true"><div className="lumi-stage-curve lumi-stage-curve--one" /><div className="lumi-stage-curve lumi-stage-curve--two" /></div>
    <div className="lumi-product-window"><div className="lumi-window-bar"><span className="lumi-window-dots"><i /><i /><i /></span><span>Team workspace</span><span>Today</span></div><img src="/images/dashboard_hero.png" alt="Lumicoria workspace dashboard showing tasks, AI workers, documents, approvals, and activity" /></div>
    <div className="lumi-hero-task"><span>Task</span><strong>Research the fintech market</strong></div>
    <div className="lumi-hero-handoff"><span className="lumi-handoff-icon"><Search size={17} /></span><span><strong>Research Worker</strong><small>Sources gathered · Competitors analyzed</small></span><ChevronRight size={17} /><span className="lumi-state">Report ready</span></div>
  </motion.div>;
}

function Hero() {
  const reduce = useReducedMotion();
  return <section className="lumi-hero"><div className="lumi-shell lumi-hero-grid"><div className="lumi-hero-copy">
    <motion.p className="lumi-hero-kicker" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease }}>AI that works with you</motion.p>
    <motion.h1 initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>Give AI the work.</motion.h1>
    <motion.p initial={reduce ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease }}>AI workers that research, analyze, create, organize, and automate real work. Use them as they are, or build your own.</motion.p>
    <motion.div className="lumi-hero-actions" initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.16, ease }}><ArrowLink to="/signup" variant="primary">Start for free</ArrowLink><ArrowLink to="#workers" variant="secondary">Explore AI Workers</ArrowLink></motion.div>
    <motion.small className="lumi-hero-audience" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }}>For individuals, professionals, builders, and teams.</motion.small>
  </div><HeroProduct /></div><div className="lumi-shell lumi-audience-strip" aria-label="Lumicoria product scope"><span><strong>21</strong> AI workers</span><span><strong>6</strong> model providers</span><span>Built for individuals and teams</span></div></section>;
}

function ProblemSection() {
  return <section className="lumi-section lumi-problem"><div className="lumi-shell"><Reveal className="lumi-section-heading lumi-section-heading--wide"><p className="lumi-kicker">Work is changing</p><h2>AI is everywhere. But your work is still scattered.</h2><p>Documents are in one place. Tasks are somewhere else. Meetings create more work. AI often means opening another tab, writing another prompt, and starting over.</p></Reveal>
    <div className="lumi-before-after"><div className="lumi-scatter-field" aria-label="Disconnected work before Lumicoria"><span className="lumi-scatter-card lumi-scatter-card--message"><MessagesSquare size={18} /> Client request</span><span className="lumi-scatter-card lumi-scatter-card--doc"><FileText size={18} /> Brief v4</span><span className="lumi-scatter-card lumi-scatter-card--decision"><CircleUserRound size={18} /> Approval in chat</span><span className="lumi-scatter-card lumi-scatter-card--task"><FolderKanban size={18} /> Follow-up task</span><p>Before: memory, copying, reminders, status chasing.</p></div>
      <div className="lumi-connected-field" aria-label="Connected work in Lumicoria"><div className="lumi-connected-line" /><div><span>Context</span><strong>Brief and conversation</strong></div><div><span>Work</span><strong>Research delegated</strong></div><div><span>Review</span><strong>Human approval required</strong></div><div><span>Result</span><strong>Report and next steps ready</strong></div><p>Lumicoria brings your work and AI together.</p></div></div>
  </div></section>;
}

function CoreValueSection() {
  const [active, setActive] = useState(0);
  const items = [
    ['Give it context', 'Bring your documents, knowledge, projects, and tools into the workspace.', Database],
    ['Give it the work', 'Assign tasks to an AI worker instead of doing every step yourself.', BriefcaseBusiness],
    ['Keep control', 'Review important outputs, track activity, and decide when a human needs to step in.', ShieldCheck],
  ] as const;
  const [title, copy, Icon] = items[active];
  return <section className="lumi-section lumi-delegate"><div className="lumi-shell"><Reveal className="lumi-section-heading"><p className="lumi-kicker">A better way to work</p><h2>Do not just chat with AI. Delegate to it.</h2><p>Give AI a goal, provide the context it needs, and let it handle the work while you stay in control.</p></Reveal><div className="lumi-delegate-stage"><div className="lumi-delegate-tabs" role="tablist" aria-label="How Lumicoria works">{items.map(([itemTitle, itemCopy, ItemIcon], index) => <button key={itemTitle} type="button" role="tab" aria-selected={active === index} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><ItemIcon size={20} /><span><strong>{itemTitle}</strong><small>{itemCopy}</small></span></button>)}</div><div className="lumi-delegate-canvas" role="tabpanel" aria-live="polite"><div className="lumi-delegate-orbit"><span>Documents</span><span>Projects</span><span>Knowledge</span><span>Tools</span></div><div className="lumi-delegate-core"><Icon size={30} /><small>0{active + 1}</small><h3>{title}</h3><p>{copy}</p></div><div className="lumi-delegate-result"><Check size={18} /><span><strong>Useful output</strong><small>Ready for review</small></span></div></div></div><ArrowLink to="#workflow" variant="text">See how it works</ArrowLink></div></section>;
}

function WorkersSection() {
  const [active, setActive] = useState(0);
  const worker = workerCategories[active];
  const Icon = worker.icon;
  return <section id="workers" className="lumi-section lumi-workers"><div className="lumi-shell"><Reveal className="lumi-section-heading lumi-section-heading--wide"><p className="lumi-kicker">Meet your AI team</p><h2>A specialist for every kind of work.</h2><p>Lumicoria comes with 21 specialized AI workers designed to help with the work people do every day.</p></Reveal><div className="lumi-workers-layout"><div className="lumi-worker-index" role="tablist" aria-label="AI worker categories">{workerCategories.map((item, index) => { const ItemIcon = item.icon; return <button key={item.name} type="button" role="tab" aria-selected={active === index} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><ItemIcon size={18} /><span>{item.name}</span><ChevronRight size={16} /></button>; })}</div><div className="lumi-worker-scene" role="tabpanel" aria-live="polite"><div className="lumi-worker-top"><span><Icon size={18} /> {worker.worker}</span><span>Specialist 0{active + 1}</span></div><div className="lumi-worker-request"><small>Give it the work</small><h3>{worker.example}</h3><p>{worker.copy}</p></div><div className="lumi-worker-run"><span><Search size={17} /> Understanding the request</span><span><Database size={17} /> Using connected context</span><span><FileCheck2 size={17} /> Preparing the result</span></div><div className="lumi-worker-output"><Check size={18} /><span><small>Output</small><strong>{worker.output}</strong></span></div></div></div><div className="lumi-section-action"><ArrowLink to="/agents" variant="primary">Explore all AI Workers</ArrowLink></div></div></section>;
}

function UseCasesSection() {
  const [active, setActive] = useState(0);
  const item = useCases[active];
  const Icon = item.icon;
  return <section id="use-cases" className="lumi-section lumi-use-cases"><div className="lumi-shell"><Reveal className="lumi-section-heading"><p className="lumi-kicker">What can you actually do?</p><h2>Turn work into something you can delegate.</h2></Reveal><div className="lumi-usecase-layout"><div className="lumi-usecase-list">{useCases.map((useCase, index) => <button key={useCase.title} type="button" className={active === index ? 'is-active' : ''} aria-pressed={active === index} onClick={() => setActive(index)}><span>0{index + 1}</span><strong>{useCase.title}</strong><ChevronRight size={17} /></button>)}</div><div className="lumi-usecase-scene" aria-live="polite"><div className="lumi-usecase-copy"><Icon size={26} /><h3>{item.title}</h3><p>{item.copy}</p></div><div className="lumi-usecase-flow">{item.steps.map((step, index) => <React.Fragment key={step}><span>{step}</span>{index < item.steps.length - 1 && <ArrowRight size={17} />}</React.Fragment>)}</div><div className="lumi-usecase-result"><FileCheck2 size={24} /><span><small>Result</small><strong>Structured work, ready to use</strong></span></div></div></div></div></section>;
}

function WorkspaceSection() {
  const [active, setActive] = useState(0);
  const [name, copy, FeatureIcon] = workspaceFeatures[active];
  return <section id="workspace" className="lumi-section lumi-workspace"><div className="lumi-shell"><Reveal className="lumi-section-heading lumi-section-heading--wide"><p className="lumi-kicker">One place for your work</p><h2>Everything your AI needs. Everything you need to stay in control.</h2><p>Projects, documents, tasks, meetings, knowledge, calendar, AI workers, and workflows live together.</p></Reveal><div className="lumi-workspace-frame"><div className="lumi-workspace-sidebar"><BrandMark />{workspaceFeatures.map(([featureName,, NavIcon], index) => <button key={featureName} type="button" className={active === index ? 'is-active' : ''} aria-pressed={active === index} onClick={() => setActive(index)}><NavIcon size={18} /><span>{featureName}</span></button>)}</div><div className="lumi-workspace-main"><div className="lumi-workspace-head"><span>My workspace</span><span>Context connected</span></div><div className="lumi-workspace-feature"><div><FeatureIcon size={30} /><small>Workspace 0{active + 1}</small><h3>{name}</h3><p>{copy}</p></div><div className="lumi-workspace-preview"><img src="/images/dashboard_hero.png" alt="Lumicoria workspace dashboard" /></div></div></div></div></div></section>;
}

function WorkflowDemo() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return undefined;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % workflowStages.length), 4200);
    return () => window.clearInterval(timer);
  }, [reduce]);
  const stage = workflowStages[active];
  return <section id="workflow" className="lumi-section lumi-workflow-section"><div className="lumi-shell lumi-workflow-layout"><div className="lumi-workflow-copy"><p className="lumi-kicker">One thread from context to completion</p><h2>See what happens next.</h2><p>A request becomes useful work without hiding the review point or losing the decisions that shaped it.</p>
    <div className="lumi-workflow-nav" role="tablist" aria-label="Workflow stages">{workflowStages.map((item, index) => <button key={item.key} type="button" role="tab" aria-selected={active === index} aria-controls="workflow-panel" className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}><span>{item.label}</span><ChevronRight size={17} /></button>)}</div>
  </div><div id="workflow-panel" className="lumi-workflow-canvas" role="tabpanel" aria-live="polite"><div className="lumi-canvas-header"><span>Morning workflow</span><span>Human review on</span></div><div className="lumi-canvas-route" aria-hidden="true">{workflowStages.map((item, index) => <i key={item.key} className={index <= active ? 'is-complete' : ''} />)}</div>
    <AnimatePresence mode="wait"><motion.div key={stage.key} className="lumi-stage-panel" initial={reduce ? false : { opacity: 0, x: 28, filter: 'blur(6px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} exit={reduce ? undefined : { opacity: 0, x: -18 }} transition={{ duration: 0.48, ease }}><div className="lumi-stage-topline"><span>{stage.label}</span><span className={`lumi-stage-status lumi-stage-status--${stage.key}`}>{stage.state}</span></div><h3>{stage.title}</h3><p>{stage.copy}</p><div className="lumi-stage-evidence"><span><FileText size={16} /> Source brief</span><span><MessagesSquare size={16} /> Prior conversation</span><span><CircleUserRound size={16} /> Owner visible</span></div></motion.div></AnimatePresence>
    <div className="lumi-canvas-footer"><span>Every action stays in the activity history.</span><History size={18} /></div></div></div></section>;
}

function OutcomeProofSection() {
  return <section id="outcomes" className="lumi-section lumi-outcomes"><div className="lumi-shell"><Reveal className="lumi-section-heading"><p className="lumi-kicker">Real work, visible results</p><h2>Less searching. Less chasing. More finished work.</h2><p>Lumicoria keeps the context beside the action so work can move without another round of reconstruction.</p></Reveal>
    <div className="lumi-outcome-grid"><div className="lumi-outcome-product"><img src="/images/dashboard_hero.png" alt="Lumicoria dashboard with work status and approval activity" /><div className="lumi-outcome-caption"><strong>Your work has a home.</strong><span>Projects, documents, tasks, people, and AI workers share one operating view.</span></div></div>
      {outcomeCards.map(({ title, copy, icon: Icon, tone }) => <article key={title} className={`lumi-outcome-card lumi-outcome-card--${tone}`}><Icon size={25} /><h3>{title}</h3><p>{copy}</p></article>)}</div>
  </div></section>;
}

function TeamSection() {
  return <section id="teams" className="lumi-section lumi-team"><div className="lumi-shell"><div className="lumi-team-heading"><Reveal><p className="lumi-kicker">For teams</p><h2>Give your team AI that works with everyone.</h2><p>Do not let useful knowledge disappear into someone's private chat. Share AI workers, knowledge, projects, documents, tasks, workflows, decisions, and activity in one environment.</p><ArrowLink to="/signup" variant="primary">Create a team workspace</ArrowLink></Reveal></div>
    <div className="lumi-team-board"><div className="lumi-team-rail"><BrandMark /><button type="button" aria-label="Workspace overview"><PanelTop size={19} /></button><button type="button" aria-label="Team members"><UsersRound size={19} /></button><button type="button" aria-label="Workflow history"><History size={19} /></button></div>
      <div className="lumi-team-main"><div className="lumi-team-toolbar"><span>Partnership request</span><span className="lumi-state">In review</span></div><div className="lumi-team-request"><div><small>Request</small><h3>Submit the Q4 partner proposal</h3></div><div className="lumi-owner"><span>MO</span><div><small>Owner</small><strong>Maya Okafor</strong></div></div></div>
        <div className="lumi-team-columns"><div><small>Context</small><strong>4 connected sources</strong><span>Brief, call notes, pricing, account history</span></div><div><small>Approval</small><strong>Finance review</strong><span>Waiting on one decision</span></div><div><small>Next step</small><strong>Submit proposal</strong><span>Due Thursday</span></div></div><div className="lumi-activity-row"><span><History size={17} /> Activity history</span><span>Draft created</span><span>Owner confirmed</span><span>Review requested</span></div>
      </div></div>
  </div></section>;
}

function PersonalSection() {
  return <section id="personal" className="lumi-section lumi-personal"><div className="lumi-shell lumi-personal-layout"><div className="lumi-personal-device"><div className="lumi-device-top"><span>My work</span><span>Today</span></div><div className="lumi-device-title">Three things need your attention.</div>
    <div className="lumi-device-item is-current"><FileText size={18} /><span><strong>Research brief</strong><small>Ready for review</small></span><ChevronRight size={17} /></div><div className="lumi-device-item"><BookOpen size={18} /><span><strong>Study notes</strong><small>Sources connected</small></span><ChevronRight size={17} /></div><div className="lumi-device-item"><CalendarDays size={18} /><span><strong>Friday plan</strong><small>Next steps prepared</small></span><ChevronRight size={17} /></div><div className="lumi-device-command">Ask Lumicoria about your work <ArrowRight size={17} /></div></div>
    <Reveal className="lumi-personal-copy"><p className="lumi-kicker">For you</p><h2>Your personal AI team.</h2><p>You do not need a company to use Lumicoria. Research a topic, study for an exam, analyze a document, plan a project, write a report, organize your work, analyze data, or manage repetitive tasks.</p><div className="lumi-inline-list"><span>Research</span><span>Study</span><span>Documents</span><span>Plans</span><span>Data</span><span>Follow-ups</span></div><ArrowLink to="/signup" variant="text">Start using Lumicoria free</ArrowLink></Reveal>
  </div></section>;
}

function ProfessionalsSection() {
  const roles = ['Consultant', 'Researcher', 'Manager', 'Marketer', 'Analyst', 'Designer', 'Founder'];
  return <section id="professionals" className="lumi-section lumi-professionals"><div className="lumi-shell lumi-professional-layout"><Reveal className="lumi-professional-copy"><p className="lumi-kicker">For professionals</p><h2>Spend less time doing the routine work.</h2><p>Move from information to work to result without manually handling every step.</p><div className="lumi-role-strip">{roles.map((role) => <span key={role}>{role}</span>)}</div><ArrowLink to="/agents" variant="text">Explore professional workflows</ArrowLink></Reveal><div className="lumi-professional-flow"><div><small>Information</small><strong>Briefs, data, notes, documents</strong></div><ArrowRight size={22} /><div><small>Work</small><strong>Research, analyze, create, organize</strong></div><ArrowRight size={22} /><div className="is-result"><small>Result</small><strong>A useful output, ready to review</strong></div></div></div></section>;
}

function BuilderIntroSection() {
  return <section className="lumi-section lumi-builder-intro"><div className="lumi-shell lumi-builder-intro-layout"><Reveal><p className="lumi-kicker">Build what you need</p><h2>If the AI worker you need does not exist, build it.</h2><p>Lumicoria Studio lets you create your own AI workers and workflows without building the entire system from scratch.</p><div className="lumi-builder-actions"><ArrowLink to="/agent-builder" variant="primary">Build your first AI Worker</ArrowLink><ArrowLink to="/agent-builder" variant="secondary">Explore templates</ArrowLink></div></Reveal><div className="lumi-builder-spec"><div className="lumi-builder-spec-head"><span>Custom AI Worker</span><span>Draft</span></div><h3>Give your worker what it needs.</h3><div className="lumi-builder-spec-list"><span>Instructions</span><span>Knowledge</span><span>Tools</span><span>Workflows</span><span>Rules</span><span>Approval steps</span></div><div className="lumi-builder-spec-foot"><Check size={17} /> Test it, publish it, and put it to work.</div></div></div></section>;
}

function StudioSection() {
  const [active, setActive] = useState(0);
  const items = [['Define the work', 'Choose what you want your AI worker to accomplish.'], ['Add context', 'Connect documents, knowledge, tools, and instructions.'], ['Test it', 'Run it against real examples before putting it to work.'], ['Publish it', 'Share it with yourself, your team, or your organization.']];
  return <section id="studio" className="lumi-section lumi-studio"><div className="lumi-shell"><Reveal className="lumi-section-heading"><p className="lumi-kicker">From idea to AI worker</p><h2>Build. Test. Publish.</h2><p>Start with a template or build from the ground up. There is no need to start from an empty screen.</p></Reveal>
    <div className="lumi-studio-layout"><div className="lumi-studio-list">{items.map(([title, copy], index) => <button key={title} type="button" className={active === index ? 'is-active' : ''} aria-pressed={active === index} onClick={() => setActive(index)}><span><strong>{title}</strong><small>{copy}</small></span><ChevronDown size={19} /></button>)}<ArrowLink to="/agent-builder" variant="text">Explore Studio</ArrowLink></div>
      <div className="lumi-studio-canvas"><div className="lumi-studio-toolbar"><span>Lumicoria Studio</span><span>Proposal worker</span><button type="button">Publish</button></div><div className="lumi-studio-space"><div className="lumi-studio-node lumi-studio-node--request"><small>Instructions</small><strong>Prepare a partner proposal</strong></div><div className="lumi-studio-connector lumi-studio-connector--one" /><div className={`lumi-studio-node lumi-studio-node--work ${active === 1 ? 'is-emphasized' : ''}`}><small>Knowledge and tools</small><strong>Use account context</strong></div><div className="lumi-studio-connector lumi-studio-connector--two" /><div className={`lumi-studio-node lumi-studio-node--review ${active === 2 ? 'is-emphasized' : ''}`}><small>Rules</small><strong>Human approval</strong></div><div className={`lumi-studio-inspector ${active === 0 ? 'is-emphasized' : ''}`}><span>AI worker settings</span><label>Outcome<strong>Submit an approved proposal</strong></label><label>Approval step<strong>Required before submission</strong></label></div></div></div>
    </div>
  </div></section>;
}

function IntegrationsSection() {
  const [active, setActive] = useState(0);
  return <section id="integrations" className="lumi-section lumi-integrations"><div className="lumi-shell lumi-integration-layout"><Reveal className="lumi-integration-copy"><p className="lumi-kicker">Works with your tools</p><h2>Bring AI into the work you already do.</h2><p>Connect Google Workspace, Slack, Notion, Salesforce, Stripe, and AI providers. You do not have to move your work to Lumicoria. Bring your work with you.</p><div className="lumi-integration-groups"><span>Google Workspace</span><span>Work and communication</span><span>Business</span><span>AI</span></div><ArrowLink to="/contact" variant="text">Explore integrations</ArrowLink></Reveal>
    <div className="lumi-integration-map"><div className="lumi-integration-orbit" aria-label="Available integrations">{integrations.map(([name, src], index) => <button key={name} type="button" className={active === index ? 'is-active' : ''} aria-pressed={active === index} onClick={() => setActive(index)}><img src={src} alt="" /><span>{name}</span></button>)}</div><div className="lumi-integration-center"><img src="/images/lumicoria-logo-gradient.png" alt="" /><strong>Lumicoria</strong><span>{integrations[active][0]} connected</span></div></div>
  </div></section>;
}

function ModelsSection() {
  return <section className="lumi-section lumi-models"><div className="lumi-shell lumi-model-layout"><Reveal><p className="lumi-kicker">Intelligence without lock-in</p><h2>Use the right AI for the job.</h2><p>Lumicoria can work across multiple model providers, so your workflows are not tied to a single AI system.</p><strong>Lumicoria handles the environment. You choose the intelligence.</strong></Reveal><div className="lumi-model-rail">{modelProviders.map(([name, src], index) => <div key={name}><span>0{index + 1}</span><img src={src} alt="" /><strong>{name}</strong></div>)}<div><span>06</span><Boxes size={28} /><strong>Local models</strong></div></div></div></section>;
}

function OrganizationsSection() {
  const benefits = [
    ['Connect your work', 'Bring your existing tools, documents, and knowledge together.', Database],
    ['Deploy AI workers', 'Give teams specialized workers for the work they actually do.', BrainCircuit],
    ['Keep humans involved', 'Review important decisions and outputs before they move forward.', CircleUserRound],
    ['Stay in control', 'Manage permissions, activity, integrations, and AI usage from one environment.', ShieldCheck],
  ] as const;
  return <section id="organizations" className="lumi-section lumi-organizations"><div className="lumi-shell"><Reveal className="lumi-section-heading lumi-section-heading--wide"><p className="lumi-kicker">For organizations</p><h2>Turn your workflows into an AI workforce.</h2><p>Introduce AI into real business processes without forcing teams to replace everything they already use.</p></Reveal><div className="lumi-organization-layout"><div className="lumi-org-command"><div className="lumi-org-command-top"><BrandMark /><span>Organization workspace</span></div><h3>One environment for your people, work, and AI.</h3><div className="lumi-org-command-lines"><span>Shared workers</span><span>Connected tools</span><span>Review paths</span></div><ArrowLink to="/enterprise" variant="primary">Talk to Enterprise</ArrowLink></div><div className="lumi-org-benefits">{benefits.map(([title, copy, BenefitIcon]) => <div key={title}><BenefitIcon size={21} /><span><strong>{title}</strong><small>{copy}</small></span></div>)}</div></div></div></section>;
}

function GovernanceSection() {
  return <section id="governance" className="lumi-section lumi-governance"><div className="lumi-shell lumi-governance-layout"><div className="lumi-governance-list"><div><LockKeyhole size={20} /><span><strong>Permissions</strong><small>People only see the work and context available to them.</small></span></div><div><CircleUserRound size={20} /><span><strong>Human review</strong><small>Important work can pause for judgment before it moves.</small></span></div><div><History size={20} /><span><strong>Activity history</strong><small>Teams can see what happened, who acted, and what changed.</small></span></div><div><ShieldCheck size={20} /><span><strong>Data boundaries</strong><small>Context stays scoped to the workspace and people that need it.</small></span></div></div>
    <Reveal className="lumi-governance-copy"><p className="lumi-kicker">Built for responsible AI</p><h2>Powerful enough to work. Controlled enough to trust.</h2><p>As AI becomes part of real work, teams need visibility, permissions, review, accountability, and clear data boundaries.</p><div className="lumi-availability"><span><Check size={16} /> Available now</span><strong>Review paths, ownership, activity history, workspace permissions</strong></div><div className="lumi-availability lumi-availability--roadmap"><span>Roadmap</span><strong>Additional regions and expanded compliance coverage</strong></div><ArrowLink to="/contact" variant="text">Explore security</ArrowLink></Reveal>
  </div></section>;
}

function WhySection() {
  const reasons = [
    ['Ready to use', 'Start with specialized AI workers instead of building everything yourself.', BrainCircuit],
    ['Built around your work', 'Your documents, projects, knowledge, and workflows provide the context.', FolderKanban],
    ['Build when you need to', 'Create your own AI workers and workflows with Studio.', PenTool],
    ['Grows with you', 'Start alone. Bring in your team. Scale across your organization.', UsersRound],
  ] as const;
  return <section className="lumi-section lumi-why"><div className="lumi-shell"><Reveal className="lumi-section-heading"><p className="lumi-kicker">Why Lumicoria?</p><h2>AI should do more than answer questions.</h2></Reveal><div className="lumi-why-grid">{reasons.map(([title, copy, ReasonIcon], index) => <article key={title}><span>0{index + 1}</span><ReasonIcon size={24} /><h3>{title}</h3><p>{copy}</p></article>)}</div><div className="lumi-why-close">One platform. From personal productivity to organizational AI.</div></div></section>;
}

function CustomBuildsSection() {
  const offers = [
    ['Discovery Sprint', 'Understand the opportunity.'],
    ['Production AI Worker', 'Build and deploy the workflow.'],
    ['Custom AI System', 'Design a larger AI solution around your organization.'],
  ] as const;
  return <section className="lumi-section lumi-custom-builds"><div className="lumi-shell lumi-custom-layout"><Reveal><p className="lumi-kicker">Need something more specific?</p><h2>We will build it with you.</h2><p>Have a workflow that needs more than a ready-made AI worker? Lumicoria can help design, build, and deploy custom AI workflows around your operation.</p><ArrowLink to="/contact" variant="primary">Talk to our team</ArrowLink></Reveal><div className="lumi-custom-list">{offers.map(([title, copy], index) => <div key={title}><span>0{index + 1}</span><div><strong>{title}</strong><small>{copy}</small></div><ArrowUpRight size={19} /></div>)}</div></div></section>;
}

function PricingSection() {
  return <section id="pricing" className="lumi-section lumi-pricing"><div className="lumi-shell"><Reveal className="lumi-section-heading"><p className="lumi-kicker">Simple to start</p><h2>Start free. Grow when the work grows.</h2><p>Individuals can start without a sales call. Teams can add shared workspaces and more capacity when they need it.</p></Reveal><div className="lumi-pricing-grid">{plans.map((plan) => <article key={plan.name} className={plan.featured ? 'is-featured' : ''}><div className="lumi-plan-heading"><span>{plan.name}</span><strong>{plan.price}</strong></div><p>{plan.description}</p><ul>{plan.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul><ArrowLink to={plan.href} variant={plan.featured ? 'primary' : 'text'}>{plan.cta}</ArrowLink></article>)}</div><div className="lumi-pricing-foot"><span>Need every detail?</span><ArrowLink to="/pricing" variant="text">View full pricing</ArrowLink></div></div></section>;
}

function FAQSection() {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  return <section className="lumi-section lumi-faq"><div className="lumi-shell lumi-faq-layout"><div><p className="lumi-kicker">FAQ</p><h2>A clear place to start.</h2><p>Practical answers before you put Lumicoria into your work.</p></div><div className="lumi-faq-list">{faqs.map(([question, answer], index) => <div key={question} className="lumi-faq-item"><button type="button" aria-expanded={open === index} aria-controls={`answer-${index}`} onClick={() => setOpen(index === open ? -1 : index)}>{question}<ChevronDown size={18} /></button><AnimatePresence initial={false}>{open === index && <motion.p id={`answer-${index}`} initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.24, ease }}>{answer}</motion.p>}</AnimatePresence></div>)}</div></div></section>;
}

function FinalCTA() {
  return <section className="lumi-final"><div className="lumi-shell lumi-final-inner"><p className="lumi-kicker">Your work is waiting</p><h2>You do not need another AI tool. You need AI that can do the work.</h2><p>Start with one task. Give Lumicoria the context. Delegate the work. See what happens.</p><div><ArrowLink to="/signup" variant="primary">Start for free</ArrowLink><ArrowLink to="/contact" variant="secondary">Book a demo</ArrowLink></div><small>No credit card required to get started.</small></div></section>;
}

function Footer() {
  return <footer className="lumi-footer"><div className="lumi-footer-word">Lumicoria</div><div className="lumi-shell lumi-footer-grid lumi-footer-grid--expanded"><div><BrandMark inverted /><h3>Give AI the work.</h3><p>AI workers for individuals, professionals, builders, teams, and organizations.</p></div><div><strong>Product</strong><Link to="/ai-workers">AI Workers</Link><Link to="/product">AI Workspace</Link><Link to="/product">Projects</Link><Link to="/product">Documents</Link><Link to="/product">Tasks</Link><Link to="/product">Knowledge</Link><Link to="/product/integrations">Integrations</Link><Link to="/pricing">Pricing</Link></div><div><strong>Build</strong><Link to="/studio">Lumicoria Studio</Link><Link to="/agent-builder">Build an AI Worker</Link><Link to="/studio">Templates</Link><Link to="/use-cases/automation">Workflows</Link><Link to="/docs">API</Link></div><div><strong>Solutions</strong><Link to="/solutions/individuals">Individuals</Link><Link to="/solutions/professionals">Professionals</Link><Link to="/studio">Builders</Link><Link to="/solutions/teams">Teams</Link><Link to="/solutions/organizations">Organizations</Link><Link to="/enterprise">Enterprise</Link></div><div><strong>Use Cases</strong><Link to="/use-cases/research">Research</Link><Link to="/use-cases">Productivity</Link><Link to="/use-cases/documents">Documents</Link><Link to="/use-cases">Data Analysis</Link><Link to="/use-cases">Marketing</Link><Link to="/use-cases">Learning</Link><Link to="/use-cases">Operations</Link><Link to="/use-cases/automation">Automation</Link></div><div><strong>Resources</strong><Link to="/docs">Documentation</Link><Link to="/docs">Help Center</Link><Link to="/blog">Blog</Link><Link to="/docs">Guides</Link><Link to="/contact">Community</Link></div><div><strong>Company</strong><Link to="/about">About</Link><Link to="/careers">Careers</Link><Link to="/contact">Contact</Link><Link to="/responsible-ai">Security</Link></div></div><div className="lumi-shell lumi-footer-bottom"><span>© {new Date().getFullYear()} Lumicoria.ai. All rights reserved.</span><span><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link> · <Link to="/responsible-ai">Security</Link> · <Link to="/contact">Contact</Link></span></div></footer>;
}

export default function OutcomeLanding() {
  return <div className="lumi-landing"><LandingNav /><main><Hero /><ProblemSection /><CoreValueSection /><WorkersSection /><UseCasesSection /><OutcomeProofSection /><WorkspaceSection /><PersonalSection /><ProfessionalsSection /><BuilderIntroSection /><StudioSection /><TeamSection /><OrganizationsSection /><IntegrationsSection /><ModelsSection /><GovernanceSection /><WhySection /><PricingSection /><CustomBuildsSection /><FAQSection /><FinalCTA /></main><Footer /></div>;
}
