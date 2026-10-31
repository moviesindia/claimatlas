import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Clock3,
  Check, CircleHelp, Search, FileText, GitCompare, Layers,
  Link2, ListChecks, ShieldCheck, Sparkles, Upload, Network,
} from "lucide-react";
import { ResearchForm } from "../features/research/ResearchForm";
import type { HealthInfo } from "../types/research";

const STEPS = [
  { number: "01", icon: Link2, title: "Assemble the record", text: "Bring together useful web pages, direct links and PDF material in one review." },
  { number: "02", icon: Search, title: "Read for evidence", text: "Extract statements and preserve the passages that support them." },
  { number: "03", icon: GitCompare, title: "Test what lines up", text: "Compare related statements, check dates and identify unanswered fields." },
  { number: "04", icon: ListChecks, title: "Plan the next check", text: "Leave with a practical list of points to confirm, not just another summary." },
];

const CAPABILITIES = [
  { icon: FileText, title: "Traceable statements", text: "Move from a finding to its source, quotation and available page or section reference." },
  { icon: GitCompare, title: "Side-by-side differences", text: "See where sources appear to disagree, with enough context to investigate the difference." },
  { icon: CircleHelp, title: "Unanswered fields", text: "Understand which expected details did not appear in the material reviewed." },
  { icon: Clock3, title: "Date awareness", text: "Surface older, undated or conflicting date information before relying on it." },
  { icon: Network, title: "Relationship view", text: "Explore how sources connect to extracted statements and review findings." },
  { icon: ShieldCheck, title: "Verification plan", text: "Prioritise the follow-up checks that could change a decision." },
];

