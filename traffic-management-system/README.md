# Intelligent Traffic Management — Phase 1 Prototype

This folder contains a laptop-friendly prototype for an Intelligent Traffic Management system focusing on Phase 1: environment and base setup, detection verification and vehicle counting.

Contents
- `requirements.txt` — Python dependencies
- `run_local.ps1` — PowerShell helper to create venv and install deps
- `src/main.py` — Prototype runner: YOLO (ultralytics) + OpenCV video capture, detection, drawing, tracking and crossing-line counting
- `src/tracker.py` — Lightweight centroid tracker used for stable IDs and counting
- `tests/test_tracker.py` — Unit test for the tracker
- `logs/` — runtime logs (created at first run)

Quick start (Windows PowerShell)
```powershell
cd traffic-management-system
. .\run_local.ps1
python .\src\main.py --source 0
```

Manual setup (cross-platform)
```bash
python -m venv .venv
source .venv/bin/activate   # macOS/Linux
. .venv\Scripts\Activate.ps1  # Windows PowerShell
pip install --upgrade pip
pip install -r requirements.txt
python src/main.py --source 0
```

Notes
- Model: `yolov8n.pt` (ultralytics) by default. The first run may download model weights.
- Use `--source path/to/video.mp4` to run on a file. For RTSP streams, provide RTSP URL.
- The prototype draws bounding boxes for vehicles and maintains stable IDs with a centroid tracker. A yellow horizontal line indicates the counting line; crossing it increments "up" or "down" counters.
- Logs are written to `logs/traffic.log` with entries for crossing events.

Next steps (Phase 2 planned):
- Improve detection/accuracy (NMS tuning and class consolidation)
- Add a robust multi-object tracker (SORT/DeepSORT) for higher accuracy
- Add evaluation harness (precision/recall) using annotated video

Contact
For questions or to continue with Phase 2, run the tests and send back output or allow me to proceed automatically.
