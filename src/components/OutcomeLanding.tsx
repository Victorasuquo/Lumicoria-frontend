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
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronDown,
  ChevronRight, CircleUserRound, FileCheck2, FileText, FolderKanban, History,
  LockKeyhole, Menu, MessagesSquare, PanelTop, ShieldCheck, UsersRound, X,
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
  { name: 'Free', price: '$0', description: 'Explore the workspace and put your first AI workers to work.', features: ['2 AI workers', '50 AI runs', '10 documents'], cta: 'Start free', href: '/signup' },
  { name: 'Starter', price: '$29/month', description: 'For professionals who want more capacity and more connected work.', features: ['5 AI workers', '500 AI runs', '100 documents'], cta: 'Choose Starter', href: '/signup' },
  { name: 'Professional', price: '$79/user/month', description: 'For growing teams that need shared work, model choice, and API access.', features: ['15 AI workers', 'Shared workspace', '6 model providers', 'API access'], cta: 'Choose Professional', href: '/contact', featured: true },
  { name: 'Enterprise', price: 'Custom', description: 'For organizations that need governance, identity controls, and deployment options.', features: ['Organization controls', 'SSO and SCIM', 'Audit capabilities'], cta: 'Talk to Enterprise', href: '/enterprise' },
] as const;

const faqs = [
  ['What is Lumicoria?', 'Lumicoria is a work environment where AI workers can use your context to research, analyze, create, organize, and carry work forward.'],
  ['Can I use Lumicoria on my own?', 'Yes. You can start with a personal workspace, then add collaborators or move into a team workspace when the work grows.'],
  ['Can I build my own workflow?', 'Yes. Studio lets you define the job, connect context and tools, set review points, test the workflow, and publish it.'],
  ['Will Lumicoria act without approval?', 'Teams can define where human review is required. Important work can pause for approval before it is submitted or handed off.'],
  ['Does Lumicoria work with our existing tools?', 'Lumicoria connects with Google Workspace, Slack, Notion, Salesforce, Stripe, and multiple AI model providers.'],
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
  useEffect(() => {
    if (!open) return undefined;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <header className="lumi-nav-wrap"><nav className="lumi-nav" aria-label="Primary navigation">
    <Link to="/" aria-label="Lumicoria home"><BrandMark /></Link>
    <button className="lumi-nav-toggle" type="button" aria-expanded={open} aria-controls="landing-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
    <div id="landing-navigation" className={`lumi-nav-content ${open ? 'is-open' : ''}`}>
      <div className="lumi-nav-links"><a href="#workflow" onClick={() => setOpen(false)}>How it works</a><a href="#teams" onClick={() => setOpen(false)}>For teams</a><a href="#studio" onClick={() => setOpen(false)}>Studio</a><a href="#integrations" onClick={() => setOpen(false)}>Integrations</a><a href="#pricing" onClick={() => setOpen(false)}>Pricing</a></div>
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
    <div className="lumi-hero-handoff"><span className="lumi-handoff-icon"><FileText size={17} /></span><span><strong>Proposal draft</strong><small>Context connected</small></span><ChevronRight size={17} /><span className="lumi-state">Needs review</span></div>
  </motion.div>;
}

function Hero() {
  const reduce = useReducedMotion();
  return <section className="lumi-hero"><div className="lumi-shell lumi-hero-grid"><div className="lumi-hero-copy">
    <motion.h1 initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>From scattered context to completed work.</motion.h1>
    <motion.p initial={reduce ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease }}>Connect requests, documents, decisions, and tasks so every important piece of work has an owner and a next step.</motion.p>
    <motion.div className="lumi-hero-actions" initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.16, ease }}><ArrowLink to="/signup" variant="primary">Start free</ArrowLink><ArrowLink to="#workflow" variant="secondary">See how it works</ArrowLink></motion.div>
  </div><HeroProduct /></div><div className="lumi-shell lumi-audience-strip" aria-label="Designed for founders, operators, and small teams"><span>For founders</span><span>Operators</span><span>Project leads</span><span>Customer teams</span><span>5-50 person teams</span></div></section>;
}