function EvidencePreview() {
  return (
    <div className="tl-preview" aria-label="Illustrative preview of the ClaimAtlas evidence review workspace">
      <div className="tl-preview__topbar">
        <div className="tl-preview__window-dots"><i /><i /><i /></div>
        <span>REVIEW PREVIEW</span>
        <span className="tl-preview__tag">Illustrative data</span>
      </div>
      <div className="tl-preview__body">
        <div className="tl-preview__heading">
          <div><span className="tl-overline">SCHOLARSHIP REVIEW</span><h3>Before you apply</h3><p>Example question: what still needs confirmation?</p></div>
          <span className="tl-preview__status"><span /> Example</span>
        </div>
        <div className="tl-preview__metrics">
          <div><span>Sources</span><strong>04</strong><small>items reviewed</small></div>
          <div><span>Statements</span><strong>18</strong><small>extracted items</small></div>
          <div><span>Review flags</span><strong>03</strong><small>need attention</small></div>
        </div>
        <div className="tl-preview__content">
          <div className="tl-preview__map">
            <div className="tl-preview__map-head"><span>Evidence relationships</span><span>Sample view</span></div>
            <svg viewBox="0 0 480 205" role="img" aria-label="Diagram showing source documents connected to extracted statements and review questions">
              <defs>
                <linearGradient id="edgeBlue" x1="0" x2="1"><stop offset="0" stopColor="#82a6ee" stopOpacity=".55"/><stop offset="1" stopColor="#82a6ee" stopOpacity=".15"/></linearGradient>
              </defs>
              <path d="M112 52 C160 52 155 80 203 80 M112 152 C160 152 155 119 203 119 M284 80 C330 80 318 49 367 49 M284 119 C330 119 322 153 367 153" fill="none" stroke="url(#edgeBlue)" strokeWidth="2" />
              <path d="M112 52 C157 52 161 155 203 155" fill="none" stroke="#d7a34b" strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="4 5" />
              <rect x="12" y="27" width="100" height="50" rx="9" fill="var(--preview-node)" stroke="#82a6ee" strokeOpacity=".5" />
              <rect x="12" y="127" width="100" height="50" rx="9" fill="var(--preview-node)" stroke="#82a6ee" strokeOpacity=".5" />
              <rect x="203" y="55" width="81" height="50" rx="9" fill="var(--preview-node)" stroke="#8f85d7" strokeOpacity=".65" />
              <rect x="203" y="130" width="81" height="50" rx="9" fill="var(--preview-node)" stroke="#d7a34b" strokeOpacity=".75" />
              <rect x="367" y="24" width="101" height="50" rx="9" fill="var(--preview-node)" stroke="#78b89e" strokeOpacity=".65" />
              <rect x="367" y="128" width="101" height="50" rx="9" fill="var(--preview-node)" stroke="#d7a34b" strokeOpacity=".65" />
              <g fill="var(--preview-text)" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="600" textAnchor="middle">
                <text x="62" y="47">Official</text><text x="62" y="61">notice</text>
                <text x="62" y="147">Reference</text><text x="62" y="161">page</text>
                <text x="243" y="76">Claim</text><text x="243" y="90">record</text>
                <text x="243" y="151">Open</text><text x="243" y="165">question</text>
                <text x="417" y="45">Evidence</text><text x="417" y="59">linked</text>
                <text x="417" y="149">Verify</text><text x="417" y="163">next</text>
              </g>
              <g fill="#82a6ee"><circle cx="112" cy="52" r="3"/><circle cx="112" cy="152" r="3"/></g>
              <g fill="#8f85d7"><circle cx="284" cy="80" r="3"/></g>
              <g fill="#d7a34b"><circle cx="284" cy="155" r="3"/></g>
            </svg>
            <div className="tl-preview__legend"><span><i className="is-source"/> Source</span><span><i className="is-claim"/> Statement</span><span><i className="is-question"/> Follow-up</span></div>
          </div>
          <div className="tl-preview__findings">
            <div className="tl-preview__findings-title"><span>Items to review</span><span>EXAMPLE</span></div>
            <div className="tl-preview__finding"><span className="tl-preview__finding-icon is-amber"><CircleHelp size={14}/></span><div><strong>Renewal policy</strong><small>Not located in reviewed sources</small></div><span className="tl-preview__pill is-amber">Open</span></div>
            <div className="tl-preview__finding"><span className="tl-preview__finding-icon is-blue"><GitCompare size={14}/></span><div><strong>Income threshold</strong><small>Two values appear in the material</small></div><span className="tl-preview__pill is-blue">Compare</span></div>
            <div className="tl-preview__finding"><span className="tl-preview__finding-icon is-green"><Clock3 size={14}/></span><div><strong>Application cycle</strong><small>Check the current official notice</small></div><span className="tl-preview__pill is-green">Check</span></div>
          </div>
        </div>
      </div>
      <div className="tl-preview__caption"><span><Sparkles size={13}/> A sample of the review experience</span><span>No live findings shown</span></div>
    </div>
  );
}

