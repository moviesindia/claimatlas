# ClaimAtlas — Judge Walkthrough

## Recommended walkthrough (4–5 minutes)

### Before the session

1. Start the backend and frontend, or use Docker Compose.
2. Confirm that the interface can reach `GET /api/health`.
3. For a reproducible walkthrough, select the **Scholarship application review** example. It runs the real analysis/report workflow against fictional fixture material. Keep the fictional label visible and do not present those sources as real.
4. For a live-source review, configure an xAI key and a Tavily or Brave search key on the backend, then use links that have been checked in advance.

### Walkthrough

1. **Set the context.** A search page can return many useful documents, but it does not show whether the important fields are covered or whether sources refer to different periods. ClaimAtlas organises the evidence and makes follow-up work explicit.
2. **Open the sample review.** Point out that the scenario and fixture material are fictional. This keeps the demonstration reproducible and avoids implying a real scholarship policy.
3. **Review the summary.** Show the source, statement, possible-difference and missing-information counts. Explain that the completeness score is a transparent review indicator, not a probability of correctness.
4. **Inspect a source.** Show its publication-date origin, extraction status and captured text. Open the source link where available.
5. **Inspect an extracted statement.** Show the source quotation and available page or section reference. Explain how unmatched quotations are treated.
6. **Compare a possible difference.** Open the two income-limit statements. Discuss the scope checks and why academic cycle or category can explain an apparent mismatch.
7. **Review missing fields and dates.** Show what the reviewed material did not establish, and how undated sources are kept distinct from dated material.
8. **Open the relationship map.** Rotate the spatial view, select a source or statement, inspect its details and switch to the 2D representation.
9. **Finish with the follow-up plan.** Show priority levels and export the record as PDF or JSON.

## Product explanation

> ClaimAtlas is an evidence intelligence workspace. It gathers public pages and supplied documents, extracts statements with their original passages, compares related details, flags fields that were not located and shows where dates may need checking. The user can inspect the evidence behind each finding and leave with a prioritised follow-up plan. It does not claim to certify truth or replace official confirmation.

## Technical points

- FastAPI and LangGraph power the analysis workflow.
- The frontend uses typed API responses and receives stage updates through Server-Sent Events.
- Findings retain source IDs, quotations and page/section references where available.
- The relationship map uses actual API nodes and edges, with a React Flow view as an alternative.
- Live model analysis, rules-based fallback and fictional sample mode are labelled separately.
- Supported templates are News and Scholarship; the current system is not presented as a universal research engine.

## Limitations to disclose

- Review state and checklist ticks are held in browser memory. Export before refreshing or closing the page.
- The backend workflow is in memory and intended for a single worker.
- Scanned or image-only PDFs are not OCR processed.
- Some websites restrict automated extraction or depend on client-side scripts.
- An unlocated field may still exist outside the sources reviewed.
- Possible conflicts and freshness flags are review signals, not factual verdicts.

## Local setup

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env            # configure provider keys if available
uvicorn app.main:app --reload --port 8000 --workers 1
```

Frontend (second terminal):

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` to `http://localhost:8000`.

Docker option from the project root:

```bash
cp backend/.env.example backend/.env
# edit backend/.env, then:
docker compose up --build
```

Open `http://localhost:8080`.