function ProblemSection() {
  return <section className="lumi-section lumi-problem"><div className="lumi-shell"><Reveal className="lumi-section-heading lumi-section-heading--wide"><h2>Work does not disappear. It gets scattered.</h2><p>Decisions, files, requests, and follow-ups live in different tools. People become the system that keeps them connected.</p></Reveal>
    <div className="lumi-before-after"><div className="lumi-scatter-field" aria-label="Disconnected work before Lumicoria"><span className="lumi-scatter-card lumi-scatter-card--message"><MessagesSquare size={18} /> Client request</span><span className="lumi-scatter-card lumi-scatter-card--doc"><FileText size={18} /> Brief v4</span><span className="lumi-scatter-card lumi-scatter-card--decision"><CircleUserRound size={18} /> Approval in chat</span><span className="lumi-scatter-card lumi-scatter-card--task"><FolderKanban size={18} /> Follow-up task</span><p>Before: memory, copying, reminders, status chasing.</p></div>
      <div className="lumi-connected-field" aria-label="Connected work in Lumicoria"><div className="lumi-connected-line" /><div><span>Context</span><strong>Brief and conversation</strong></div><div><span>Owner</span><strong>Maya, Operations</strong></div><div><span>Review</span><strong>Approval required</strong></div><div><span>Next step</span><strong>Submit and assign follow-up</strong></div><p>After: one connected thread with visible ownership.</p></div></div>
  </div></section>;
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

function OutcomesSection() {
  return <section id="use-cases" className="lumi-section lumi-outcomes"><div className="lumi-shell"><Reveal className="lumi-section-heading"><h2>Less searching. Less chasing. More finished work.</h2><p>Lumicoria keeps the context beside the action so work can move without another round of reconstruction.</p></Reveal>
    <div className="lumi-outcome-grid"><div className="lumi-outcome-product"><img src="/images/dashboard_hero.png" alt="Lumicoria dashboard with work status and approval activity" /><div className="lumi-outcome-caption"><strong>Your work has a home.</strong><span>Projects, documents, tasks, people, and AI workers share one operating view.</span></div></div>
      {outcomeCards.map(({ title, copy, icon: Icon, tone }) => <article key={title} className={`lumi-outcome-card lumi-outcome-card--${tone}`}><Icon size={25} /><h3>{title}</h3><p>{copy}</p></article>)}</div>
  </div></section>;
}

function TeamSection() {
  return <section id="teams" className="lumi-section lumi-team"><div className="lumi-shell"><div className="lumi-team-heading"><Reveal><h2>Give every request somewhere to go.</h2><p>Shared context, clear owners, visible approvals, and a full activity trail for the work your team cannot afford to lose.</p><ArrowLink to="/signup" variant="primary">Start free</ArrowLink></Reveal></div>
    <div className="lumi-team-board"><div className="lumi-team-rail"><BrandMark /><button type="button" aria-label="Workspace overview"><PanelTop size={19} /></button><button type="button" aria-label="Team members"><UsersRound size={19} /></button><button type="button" aria-label="Workflow history"><History size={19} /></button></div>
      <div className="lumi-team-main"><div className="lumi-team-toolbar"><span>Partnership request</span><span className="lumi-state">In review</span></div><div className="lumi-team-request"><div><small>Request</small><h3>Submit the Q4 partner proposal</h3></div><div className="lumi-owner"><span>MO</span><div><small>Owner</small><strong>Maya Okafor</strong></div></div></div>
        <div className="lumi-team-columns"><div><small>Context</small><strong>4 connected sources</strong><span>Brief, call notes, pricing, account history</span></div><div><small>Approval</small><strong>Finance review</strong><span>Waiting on one decision</span></div><div><small>Next step</small><strong>Submit proposal</strong><span>Due Thursday</span></div></div><div className="lumi-activity-row"><span><History size={17} /> Activity history</span><span>Draft created</span><span>Owner confirmed</span><span>Review requested</span></div>
      </div></div>
  </div></section>;
}

function PersonalSection() {
  return <section id="personal" className="lumi-section lumi-personal"><div className="lumi-shell lumi-personal-layout"><div className="lumi-personal-device"><div className="lumi-device-top"><span>My work</span><span>Today</span></div><div className="lumi-device-title">Three things need your attention.</div>
    <div className="lumi-device-item is-current"><FileText size={18} /><span><strong>Research brief</strong><small>Ready for review</small></span><ChevronRight size={17} /></div><div className="lumi-device-item"><BookOpen size={18} /><span><strong>Study notes</strong><small>Sources connected</small></span><ChevronRight size={17} /></div><div className="lumi-device-item"><CalendarDays size={18} /><span><strong>Friday plan</strong><small>Next steps prepared</small></span><ChevronRight size={17} /></div><div className="lumi-device-command">Ask Lumicoria about your work <ArrowRight size={17} /></div></div>
    <Reveal className="lumi-personal-copy"><h2>Your work has a home before it becomes team work.</h2><p>Collect notes, commitments, documents, and follow-ups without losing the thread. Invite people only when the work needs them.</p><div className="lumi-inline-list"><span>Research</span><span>Documents</span><span>Plans</span><span>Follow-ups</span></div><ArrowLink to="/signup" variant="text">Start your workspace</ArrowLink></Reveal>
  </div></section>;
}

function StudioSection() {
  const [active, setActive] = useState(0);
  const items = [['Define the job', 'Describe the outcome and the rules that shape it.'], ['Connect context', 'Choose the documents, knowledge, and tools the workflow can use.'], ['Set review points', 'Decide where a person must approve, correct, or take over.'], ['Publish the workflow', 'Make it available to the people who need it.']];
  return <section id="studio" className="lumi-section lumi-studio"><div className="lumi-shell"><Reveal className="lumi-section-heading"><h2>Shape Lumicoria around the way your team works.</h2><p>Studio adapts the workflow. It does not ask your team to relearn the work.</p></Reveal>
    <div className="lumi-studio-layout"><div className="lumi-studio-list">{items.map(([title, copy], index) => <button key={title} type="button" className={active === index ? 'is-active' : ''} aria-pressed={active === index} onClick={() => setActive(index)}><span><strong>{title}</strong><small>{copy}</small></span><ChevronDown size={19} /></button>)}<ArrowLink to="/agent-builder" variant="text">Explore Studio</ArrowLink></div>
      <div className="lumi-studio-canvas"><div className="lumi-studio-toolbar"><span>Lumicoria Studio</span><span>Proposal workflow</span><button type="button">Publish</button></div><div className="lumi-studio-space"><div className="lumi-studio-node lumi-studio-node--request"><small>Trigger</small><strong>New partner request</strong></div><div className="lumi-studio-connector lumi-studio-connector--one" /><div className={`lumi-studio-node lumi-studio-node--work ${active === 1 ? 'is-emphasized' : ''}`}><small>Context</small><strong>Find relevant material</strong></div><div className="lumi-studio-connector lumi-studio-connector--two" /><div className={`lumi-studio-node lumi-studio-node--review ${active === 2 ? 'is-emphasized' : ''}`}><small>Review</small><strong>Human approval</strong></div><div className={`lumi-studio-inspector ${active === 0 ? 'is-emphasized' : ''}`}><span>Workflow settings</span><label>Outcome<strong>Submit an approved proposal</strong></label><label>Review point<strong>Required before submission</strong></label></div></div></div>
    </div>
  </div></section>;
}

function IntegrationsSection() {
  const [active, setActive] = useState(0);
  return <section id="integrations" className="lumi-section lumi-integrations"><div className="lumi-shell lumi-integration-layout"><Reveal className="lumi-integration-copy"><h2>Bring the work you already have into one connected flow.</h2><p>Use existing tools as context, destinations, and steps in the workflow. Lumicoria sits between them without replacing them.</p><ArrowLink to="/contact" variant="text">Discuss an integration</ArrowLink></Reveal>
    <div className="lumi-integration-map"><div className="lumi-integration-orbit" aria-label="Available integrations">{integrations.map(([name, src], index) => <button key={name} type="button" className={active === index ? 'is-active' : ''} aria-pressed={active === index} onClick={() => setActive(index)}><img src={src} alt="" /><span>{name}</span></button>)}</div><div className="lumi-integration-center"><img src="/images/lumicoria-logo-gradient.png" alt="" /><strong>Lumicoria</strong><span>{integrations[active][0]} connected</span></div></div>
  </div></section>;
}

function GovernanceSection() {
  return <section id="governance" className="lumi-section lumi-governance"><div className="lumi-shell lumi-governance-layout"><div className="lumi-governance-list"><div><LockKeyhole size={20} /><span><strong>Permissions</strong><small>People only see the work and context available to them.</small></span></div><div><CircleUserRound size={20} /><span><strong>Human review</strong><small>Important work can pause for judgment before it moves.</small></span></div><div><History size={20} /><span><strong>Activity history</strong><small>Teams can see what happened, who acted, and what changed.</small></span></div><div><ShieldCheck size={20} /><span><strong>Data boundaries</strong><small>Context stays scoped to the workspace and people that need it.</small></span></div></div>
    <Reveal className="lumi-governance-copy"><h2>Control is part of the workflow.</h2><p>Lumicoria keeps ownership, review, permissions, and status visible. Current availability and roadmap work are described separately, without turning plans into promises.</p><div className="lumi-availability"><span><Check size={16} /> Available now</span><strong>Review paths, ownership, activity history, workspace permissions</strong></div><div className="lumi-availability lumi-availability--roadmap"><span>Roadmap</span><strong>Additional regions and expanded compliance coverage</strong></div></Reveal>
  </div></section>;
}

function PricingSection() {
  return <section id="pricing" className="lumi-section lumi-pricing"><div className="lumi-shell"><Reveal className="lumi-section-heading"><h2>Start alone. Add the team when the work is ready.</h2><p>One clear path from a personal workspace to shared operations and organization-wide control.</p></Reveal><div className="lumi-pricing-grid">{plans.map((plan) => <article key={plan.name} className={plan.featured ? 'is-featured' : ''}><div className="lumi-plan-heading"><span>{plan.name}</span><strong>{plan.price}</strong></div><p>{plan.description}</p><ul>{plan.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul><ArrowLink to={plan.href} variant={plan.featured ? 'primary' : 'text'}>{plan.cta}</ArrowLink></article>)}</div><div className="lumi-pricing-foot"><span>Need every detail?</span><ArrowLink to="/pricing" variant="text">View full pricing</ArrowLink></div></div></section>;
}

function FAQSection() {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  return <section className="lumi-section lumi-faq"><div className="lumi-shell lumi-faq-layout"><div><h2>A clear place to start.</h2><p>Five practical questions people ask before they put Lumicoria into their work.</p></div><div className="lumi-faq-list">{faqs.map(([question, answer], index) => <div key={question} className="lumi-faq-item"><button type="button" aria-expanded={open === index} aria-controls={`answer-${index}`} onClick={() => setOpen(index === open ? -1 : index)}>{question}<ChevronDown size={18} /></button><AnimatePresence initial={false}>{open === index && <motion.p id={`answer-${index}`} initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.24, ease }}>{answer}</motion.p>}</AnimatePresence></div>)}</div></div></section>;
}

