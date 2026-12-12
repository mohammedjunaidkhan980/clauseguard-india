# ClauseGuard India

ClauseGuard India reviews Indian contracts, policies and commercial notices from pasted text, a text-based PDF, or both. FastAPI extracts PDF text and sends the document and optional question to the hosted Adaption Responses API. The backend uses no local model weights.

## Project layout

```text
backend/
  .env.example
  main.py
  requirements.txt
frontend/
  index.html
  package.json
  src/
    App.jsx
    main.jsx
    skeuo.css
```

## Set up on Windows

Use PowerShell from the project root. Python 3.12 and Node.js 22 are suitable for this setup.

```powershell
New-Item -ItemType Directory -Force -Path backend, frontend, frontend/src | Out-Null
if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
npm.cmd --prefix frontend install
```

Open `backend/.env` and replace `pt_live_your_key_here` with your Adaption key. The key needs access to the configured model.

In terminal 1, starting at the project root:

```powershell
Set-Location backend
..\.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

In terminal 2, starting at the project root:

```powershell
Set-Location frontend
npm.cmd run dev
```

Open the local URL Vite prints, usually [http://localhost:5173](http://localhost:5173). The frontend uses the [Render backend](https://clauseguard-india-1.onrender.com/docs) by default. To use a local backend, set `VITE_API_BASE_URL=http://localhost:8000` in `frontend/.env.local` and restart Vite. Set the same variable before building if deploying against a different backend.

## API

`POST /api/extract` accepts a multipart `file` and returns its extracted `text`. The browser fills the editable Document text field with that text and sends the edited version when you scan.

`POST /api/analyze` takes multipart fields `text`, `question` and `file`. Submit document text, a PDF, or both. Combined document text is limited to 40,000 characters and the question to 1,000 characters. PDF uploads are limited to 10 MB and 100 pages and require selectable text.

The response contains `summary`, `key_terms` (array), `risk_level`, `risk_rationale`, `flagged_clauses` (array), and `raw_output`. The backend validates the report structure and instructs the model to use source facts, preserve stated values and mark missing details as “None stated.” Review the findings against the source before relying on them.