export function LandingPage({ health, healthError }: { health: HealthInfo | null; healthError: string | null }) {
  const serviceText = health
    ? `${health.llm.configured ? `AI: ${health.llm.model ?? "configured"}` : "Analysis: rules-based fallback"} · ${health.search.configured ? `Search: ${health.search.provider}` : "Search provider not configured"}`
    : healthError ? "The analysis service is not currently reachable" : "Checking analysis service…";

  return (
    <div className="tl-landing">
      <section className="tl-hero">
        <div className="tl-hero__copy">
          <div className="tl-kicker"><span className="tl-kicker__dot"/> EVIDENCE MAPPING FOR BETTER-INFORMED DECISIONS</div>
          <h1>Map what is known — <em>see what still needs proof.</em></h1>
          <p className="tl-hero__lead">Bring web pages and documents into one evidence map. Follow each statement to its source, examine differences across materials, and identify the questions the current record cannot yet answer.</p>
          <div className="tl-hero__actions">
            <a className="tl-button tl-button--primary" href="#workspace">Create an evidence map <ArrowRight size={16}/></a>
            <a className="tl-button tl-button--quiet" href="#method">How the review works <ArrowDown size={16}/></a>
          </div>
          <div className="tl-hero__assurances">
            <span><Check size={14}/> Source-linked findings</span>
            <span><Check size={14}/> Uncertainty kept visible</span>
            <span><Check size={14}/> Human verification remains central</span>
          </div>
        </div>
        <div className="tl-hero__visual"><EvidencePreview /></div>
        <div className="tl-hero__footnote"><span>01 / RESEARCH REVIEW</span><span>Designed for source-led decisions</span></div>
      </section>

      <section id="method" className="tl-section tl-process">
        <div className="tl-section__intro">
          <div><span className="tl-overline">A structured review</span><h2>From scattered material to a structured evidence record.</h2></div>
          <p>ClaimAtlas keeps the relationship between source documents, extracted statements and follow-up checks visible at every step.</p>
        </div>
        <div className="tl-steps">
          {STEPS.map(({ number, icon: Icon, title, text }) => (
            <article className="tl-step" key={number}>
              <div className="tl-step__top"><span>{number}</span><Icon size={19}/></div>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="capabilities" className="tl-section tl-capabilities">
        <div className="tl-section__intro">
          <div><span className="tl-overline">What the workspace checks</span><h2>Useful signals, with the trail left attached.</h2></div>
          <p>Each view answers a different review question. Move from the headline finding into its source material whenever more context is needed.</p>
        </div>
        <div className="tl-capability-grid">
          {CAPABILITIES.map(({ icon: Icon, title, text }, index) => (
            <article className="tl-capability" key={title}>
              <div className="tl-capability__icon"><Icon size={19}/></div>
              <span className="tl-capability__index">0{index + 1}</span>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="tl-principles">
        <div className="tl-principles__main">
          <span className="tl-overline">A note on interpretation</span>
          <h2>Clarity is not the same as certainty.</h2>
          <p>ClaimAtlas organises what appears across the selected sources. It does not certify that a claim is true, guarantee that a search is exhaustive, or replace an official decision-maker. Its value is in showing the evidence trail and the questions that remain.</p>
          <a href="#workspace" className="tl-inline-link">Use the research desk <ArrowUpRight size={15}/></a>
        </div>
        <div className="tl-principles__checks">
          <div><span className="tl-principles__check"><Check size={15}/></span><div><strong>What is directly supported?</strong><small>Open the exact passage and source reference.</small></div></div>
          <div><span className="tl-principles__check"><Check size={15}/></span><div><strong>Where do sources differ?</strong><small>Review each version before drawing a conclusion.</small></div></div>
          <div><span className="tl-principles__check"><Check size={15}/></span><div><strong>What remains unresolved?</strong><small>Turn unanswered fields into specific checks.</small></div></div>
        </div>
      </section>

      <section id="workspace" className="tl-workspace-entry">
        <div className="tl-workspace-entry__heading">
          <div><span className="tl-overline">Open a new review</span><h2>Start with the question that matters.</h2><p>Choose a review type, describe what you need to establish, then provide the source material or use configured search.</p></div>
          <div className="tl-workspace-entry__meta"><span><BookOpen size={15}/> News and scholarship templates</span><span><Upload size={15}/> URL and PDF input</span></div>
        </div>
        <div className="tl-workspace-entry__grid">
          <div className="tl-form-panel"><ResearchForm health={health}/></div>
          <aside className="tl-side-notes">
            <div className="tl-side-note">
              <span className="tl-side-note__number">01</span><h3>Choose a useful question</h3><p>Ask about the detail that could affect a decision: eligibility, dates, required documents, reported figures or the official process.</p>
            </div>
            <div className="tl-side-note">
              <span className="tl-side-note__number">02</span><h3>Bring the material together</h3><p>Provide known links or PDFs. Automatic search is available when a search provider has been configured by the operator.</p>
            </div>
            <div className="tl-side-note tl-side-note--quiet">
              <span className="tl-side-note__number"><ShieldCheck size={17}/></span><h3>Keep the limits in view</h3><p>Results describe the sources that were successfully reviewed. Missing from this review does not mean absent from the world.</p>
            </div>
            <div className="tl-service-note"><span className="tl-service-note__icon"><Layers size={16}/></span><div><strong>Current service configuration</strong><p>{serviceText}</p></div></div>
          </aside>
        </div>
      </section>

      <div className="tl-bottom-line"><span>CLAIMATLAS / EVIDENCE INTELLIGENCE</span><span>Gather the material. Trace each finding. Define the next verification step.</span></div>
    </div>
  );
}
