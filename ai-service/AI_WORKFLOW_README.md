# AI Workflow Integration — Overview & Run Instructions

## Architecture

- Frontend: static HTML/JS served from `pages/ai-workflow.html` (or any static server). Uses fetch to call backend API endpoints.
- Backend: FastAPI application entry is `main.py`. New router `api/ai_workflow_api.py` provides job submission, status polling and result retrieval. Existing predictive model lives in `models/prediction_model.py` (class `PredictiveAnalytics`).
- Jobs: lightweight in-memory job store (`JOBS`) used for demo. Replace with Redis/DB for production.

Flow:
1. User submits job from frontend (form-data POST to `/api/ai/process`).
2. Backend enqueues job and starts background processing.
3. Frontend polls `/api/ai/status/{job_id}` until completion.
4. Frontend fetches `/api/ai/result/{job_id}` to display results and automated actions.

## API Endpoints

1. POST `/api/ai/process` — Submit job

Request (form-data):
- `job_type`: `ward_prediction` | `all_wards` (default `ward_prediction`)
- `ward_id` (optional)
- `month` (optional)
- `file` (optional file upload)

Response (200):
{
  "job_id": "<uuid>",
  "status": "queued"
}

2. GET `/api/ai/status/{job_id}` — Poll status

Response (200):
{
  "job_id": "<uuid>",
  "status": "queued|processing|completed|failed",
  "progress": 42,
  "created_at": "...",
  "completed_at": null,
  "error": null
}

3. GET `/api/ai/result/{job_id}` — Retrieve result

Response (200) when completed:
{
  "job_id": "<uuid>",
  "status": "completed",
  "result": { ... }  // structured result, includes automated_action
}

If job failed, the endpoint will return 500 with error details.

## Automation Logic Example

- For `ward_prediction`, backend computes `overall_score = (water.risk_score + garbage.likelihood_score)/2`.
- If `overall_score >= 75` → `automated_action = "escalate_to_field_team"`.
- If `50 <= overall_score < 75` → `"schedule_inspection"`.
- Else → `"monitor"`.

This action is returned in the job result and the frontend displays a badge. In production, this could trigger further automation (create ticket, send email/SMS, or schedule crew assignment).

## Run Instructions (local dev)

1. Create and activate a Python environment (recommend Python 3.10+).

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. Start the FastAPI server from `smart-municipal-ai` folder:

```powershell
cd "smart-municipal-ai"
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

3. Open the frontend page `pages/ai-workflow.html` in browser (serve statically or open file). For cross-origin requests, ensure frontend origin is allowed or use the same host.

## Notes & Next Steps

- Replace in-memory `JOBS` with a persistent queue (Redis, RQ, Celery) for reliability.
- Add authentication and authorization for API endpoints.
- Add file validation and size limits for uploads.
- Expand frontend into a React app if you expect increasing complexity — the current implementation is intentionally minimal and engineer-focused.
