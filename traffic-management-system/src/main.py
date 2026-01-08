#!/usr/bin/env python
"""
Phase 1 prototype: Verify OpenCV + YOLO inference and video input.

Usage examples:
  python main.py --source 0                # webcam
  python main.py --source sample.mp4       # video file
  python main.py --source rtsp://...       # RTSP stream

This script loads an Ultralytics YOLO model (small default), reads frames,
runs inference, draws bounding boxes for vehicle classes and prints counts.
It is intentionally minimal and robust for laptop-based prototyping.
"""

import argparse
import time
import sys
import os
import logging

try:
    import cv2
    import numpy as np
    from ultralytics import YOLO
except Exception as e:
    print("Required packages not installed or failed to import:", e)
    print("Please run 'pip install -r requirements.txt' in the 'traffic-management-system' folder.")
    sys.exit(1)


VEHICLE_CLASSES = set([ 'car', 'motorbike', 'bus', 'truck', 'bicycle', 'motorcycle' ])

try:
    from tracker import CentroidTracker, TrackableObject
except Exception:
    # falling back if module path differs
    from traffic_management_system.src.tracker import CentroidTracker, TrackableObject

# Configure simple file logger for traffic events
LOG_DIR = os.path.join(os.path.dirname(__file__), '..', 'logs')
os.makedirs(LOG_DIR, exist_ok=True)
logging.basicConfig(
    filename=os.path.join(LOG_DIR, 'traffic.log'),
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)


def draw_boxes(frame, boxes, class_names, confidences):
    for (x1, y1, x2, y2), cls_name, conf in zip(boxes, class_names, confidences):
        color = (0, 200, 255) if cls_name in ('car','truck','bus') else (0,255,0)
        cv2.rectangle(frame, (int(x1), int(y1)), (int(x2), int(y2)), color, 2)
        label = f"{cls_name} {conf:.2f}"
        (w, h), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
        cv2.rectangle(frame, (int(x1), int(y1)-20), (int(x1)+w, int(y1)), color, -1)
        cv2.putText(frame, label, (int(x1), int(y1)-4), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,0,0), 1)


def infer_frame(model, frame, conf_thresh=0.3):
    # Ultralytics accepts numpy arrays BGR; model returns Results object
    results = model(frame, imgsz=640, conf=conf_thresh)
    # results is a Results object or list; take first
    r = results[0]
    boxes = []
    class_names = []
    confidences = []
    if r.boxes is not None and len(r.boxes) > 0:
        for box in r.boxes:
            try:
                xyxy = box.xyxy.cpu().numpy().tolist()[0]
                conf = float(box.conf.cpu().numpy()[0]) if hasattr(box,'conf') else float(box.conf)
                cls = int(box.cls.cpu().numpy()[0]) if hasattr(box,'cls') else int(box.cls)
            except Exception:
                # Fallback when tensors are not present
                xyxy = box.xyxy.numpy().tolist()[0]
                conf = float(box.conf)
                cls = int(box.cls)
            cls_name = model.names.get(cls, str(cls))
            boxes.append(xyxy)
            class_names.append(cls_name)
            confidences.append(conf)
    return boxes, class_names, confidences


def open_source(source):
    # If source is an int string -> webcam
    try:
        src = int(source)
    except Exception:
        src = source
    cap = cv2.VideoCapture(src)
    if not cap.isOpened():
        raise RuntimeError(f"Unable to open video source: {source}")
    return cap


