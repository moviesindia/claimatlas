# ClaimAtlas — Evidence Intelligence Workspace

![ClaimAtlas logo](frontend/public/brand-mark.svg)

**SHINCHAN Online Hackathon 2026 · Web Development / Artificial Intelligence**

ClaimAtlas is an evidence intelligence workspace for decisions that depend on information scattered across web pages and documents. It organises the material, ties extracted statements to their origin, highlights details that may not align, and turns unanswered questions into a practical verification plan.

ClaimAtlas is built around a simple rule: a finding should lead back to the material that produced it. ClaimAtlas does not certify truth or replace official guidance; it helps users examine the quality and coverage of the information they have reviewed.

The interface includes an explicit **Light / Dark appearance selector**, a responsive review workspace, a source-linked relationship map and clearly labelled demo scenarios. The analysis API and evidence model are preserved. See [`BRAND_IDENTITY.md`](BRAND_IDENTITY.md) for the name and logo, [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) for the visual system and [`HACKATHON_DEMO.md`](HACKATHON_DEMO.md) for the judge walkthrough.

---

## Features

| Area | What it does |
|---|---|
| **Two research domains** | *News review* and *Scholarship review*, each with its own expected-information template, extraction prompts, conflict scope rules, freshness logic, completeness weights and checklist wording. |
| **Source collection** | Automatic web search (Tavily or Brave, replaceable provider), user URLs, uploaded PDFs; partial results when a source fails. |
| **Content & metadata extraction** | Trafilatura + BeautifulSoup for HTML (section spans, meta/JSON-LD dates), PyMuPDF for PDFs (page spans), academic-cycle detection. Publication dates are never inferred; their origin is recorded. |
| **Claims & evidence** | Grok structured output (Pydantic-validated). Every quotation is re-located in the source text; quotes that cannot be found are marked **unsupported**. Offsets, page and section are attached. |
| **Conflict detection** | Rule-based comparison of numbers, money, dates and requirement lists after **scope checks** (subject, unit/definition, period/academic cycle, category). Free-text pairs are adjudicated by Grok. Scope differences are reported as *scope notes*, not conflicts. Labels are always “Possible conflict” or “Potential inconsistency”. |
| **Information gaps** | Every template field is classified *Found / Partially found / Not found in the sources reviewed / Conflicting / Unable to determine*, with why it matters, sources checked, suggested search and priority. Sentences such as “it remains unclear whether…” are recognised as uncertainty, not as answers. |
| **Freshness analysis & timeline** | Scholarship: academic cycle vs current cycle, passed deadlines, conflicting cycles. News: an article is “potentially outdated” only when newer reporting exists; old ≠ outdated. A date timeline uses only explicit publication dates; undated and unknown remain separate. |
| **⭐ Information Coverage Matrix & Gap Radar** | Expected fields × sources, with found/partial/conflict/missing/not-extracted cells; a coverage radar summarizes real template-field statuses and links to the underlying findings. |
| **⭐ Evidence Universe / Claim Graph** | Interactive perspective-projected 3D spatial canvas built from the actual sources → claims → gaps relationship graph; drag to rotate, scroll to zoom and select nodes to inspect evidence. A React Flow 2D view remains available as a fallback. |
| **⭐ Evidence Confidence Breakdown** | Five explicit components (authority, relevance, freshness, directness, corroboration) with weights, reasons, supporting sources and missing evidence. |
| **Research completeness** | A transparent deterministic formula with per-component explanations. It is not an accuracy score. |
| **Verification checklist** | Prioritised (Critical/High/Medium/Low) tasks derived from conflicts, gaps, freshness warnings and unsupported claims; tick off tasks during the session. |
| **Export** | PDF and JSON reports generated in memory and streamed to the browser. |
| **Live progress** | Server-Sent Events stream real stage updates from the LangGraph nodes. |
| **Appearance and accessibility** | Persistent Light / Dark theme selection, responsive layouts, visible focus states and reduced-motion support. |

---

## Architecture

The presentation layer is intentionally decoupled from the analysis engine. The redesign changes presentation components and the graph view while preserving the request/response contract, SSE progress events, research result schema and backend workflow.


```
React (Vite, TS, Tailwind, React Flow)  ──POST multipart──▶  FastAPI  ──▶  LangGraph workflow (in-memory)
          ▲   SSE: progress events + final result                              │
          └────────────────────────────────────────────────────────────────────┘
                                   │ HTTPX (SSRF-guarded)   │ xAI Grok API     │ Search API (Tavily/Brave)
```