function FinalCTA() {
  return <section className="lumi-final"><div className="lumi-shell lumi-final-inner"><h2>Give important work somewhere to go.</h2><p>Connect the context, clarify ownership, and keep work moving from request to outcome.</p><div><ArrowLink to="/signup" variant="primary">Start free</ArrowLink><ArrowLink to="/contact" variant="secondary">Talk to our team</ArrowLink></div></div></section>;
}

function Footer() {
  return <footer className="lumi-footer"><div className="lumi-footer-word">Lumicoria</div><div className="lumi-shell lumi-footer-grid"><div><BrandMark inverted /><p>From scattered context to completed work.</p></div><div><strong>Product</strong><Link to="/agents">AI workers</Link><a href="#workflow">How it works</a><Link to="/agent-builder">Studio</Link><Link to="/pricing">Pricing</Link></div><div><strong>Company</strong><Link to="/enterprise">Enterprise</Link><Link to="/contact">Contact</Link><Link to="/blog">Blog</Link><Link to="/docs">Documentation</Link></div><div><strong>Legal</strong><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><a href="#governance">Security</a></div></div><div className="lumi-shell lumi-footer-bottom"><span>© {new Date().getFullYear()} Lumicoria.ai</span><span>Built for work that needs to move.</span></div></footer>;
}

export default function OutcomeLanding() {
  return <div className="lumi-landing"><LandingNav /><main><Hero /><ProblemSection /><WorkflowDemo /><OutcomesSection /><TeamSection /><PersonalSection /><StudioSection /><IntegrationsSection /><GovernanceSection /><PricingSection /><FAQSection /><FinalCTA /></main><Footer /></div>;
}
