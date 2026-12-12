# ClauseGuard India

ClauseGuard India is an AI-assisted risk analyzer for Indian contracts, policies, and commercial notices. Paste document text or upload a PDF to get a structured review of key terms, deadlines, and potential risks.

[Open the app](https://frontend-eqbw.vercel.app/) · [API documentation](https://clauseguard-india-1.onrender.com/docs)

## Screenshot

<img width="1908" height="961" alt="Screenshot 2026-12-07 085907" src="https://github.com/user-attachments/assets/ea7fadfd-40af-457a-a453-f24d732ea092" />

## Features

- Upload a text-based PDF to populate the editable **Document text** field, or paste text directly.
- Add an optional question to focus the review on issues such as exit costs, notice periods, or payment deadlines.
- Try the built-in Mumbai Commercial Lease, Employment Offer, and Breach Notice samples.
- Get a four-part report covering **Summary**, **Key Terms & Deadlines**, **Risk Level**, and **Flagged Clauses & Rationale**.
- Review results in a compact desk-style interface with independently scrolling panels on desktop.

The model is instructed to preserve stated currency and amounts, use `INR` or `₹` for rupee amounts, and write `None stated` when dates, deadlines, amounts, or clauses are absent.

## How to use

1. Open the app and choose a sample, paste your own text, or select **Attach a PDF**.
2. Review the text in the editor and add a question if you want.
3. Click **Scan document** to fill the review ledger.

PDF uploads require selectable text and support up to 10 MB and 100 pages. The document text limit is 40,000 characters. For scanned PDFs, run OCR first. For Word documents, paste the text or export to PDF.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, and custom CSS |
| Backend | FastAPI and Uvicorn |
| PDF extraction | pypdf |
| Inference | Hosted Adaption Responses API |
| Deployment | Vercel frontend and Render backend |

The backend calls Adaption for inference and loads no local model weights. The Adaption API key stays on the backend.

## Run locally

Use PowerShell on Windows with Python and Node.js installed.

```powershell
git clone https://github.com/mohammedjunaidkhan980/clauseguard-india.git
cd clauseguard-india
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
npm.cmd --prefix frontend install
```

### Start the frontend against Render

```powershell
Set-Location frontend
npm.cmd run dev
```

Open the URL printed by Vite, typically `http://localhost:5173`. The frontend uses the deployed Render API by default.

### Run the backend locally

From the project root, copy the environment template:

```powershell
if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

Set `ADAPTION_API_KEY` and `ADAPTION_MODEL` in `backend/.env`. The configured model must be accessible to your key.

From the project root, start FastAPI:

```powershell
Set-Location backend
..\.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

Create `frontend/.env.local` with the following value, then restart Vite:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
```

Local API docs are available at `http://localhost:8000/docs`.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check backend availability |
| `POST` | `/api/extract` | Extract text from a multipart PDF upload |
| `POST` | `/api/analyze` | Analyze submitted document text and an optional review question |

When deploying the frontend to a different domain, add its exact origin to the backend’s `ALLOWED_ORIGINS` environment variable on Render. Use a comma-separated list for multiple origins.

## Disclaimer

ClauseGuard India provides informational review and does not provide legal advice. Verify findings against the source document before relying on them. When you click **Scan document**, the submitted text is sent to Adaption for analysis.
