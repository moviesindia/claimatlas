import { ArrowRight, FileText, GitCompare, Globe, Plus, Search, Sparkles, Trash2, Upload } from "lucide-react";
import { useState, type FormEvent } from "react";
import { cx } from "../../components/ui";
import { useResearch } from "../../context/ResearchContext";
import type { Domain, HealthInfo, ResearchInput } from "../../types/research";

const DOMAINS: { id: Domain; label: string; title: string; blurb: string; question: string; example: string }[] = [
  {
    id: "scholarship", label: "Scholarship review", title: "Check an application", blurb: "Compare eligibility, deadlines, documents and renewal conditions.",
    question: "Which requirements, dates and application steps should I confirm before applying?",
    example: "A state merit scholarship for undergraduate students",
  },
  {
    id: "news", label: "News review", title: "Examine a developing story", blurb: "Compare reported figures, timelines, official statements and later updates.",
    question: "Which details are consistently reported, which differ, and what context is still missing?",
    example: "A recent infrastructure incident and its official response",
  },
];

const URL_RE = /^https?:\/\/[^\s]+$/i;

export function ResearchForm({ health }: { health: HealthInfo | null }) {
  const { start } = useResearch();
  const [domain, setDomain] = useState<Domain>("scholarship");
  const [topic, setTopic] = useState("");
  const [question, setQuestion] = useState(DOMAINS[0].question);
  const [urlDraft, setUrlDraft] = useState("");
  const [urls, setUrls] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [autoSearch, setAutoSearch] = useState(true);
  const [maxSources, setMaxSources] = useState(6);
  const [formError, setFormError] = useState<string | null>(null);
  const selected = DOMAINS.find((item) => item.id === domain)!;
  const maxPdfMb = health?.limits.max_pdf_size_mb ?? 15;
  const searchAvailable = health?.search.configured ?? false;
  const maxFileCount = health?.limits.max_pdf_files ?? 5;

  function chooseDomain(next: Domain) {
    const previous = DOMAINS.find((item) => item.id === domain)!;
    setDomain(next);
    if (!question || question === previous.question) setQuestion(DOMAINS.find((item) => item.id === next)!.question);
  }

  function addUrls(raw: string) {
    const parts = raw.split(/[\s,]+/).map((value) => value.trim()).filter(Boolean);
    const invalid = parts.filter((value) => !URL_RE.test(value));
    if (invalid.length) { setFormError(`Check these links; they do not look like valid http(s) URLs: ${invalid.join(", ")}`); return; }
    setFormError(null);
    setUrls((current) => Array.from(new Set([...current, ...parts])).slice(0, 15));
    setUrlDraft("");
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const additions: File[] = [];
    for (const file of Array.from(list)) {
      if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) {
        setFormError(`${file.name} is not a PDF document.`); return;
      }
      if (file.size > maxPdfMb * 1024 * 1024) {
        setFormError(`${file.name} is larger than the ${maxPdfMb} MB limit.`); return;
      }
      additions.push(file);
    }
    setFormError(null);
    setFiles((current) => [...current, ...additions].slice(0, maxFileCount));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const pending = urlDraft.trim() ? urlDraft.split(/[\s,]+/).filter(Boolean) : [];
    if (pending.some((value) => !URL_RE.test(value))) { setFormError("Review the link field before continuing."); return; }
    const allUrls = Array.from(new Set([...urls, ...pending]));
    if (topic.trim().length < 3) { setFormError("Enter a topic of at least three characters."); return; }
    const useSearch = autoSearch && searchAvailable;
    if (!allUrls.length && !files.length && !useSearch) {
      setFormError("Add at least one URL or PDF, or configure a search provider and enable automatic search."); return;
    }
    setFormError(null);
    const input: ResearchInput = {
      topic: topic.trim(), research_question: question.trim(), domain, user_urls: allUrls,
      automatic_search: useSearch, max_sources: maxSources,
    };
    void start(input, files);
  }

  function runDemo(nextDomain: Domain) {
    const template = DOMAINS.find((item) => item.id === nextDomain)!;
    const input: ResearchInput = nextDomain === "scholarship"
      ? { topic: "Aarohan State Merit Scholarship (fictional example)", research_question: template.question, domain: nextDomain, user_urls: [], automatic_search: false, max_sources: 3, demo_scenario: nextDomain }
      : { topic: "Kalinagar bridge incident (fictional example)", research_question: template.question, domain: nextDomain, user_urls: [], automatic_search: false, max_sources: 3, demo_scenario: nextDomain };
    void start(input, []);
  }

  return (
    <form onSubmit={submit} className="tl-research-form" aria-label="Start a source review">
      <div className="tl-form-section">
        <div className="tl-form-section__heading"><span className="tl-form-step">01</span><div><h3>Choose a review template</h3><p>Each template checks a different set of expected details.</p></div></div>
        <div className="tl-domain-options">
          {DOMAINS.map(({ id, label, title, blurb }) => {
            const active = domain === id;
            return (
              <button key={id} type="button" onClick={() => chooseDomain(id)} aria-pressed={active} className={cx("tl-domain-option", active && "is-selected")}>
                <span className="tl-domain-option__top"><span className="tl-domain-option__radio">{active && <span/>}</span><span>{label}</span><span className="tl-domain-option__arrow"><ArrowRight size={15}/></span></span>
                <strong>{title}</strong><small>{blurb}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div className="tl-form-section">
        <div className="tl-form-section__heading"><span className="tl-form-step">02</span><div><h3>Describe what you need to establish</h3><p>Be specific about the decision, detail or claim you want to examine.</p></div></div>
        <label className="tl-field">
          <span className="tl-field__label">Research topic <b>Required</b></span>
          <input className="tl-input" value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={300} placeholder={selected.example} />
          <small className="tl-field__hint">Use a subject that can be matched to source material.</small>
        </label>
        <label className="tl-field">
          <span className="tl-field__label">Review question <b>Required</b></span>
          <textarea className="tl-textarea" value={question} onChange={(event) => setQuestion(event.target.value)} rows={3} maxLength={600} placeholder="What do you need to know or confirm?" />
          <small className="tl-field__hint">A focused question helps the analysis organise relevant evidence.</small>
        </label>
      </div>

      <div className="tl-form-section">
        <div className="tl-form-section__heading"><span className="tl-form-step">03</span><div><h3>Add source material</h3><p>Provide known references or use web search when it is available.</p></div></div>
        <div className="tl-source-methods">
          <div className="tl-source-block">
            <div className="tl-source-block__title"><Globe size={16}/><span>Web addresses</span><span className="tl-source-block__optional">OPTIONAL</span></div>
            <div className="tl-url-entry">
              <input className="tl-input" value={urlDraft} onChange={(event) => setUrlDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); if (urlDraft.trim()) addUrls(urlDraft); } }} placeholder="Paste a full https:// address" aria-label="Source URL" />
              <button type="button" className="tl-icon-button" onClick={() => urlDraft.trim() && addUrls(urlDraft)} aria-label="Add source address"><Plus size={17}/></button>
            </div>
            {urls.length > 0 && <ul className="tl-added-list">{urls.map((url) => <li key={url}><span>{url}</span><button type="button" onClick={() => setUrls((items) => items.filter((item) => item !== url))} aria-label={`Remove ${url}`}><Trash2 size={14}/></button></li>)}</ul>}
          </div>
          <div className="tl-source-block">
            <div className="tl-source-block__title"><FileText size={16}/><span>PDF documents</span><span className="tl-source-block__optional">OPTIONAL</span></div>
            <label className="tl-upload-zone">
              <span className="tl-upload-zone__icon"><Upload size={20}/></span>
              <span><strong>Choose PDF files</strong><small>Notices, reports or supporting documents · up to {maxPdfMb} MB each</small></span>
              <input type="file" accept="application/pdf,.pdf" multiple aria-label="Upload PDF documents" onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
            </label>
            {files.length > 0 && <ul className="tl-added-list">{files.map((file, index) => <li key={`${file.name}-${index}`}><span><FileText size={14}/> {file.name} <small>({(file.size / 1024).toFixed(0)} KB)</small></span><button type="button" onClick={() => setFiles((items) => items.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}><Trash2 size={14}/></button></li>)}</ul>}
          </div>
        </div>
        <label className={`tl-search-toggle ${!searchAvailable ? "is-disabled" : ""}`}>
          <input type="checkbox" checked={autoSearch && searchAvailable} disabled={!searchAvailable} onChange={(event) => setAutoSearch(event.target.checked)} />
          <span className="tl-search-toggle__box"><Search size={15}/></span>
          <span className="tl-search-toggle__copy"><strong>Include automatic web discovery</strong><small>{searchAvailable ? `Search is configured${health?.search.provider ? ` via ${health.search.provider}` : ""}. Retrieved pages may supplement your supplied material.` : "No search provider is configured. You can still review URLs and PDFs you provide."}</small></span>
          <span className={`tl-search-toggle__state ${autoSearch && searchAvailable ? "is-on" : ""}`}>{autoSearch && searchAvailable ? "On" : "Off"}</span>
        </label>
        <div className="tl-source-limit"><div><strong>Source collection limit</strong><small>Maximum number of sources to consider in this review.</small></div><div className="tl-source-limit__control"><input type="range" min={1} max={health?.limits.max_sources ?? 10} value={maxSources} onChange={(event) => setMaxSources(Number(event.target.value))} aria-label="Maximum source count"/><output>{maxSources}</output></div></div>
      </div>

      {formError && <p role="alert" className="tl-form-error">{formError}</p>}

      <div className="tl-submit-row">
        <div><strong>Ready to review?</strong><small>Your results will reflect successfully processed sources only.</small></div>
        <button type="submit" className="tl-button tl-button--primary tl-submit-button">Run source review <ArrowRight size={16}/></button>
      </div>

      <div className="tl-demo-area">
        <div className="tl-demo-area__heading"><span><Sparkles size={15}/> Try a guided example</span><small>Fictional sample data · no external sources required</small></div>
        <div className="tl-demo-cards">
          <button type="button" onClick={() => runDemo("scholarship")} className="tl-demo-card"><span className="tl-demo-card__icon"><BookOpenIcon/></span><span><strong>Scholarship application review</strong><small>Compare an example eligibility figure and find a missing renewal detail.</small></span><ArrowRight size={15}/></button>
          <button type="button" onClick={() => runDemo("news")} className="tl-demo-card"><span className="tl-demo-card__icon"><NewsIcon/></span><span><strong>Developing story review</strong><small>Compare changing reported figures and distinguish update stages.</small></span><ArrowRight size={15}/></button>
        </div>
      </div>
    </form>
  );
}

function BookOpenIcon() { return <FileText size={17}/>; }
function NewsIcon() { return <GitCompare size={17}/>; }