### LangGraph workflow (`backend/app/agents/graph.py`)

```
research_planner → source_collector → content_extractor → metadata_extractor
    ├─(no usable sources)──────────────────────────────────────────→ report_generator → END
    └─(usable)→ claim_evidence_extractor
                 → [conflict_detector ∥ freshness_checker]
                 → [information_gap_detector ∥ evidence_evaluator]
                 → [coverage_matrix_generator ∥ claim_relationship_graph_generator]
                 → checklist_generator → completeness_calculator → report_generator → END
```

* `ResearchState` is a `TypedDict` (`agents/state.py`). Each analysis node writes only its own keys; `errors`, `progress` and `limitations` use additive reducers, so parallel branches never overwrite each other.
* The graph is compiled **without a checkpointer**. A fresh state is built for every request and discarded afterwards.
* Grok is used where language understanding helps: search planning, claim extraction, text-conflict adjudication and the narrative summary. Everything that produces a number or a label (conflicts on values, gaps, freshness, coverage, graph, scores, completeness, checklist) is **deterministic and unit-tested**.

### Technology

* **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide icons, React Flow (`@xyflow/react`), a dependency-free Canvas 2D renderer using real 3D coordinates/perspective for the spatial graph, React Context.
* **Backend:** Python, FastAPI, Pydantic v2, HTTPX, LangGraph, Trafilatura, BeautifulSoup, PyMuPDF, ReportLab.
* **LLM:** **xAI Grok** via its OpenAI-compatible Chat Completions API with JSON-schema structured output (`services/llm/grok_client.py`).
* **Deployment:** Docker images for backend (uvicorn) and frontend (nginx), wired with `docker-compose.yml`.

---

## Folder structure

```
ClaimAtlas/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile  requirements.txt  requirements-dev.txt  .env.example  pytest.ini
│   ├── app/
│   │   ├── main.py                    FastAPI app (CORS, router)
│   │   ├── api/routes.py              /api/health, /research, /research/stream, /export/*
│   │   ├── core/config.py             env-based settings
│   │   ├── schemas/research.py        all Pydantic request/response models
│   │   ├── agents/
│   │   │   ├── graph.py  state.py  templates.py (domain expected-field templates)
│   │   │   ├── nodes/                 collection, claims, analysis, report nodes
│   │   │   └── prompts/               Grok prompt builders + structured-output schemas
│   │   ├── services/
│   │   │   ├── url_security.py  fetcher.py  html_extractor.py  pdf_extractor.py  metadata.py
│   │   │   ├── source_collector.py  research_service.py  export_service.py
│   │   │   ├── search/providers.py    Tavily / Brave / disabled
│   │   │   ├── llm/grok_client.py
│   │   │   └── analysis/              evidence, values, heuristic_extractor, conflicts, gaps,
│   │   │                              freshness, scoring, relationships, checklist, report
│   │   └── fixtures/demo.py           clearly labelled DEMO fixtures
│   └── tests/                         62 tests (mocked network, mocked Grok)
└── frontend/
    ├── Dockerfile  nginx.conf  package.json  vite.config.ts
    └── src/
        ├── context/ResearchContext.tsx  in-memory session state
        ├── services/api.ts               REST + SSE client, exports
        ├── pages/                        LandingPage, DashboardPage
        ├── features/                     research, overview, sources, claims, conflicts, gaps,
        │                                 freshness, coverage, graph, evidence, checklist, export
        ├── components/ui.tsx  types/research.ts  hooks/useHealth.ts
        └── test/                         Vitest + Testing Library
```

---

## Configuration

Copy `backend/.env.example` to `backend/.env` and fill in what you have:

| Variable | Purpose | Default |
|---|---|---|
| `GROK_API_KEY` | xAI API key. **Empty → heuristic mode** (clearly labelled). | — |
| `GROK_MODEL` | Grok model id, e.g. `grok-4` | `grok-4` |
| `GROK_BASE_URL` | xAI OpenAI-compatible endpoint | `https://api.x.ai/v1` |
| `LLM_MODE` | `auto` (Grok if key present) or `heuristic` (force offline) | `auto` |
| `SEARCH_PROVIDER` | `tavily`, `brave` or `none` | `tavily` |
| `SEARCH_API_KEY` | API key for the search provider | — |
| `FRONTEND_ORIGIN` | Allowed CORS origins (comma-separated) | `http://localhost:5173` |
| `MAX_SOURCE_COUNT` | Upper bound on web sources per run | `10` |
| `MAX_PDF_SIZE_MB` | Per-PDF upload limit | `15` |
| `REQUEST_TIMEOUT_SECONDS` | Per-request fetch timeout | `15` |

