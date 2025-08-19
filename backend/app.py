from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO
import os
import base64
import cv2
import numpy as np
import torch
from ultralytics import YOLO

# Initialize Flask app
app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Set device to CUDA if available
device = "cuda" if torch.cuda.is_available() else "cpu"

# Load all models once
models = {
    "garbage": YOLO("models/my_model.pt").to(device),
    "oil": YOLO("models/oilspilldetectionbest.pt").to(device),
    "drowning": YOLO("models/best.pt").to(device),
    "obstacle": YOLO("models/obstecle.pt").to(device),
}


def get_model(model_type):
    if model_type not in models:
        raise ValueError("Invalid model type")
    return models[model_type]


@app.route("/upload-image", methods=["POST"])
def upload_image():
    print("📥 Image received")
    file = request.files.get("image")
    model_type = request.form.get("model_type", "garbage")

    if not file:
        return jsonify({"error": "No image file received"}), 400

    try:
        model = get_model(model_type)
        print(f"🧠 Using model: {model_type}")
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    # Read and process image
    image = cv2.imdecode(np.frombuffer(file.read(), np.uint8), cv2.IMREAD_COLOR)
    results = model(image, device=device)[0]
    annotated_frame = results.plot()

    _, buffer = cv2.imencode(".jpg", annotated_frame)
    img_base64 = base64.b64encode(buffer).decode("utf-8")

    detected_objects = [
        {"name": model.names[int(cls)], "confidence": float(conf)}
        for cls, conf in zip(results.boxes.cls, results.boxes.conf)
        if float(conf) > 0.5
    ]

    socketio.emit("image_result", {
        "result": img_base64,
        "objects": detected_objects
    })

    return jsonify({"status": "image processed"})


@app.route("/upload", methods=["POST"])
def upload_video():
    print("📽️ Video received")
    file = request.files.get("video")
    model_type = request.form.get("model_type", "garbage")

    if not file:
        return jsonify({"error": "No video file received"}), 400

    try:
        model = get_model(model_type)
        print(f"🎯 Using model: {model_type}")
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    video_path = "temp_video.mp4"
    file.save(video_path)

    cap = cv2.VideoCapture(video_path)

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            break

        results = model(frame, device=device)[0]
        annotated_frame = results.plot()

        _, buffer = cv2.imencode(".jpg", annotated_frame)
        frame_base64 = base64.b64encode(buffer).decode("utf-8")

        detected_objects = [
            {"name": model.names[int(cls)], "confidence": float(conf)}
            for cls, conf in zip(results.boxes.cls, results.boxes.conf)
            if float(conf) > 0.5
        ]

        socketio.emit("frame", {
            "frame": frame_base64,
            "objects": detected_objects
        })
        socketio.sleep(0.05)

    cap.release()
    os.remove(video_path)
    return jsonify({"status": "video processed"})


if __name__ == "__main__":
    print("🚀 Backend starting...")
    #  DO NOT USE DEBUG or RELOADER with YOLO + Torch
    socketio.run(app, host="127.0.0.1", port=5000, debug=False, use_reloader=False)
