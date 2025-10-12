# 🧠 Real-Time Object Detection UI

A full-stack web application for **real-time object detection** using **YOLOv8**, capable of processing both images and videos.  
This project focuses on detecting **garbage**, **oil spills**, **drowning persons**, and **obstacles** in marine or water-based environments.

---

## 🌟 Overview

This application provides an easy-to-use interface for performing real-time object detection.  
It combines a **Flask backend (for YOLOv8 inference)** and a **React frontend (for the user interface)**.  
The backend handles file uploads, model selection, and inference, while the frontend visualizes the results with bounding boxes and confidence scores.

---

## 🚀 Features

- 📷 Upload **images or videos** for detection  
- 🤖 Choose detection model: **Garbage**, **Oil Layer**, **Drowning Person**, or **Obstacle**  
- ⚡ Real-time, annotated detection results  
- 📊 Confidence score display for detected objects  
- 💻 Built with **React (frontend)** and **Flask + Socket.IO (backend)**  
- 🧠 Supports **custom-trained YOLOv8 models**

---

## 📁 Complete Project Structure

object-detection-ui/
│
├── backend/ # Backend server
│ ├── app.py # Flask application entry point
│ ├── models/ # Folder for YOLOv8 model weights (.pt files)
│ │ ├── garbage.pt
│ │ ├── oil_layer.pt
│ │ ├── drowning.pt
│ │ └── obstacle.pt
│ ├── uploads/ # Temporary folder for uploaded images/videos
│ ├── static/ # (Optional) Store static output files
│ ├── templates/ # (Optional) For Flask HTML templates
│ ├── utils/ # (Optional) Helper scripts (e.g., preprocessing)
│ └── requirements.txt # Python dependencies
│
├── frontend/ # Frontend React app
│ ├── src/
│ │ ├── components/ # React components (UploadForm, ResultViewer, etc.)
│ │ ├── pages/ # Page layouts and routing
│ │ ├── assets/ # Icons, logos, sample images
│ │ ├── App.js # Main React component
│ │ └── index.js # React entry point
│ ├── public/
│ │ ├── index.html # Root HTML file
│ │ └── favicon.ico
│ ├── package.json # Frontend dependencies
│ ├── tailwind.config.js # Tailwind CSS configuration
│ └── README.md # (Optional) Frontend-only documentation
│
├── Garbage_detection_training.ipynb # YOLOv8 model training notebook
│
├── data/ # Dataset folder for model training
│ ├── images/
│ └── labels/
│
├── .gitignore # Files/folders ignored by Git
├── LICENSE # License file
└── README.md # Project documentation (this file)


---

## ⚙️ Getting Started

### 🧩 Prerequisites

Make sure you have the following installed:
- **Python 3.8+**
- **Node.js 16+**
- **pip** and **npm**
- *(Optional)* **CUDA-enabled GPU** for faster model inference

---

🧠 Model Training

trained or fine-tuned a YOLOv8 model for your dataset:
Garbage_detection_training.ipynb