API keys are read only by the backend and never sent to the browser (`/api/health` reports only whether they are configured).

### Grok configuration
Create a key at console.x.ai, then set `GROK_API_KEY` and optionally `GROK_MODEL`. The client sends a JSON schema
generated from the Pydantic model (`response_format: json_schema`) and falls back to `json_object` mode if a model rejects
it. Every reply is validated with Pydantic and retried on invalid output, HTTP 429 (exponential backoff) and 5xx errors.
If Grok fails for a source, that source falls back to heuristic extraction and the limitation is reported in the results.

### Search provider configuration
Set `SEARCH_PROVIDER=tavily` (or `brave`) and `SEARCH_API_KEY`. To add a provider, subclass `SearchProvider`
in `services/search/providers.py` and register it in `get_search_provider()`; the workflow does not change.

---

## Running

### With Docker (recommended)

```bash
cp backend/.env.example backend/.env      # add GROK_API_KEY / SEARCH_API_KEY
docker compose up --build
# open http://localhost:8080
```

nginx serves the built frontend and proxies `/api` to the backend, with response buffering disabled so SSE progress streams live.

### Local development

Backend (Python 3.12+; tested on 3.12 in Docker and 3.14 locally):

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate            # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000 --workers 1
```

Frontend (Node 20+):

```bash
cd frontend
npm ci
npm run dev                        # http://localhost:5173 (proxies /api → localhost:8000)
```

### Tests

```bash
cd backend  && python -m pytest -q     # 62 tests
cd frontend && npm test                # 13 tests
cd frontend && npm run build           # type-check + production build
```

Backend tests use mocked HTTP transports and a mocked Grok API; they never touch the network. They cover request
validation, URL/SSRF security, redirect revalidation, size limits, HTML/PDF extraction, metadata, quote verification,
heuristic and LLM claim extraction, fabricated-quote detection, conflict detection and scope notes, News and Scholarship
gap detection, freshness, the coverage matrix, the graph, evidence scoring, completeness, the checklist, the SSE stream,
PDF/JSON export and the API contract. Frontend tests cover SSE parsing, real-progress rendering, loading, error and
success states, dashboard sections, session-only checklist state and the empty state after a refresh.

---

## Demo scenarios

The landing page has two **clearly labelled demo** buttons. They run the real pipeline on fictional fixture sources
(`backend/app/fixtures/demo.py`, reserved `.example` domains, titles prefixed `[DEMO]`, `is_demo=true`, a DEMO banner
on every view and in exports). Fixture dates are generated relative to today, so the scenario stays reproducible.

* **Demo A: Scholarship.** An official notice (current cycle), a secondary news article, and a **PDF notice from the
  previous cycle**. It shows a possible conflict on the income limit (₹2.5 lakh vs ₹3 lakh), a document-list inconsistency
  (domicile vs caste certificate), previous-cycle differences reported as scope notes (55% vs 60% marks is **not** flagged),
  an outdated-cycle warning, a passed deadline, renewal requirements that a source says are unclear, the matrix, graph,
  evidence breakdown and checklist.
* **Demo B: News.** Three publishers on a bridge collapse. It shows conflicting death tolls (8 / 12 / 15) with
  “may reflect an update” caveats, a corroborated event date, a **missing official response** (critical gap), an earlier
  report flagged as potentially outdated because newer coverage exists, and source comparison.

For live research, enter a topic, add URLs and/or PDFs (and enable search if configured), then choose **Run source review**.

---

## Scoring rules (deterministic)

**Claim evidence score** = Σ weight × component (0–1). It is not a probability of truth.

| Component | Weight | Rule |
|---|---|---|
| Authority | 0.25 | official/primary 0.9 · research document 0.75 · secondary reporting 0.65 · user-provided 0.5 · other web 0.4 (domain-based classification, reason shown) |
| Relevance | 0.15 | 0.6 + 0.1 per keyword shared with topic/question (max 1.0) |
| Freshness | 0.20 | current 1.0 · undated/unknown 0.5 · conflicting dates 0.4 · potentially outdated 0.3 |
| Directness | 0.25 | exact quote 1.0 · normalised match 0.85 · quote not found 0.2 · AI-inferred ≤ 0.3 |
| Corroboration | 0.15 | 0.3 + 0.35 per independent publisher reporting an agreeing value (max 1.0) |

Evidence status: *conflicting* (in a possible conflict) → *AI-inferred* → *unsupported* (quote not found) →
*corroborated* (independent agreement) → *directly supported* (quoted, authority ≥ 0.65) → *partially supported*.

**Research completeness** = 100 × (0.40·field coverage + 0.20·evidence availability + 0.15·source diversity +
0.10·conflict resolution + 0.15·critical fields). Field coverage weights each template field and credits found = 1 and
partial/conflicting = 0.5.

---

## Temporary storage architecture

* **No database, cache, vector store, embeddings, RAG or checkpointer.** There is no SQLAlchemy, Redis or SQLite anywhere.
* Every request builds a new in-memory `ResearchState`. Uploaded PDF bytes are read into memory, parsed with PyMuPDF from
  a byte stream (never written to disk), and released when the run ends. The server keeps no completed results and has
  no job-status endpoint.
* The browser keeps research results only in React state (`ResearchContext`). It does not persist reports or checklist
  progress to localStorage, sessionStorage or IndexedDB, so refreshing or closing the tab clears the review. The only
  persisted browser preference is the selected Light / Dark appearance. Exports send the report back to the backend,
  which renders the file in memory and streams it as a download.

## Security considerations

* **SSRF protection:** http/https only; no embedded credentials; restricted ports; blocks localhost, `.internal`/`.local`,
  numeric host encodings, private, loopback, link-local, CGNAT, multicast and reserved ranges, IPv4-mapped IPv6, and
  cloud-metadata addresses. Hostnames are DNS-resolved and **every** resolved address must be public.
* Redirects are followed manually and **each hop is revalidated**. Timeouts, a redirect cap, streamed download size
  limits and content-type checks are enforced.
* PDF uploads: extension, MIME type and `%PDF` magic-byte validation, a size limit, a file-count limit and a page cap;
  encrypted PDFs are rejected.
* Keys stay server-side. CORS is restricted to configured origins. The backend container runs as a non-root user.
* Single-source failures are isolated, and every failure is reported to the user with its real message.

## Known limitations

* **Single process by design.** State lives in one process's memory: run uvicorn with **one worker**. Multiple workers or
  replicas would not share in-flight state (there is nothing to share once a request completes).
* DNS rebinding between validation and connection is mitigated (validation on each hop) but not fully eliminated, because
  connections are not pinned to the validated IP.
* Heuristic mode (no Grok key) uses conservative sentence rules: it finds fewer claims, cannot adjudicate free-text
  conflicts, and labels every claim `heuristic`.
* Some sites block automated fetching or render content with JavaScript only; these appear as *blocked* or *partial* sources.
* Scanned (image-only) PDFs have no text layer; OCR is not included.
* Authority is classified from the domain (government/academic/news patterns) and is a coarse signal, not a credibility rating.
* HTML publication dates come from page metadata. On wikis this may be the page-creation date, and the date origin is shown so users can judge it.


## Interface system and relationship map

- **Visual language:** a clean research-product interface with strong hierarchy, generous whitespace, neutral surfaces, restrained blue accents and explicit semantic status labels.
- **Appearance:** Light and Dark themes are available from the top bar; the preference is stored locally when browser storage is available.
- **Typography:** Manrope for display, DM Sans for interface content, IBM Plex Mono for identifiers and metadata (system fallbacks remain available if Google Fonts cannot load).
- **Evidence Universe:** a self-contained canvas renderer projects deterministic 3D node coordinates with perspective, rotation and depth. It reads the API's `claim_relationships` data; it does not create synthetic evidence. Drag to rotate, scroll or use +/- to zoom, select a node to open the Evidence Inspector, and use the 2D React Flow mode when preferred.
- **Gap Radar:** counts are computed directly from `coverage_matrix.rows`; the ring is not a model-generated completeness score.
- **Information Timeline:** only parseable `publication_date` values are plotted. Retrieval timestamps are not substituted for missing publication dates.
- **Motion/accessibility:** routine interface movement is restrained, the UI respects `prefers-reduced-motion`, smaller screens use a compact navigation layout, and a conventional 2D graph is retained.

The spatial graph is a perspective-projected Canvas 2D renderer rather than a WebGL/Three.js scene. This avoids a large runtime dependency and keeps the graph usable without a separate 3D engine. It still maintains spatial coordinates, depth, perspective, rotation, zoom and node selection.
