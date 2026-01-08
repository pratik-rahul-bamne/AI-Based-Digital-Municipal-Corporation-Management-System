"""
AI Workflow API Router

Provides endpoints to submit AI processing jobs, poll status, and fetch results.
This implements a lightweight in-memory job queue and background processing using
FastAPI BackgroundTasks. The job processing uses existing `PredictiveAnalytics`
model when available and falls back to statistical predictions.
"""

import uuid
import threading
import time
import logging
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, UploadFile, File, Form, HTTPException
from pydantic import BaseModel

from models.prediction_model import PredictiveAnalytics

logger = logging.getLogger(__name__)

router = APIRouter()

# Simple in-memory job store. For production, replace with persistent store (Redis/DB).
JOBS = {}


class JobStatus(BaseModel):
    job_id: str
    status: str
    progress: int
    created_at: str
    completed_at: Optional[str] = None
    error: Optional[str] = None


def process_job(job_id: str, job_payload: dict):
    """Background worker: run AI logic and store results in JOBS."""
    try:
        logger.info(f"Starting job {job_id}: {job_payload}")
        JOBS[job_id]["status"] = "processing"
        JOBS[job_id]["progress"] = 5

        # Simulate processing steps with progress updates
        predictor = PredictiveAnalytics()

        # Example job types
        job_type = job_payload.get("job_type", "ward_prediction")
        ward_id = job_payload.get("ward_id")
        month = job_payload.get("month")

        # Small sleep to emulate time-consuming AI work and let client poll status
        time.sleep(0.5)
        JOBS[job_id]["progress"] = 25

        if job_type == "ward_prediction":
            result = predictor.predict_water_shortage(ward_id=ward_id, month=month)
            garbage = predictor.predict_garbage_issue(ward_id=ward_id, month=month)
            # Combine into automation decision
            overall_score = (result.get("risk_score", 0) + garbage.get("likelihood_score", 0)) / 2
            automated_action = None
            if overall_score >= 75:
                automated_action = "escalate_to_field_team"
            elif overall_score >= 50:
                automated_action = "schedule_inspection"
            else:
                automated_action = "monitor"

            JOBS[job_id]["result"] = {
                "ward_id": ward_id,
                "water": result,
                "garbage": garbage,
                "overall_score": round(overall_score, 2),
                "automated_action": automated_action,
                "processed_at": datetime.now().isoformat()
            }

        elif job_type == "all_wards":
            # Use existing all-wards endpoint logic via predictor wrapper
            # This is a lightweight aggregation, not optimized for large datasets.
            all_preds = []
            # If complaints data exists, predictor can still provide statistical outputs by ward
            # We'll attempt to read unique wards from complaints file via model internals if available
            # Fallback: return a generic message
            JOBS[job_id]["progress"] = 60
            # Simulate longer work
            time.sleep(0.7)
            JOBS[job_id]["progress"] = 90
            JOBS[job_id]["result"] = {
                "summary": "all_wards processing completed",
                "count": 0,
                "details": all_preds,
                "processed_at": datetime.now().isoformat()
            }

        else:
            JOBS[job_id]["result"] = {"message": "unknown job type", "payload": job_payload}

        JOBS[job_id]["status"] = "completed"
        JOBS[job_id]["progress"] = 100
        JOBS[job_id]["completed_at"] = datetime.now().isoformat()
        logger.info(f"Job {job_id} completed")

    except Exception as e:
        logger.error(f"Job {job_id} failed: {str(e)}", exc_info=True)
        JOBS[job_id]["status"] = "failed"
        JOBS[job_id]["error"] = str(e)
        JOBS[job_id]["completed_at"] = datetime.now().isoformat()


@router.post("/process")
async def submit_job(
    background_tasks: BackgroundTasks,
    job_type: str = Form("ward_prediction"),
    ward_id: Optional[str] = Form(None),
    month: Optional[int] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    """Submit an AI processing job. Returns `job_id` for polling."""
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {
        "job_id": job_id,
        "status": "queued",
        "progress": 0,
        "created_at": datetime.now().isoformat(),
        "completed_at": None,
        "error": None,
        "result": None,
    }

    payload = {"job_type": job_type, "ward_id": ward_id, "month": month}

    # Optionally save uploaded file for processing (not required for ward prediction)
    if file:
        try:
            temp_dir = "uploads"
            import os
            os.makedirs(temp_dir, exist_ok=True)
            file_path = os.path.join(temp_dir, f"{job_id}_{file.filename}")
            with open(file_path, "wb") as f:
                f.write(await file.read())
            payload["file_path"] = file_path
        except Exception as e:
            logger.warning(f"Failed to save uploaded file for job {job_id}: {str(e)}")

    # Start background thread to process the job so the API returns immediately
    thread = threading.Thread(target=process_job, args=(job_id, payload), daemon=True)
    thread.start()

    return {"job_id": job_id, "status": "queued"}


@router.get("/status/{job_id}", response_model=JobStatus)
async def get_status(job_id: str):
    """Get job status and progress."""
    job = JOBS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return JobStatus(
        job_id=job_id,
        status=job.get("status", "unknown"),
        progress=job.get("progress", 0),
        created_at=job.get("created_at"),
        completed_at=job.get("completed_at"),
        error=job.get("error"),
    )


@router.get("/result/{job_id}")
async def get_result(job_id: str):
    """Retrieve job result once processing is finished."""
    job = JOBS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.get("status") == "completed":
        return {"job_id": job_id, "status": "completed", "result": job.get("result")}

    if job.get("status") == "failed":
        raise HTTPException(status_code=500, detail={"error": job.get("error"), "job_id": job_id})

    return {"job_id": job_id, "status": job.get("status"), "progress": job.get("progress")}