def main():
    parser = argparse.ArgumentParser(description='Phase1: YOLO + OpenCV verification')
    parser.add_argument('--source', type=str, default='0', help='Video source: 0 (webcam) or path to file or stream')
    parser.add_argument('--model', type=str, default='yolov8n.pt', help='YOLO model (ultralytics)')
    parser.add_argument('--conf', type=float, default=0.35, help='Confidence threshold')
    args = parser.parse_args()

    print('\n=== Phase 1: OpenCV + YOLO verification ===')
    print(f"Source: {args.source}, Model: {args.model}, Conf: {args.conf}\n")

    # Load model
    try:
        model = YOLO(args.model)
        print('Loaded model, available class names example:', list(model.names.items())[:6])
    except Exception as e:
        print('Failed to load YOLO model:', e)
        print('If this fails, ensure you have internet to download weights or specify a local weights path.')
        sys.exit(1)

    # Open video source
    try:
        cap = open_source(args.source)
    except Exception as e:
        print('Error opening source:', e)
        sys.exit(1)

    # Warmup a single inference with a black image to initialize runtime
    try:
        h0, w0 = 480, 640
        black = (np.zeros((h0, w0, 3), dtype=np.uint8))
        _ = model(black)
    except Exception:
        pass

    fps_display_interval = 1
    frame_count = 0
    start_time = time.time()
    last_display = start_time

    # Initialize tracker for stable IDs and crossing logic
    tracker = CentroidTracker(max_disappeared=40, max_distance=80)
    trackableObjects = {}
    total_up = 0
    total_down = 0
    # crossing line: horizontal line at 50% of frame height (will compute after reading first frame)
    crossing_line_y = None

    print('Starting capture. Press ESC or q to quit.')

    while True:
        ret, frame = cap.read()
        if not ret:
            print('End of stream or cannot read frame.')
            break

        frame_count += 1

        try:
            boxes, class_names, confidences = infer_frame(model, frame, conf_thresh=args.conf)
        except Exception as e:
            print('Inference error:', e)
            boxes, class_names, confidences = [], [], []

        # Filter for vehicle classes
        veh_boxes = []
        veh_names = []
        veh_confs = []
        for b, n, c in zip(boxes, class_names, confidences):
            if n.lower() in VEHICLE_CLASSES or 'car' in n.lower() or 'truck' in n.lower() or 'bus' in n.lower():
                veh_boxes.append(b)
                veh_names.append(n)
                veh_confs.append(c)

        draw_boxes(frame, veh_boxes, veh_names, veh_confs)

        # Tracking and counting
        rects_for_tracker = []
        for b in veh_boxes:
            x1, y1, x2, y2 = [int(x) for x in b]
            rects_for_tracker.append((x1, y1, x2, y2))

        objects = tracker.update(rects_for_tracker)

        # Set crossing line based on frame height once
        if crossing_line_y is None:
            h = frame.shape[0]
            crossing_line_y = int(h * 0.5)

        # draw crossing line
        cv2.line(frame, (0, crossing_line_y), (frame.shape[1], crossing_line_y), (0,255,255), 2)

        # examine tracked objects
        for (objectID, centroid) in objects.items():
            to = trackableObjects.get(objectID, None)
            if to is None:
                to = TrackableObject(objectID, centroid)
            else:
                to.add_centroid(centroid)

            # Determine if object crossed the line
            if not to.counted and len(to.centroids) >= 2:
                y_positions = [c[1] for c in to.centroids[-2:]]
                prev_y, cur_y = y_positions[0], y_positions[1]
                # crossing downwards
                if prev_y < crossing_line_y and cur_y >= crossing_line_y:
                    total_down += 1
                    to.counted = True
                    logging.info(f"Vehicle {objectID} crossed down at {centroid} (total_down={total_down})")
                # crossing upwards
                elif prev_y > crossing_line_y and cur_y <= crossing_line_y:
                    total_up += 1
                    to.counted = True
                    logging.info(f"Vehicle {objectID} crossed up at {centroid} (total_up={total_up})")

            trackableObjects[objectID] = to

        # Overlay totals
        cv2.putText(frame, f"Total Up: {total_up}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,0), 2)
        cv2.putText(frame, f"Total Down: {total_down}", (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,0), 2)

        # FPS
        if (time.time() - last_display) > fps_display_interval:
            elapsed = time.time() - start_time
            fps = frame_count / elapsed if elapsed > 0 else 0
            last_display = time.time()
            # print a concise log line per interval
            print(f"Frames: {frame_count}, Elapsed: {elapsed:.1f}s, FPS: {fps:.2f}, Vehicles this frame: {sum(counts.values())}")

        cv2.imshow('Traffic Prototype - Press q or ESC to quit', frame)
        key = cv2.waitKey(1) & 0xFF
        if key == 27 or key == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()
    print('Capture stopped. Exiting.')


if __name__ == '__main__':
    main()
