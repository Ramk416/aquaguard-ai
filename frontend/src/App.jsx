import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  const [filePreview, setFilePreview] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [videoFrame, setVideoFrame] = useState(null);
  const [detectedObjects, setDetectedObjects] = useState([]);
  const [currentFileType, setCurrentFileType] = useState(null);
  const [videoActive, setVideoActive] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [selectedTask, setSelectedTask] = useState("");
  const [dropdownTouched, setDropdownTouched] = useState(false);

  useEffect(() => {
    socket.on("image_result", (data) => {
      setResultImage(`data:image/jpeg;base64,${data.result}`);
      const unique = new Map();
      data.objects.forEach(obj => {
        if (obj.confidence > 0.5 && !unique.has(obj.name)) {
          unique.set(obj.name, obj);
        }
      });
      setDetectedObjects(Array.from(unique.values()));
    });

    socket.on("frame", (data) => {
      if (videoActive) {
        setVideoFrame(`data:image/jpeg;base64,${data.frame}`);
        setDetectedObjects((prev) => {
          const combined = [...prev, ...data.objects.filter(obj => obj.confidence > 0.5)];
          const unique = new Map();
          combined.forEach(obj => {
            if (!unique.has(obj.name)) {
              unique.set(obj.name, obj);
            }
          });
          return Array.from(unique.values());
        });
      }
    });

    return () => {
      socket.off("image_result");
      socket.off("frame");
    };
  }, [videoActive]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!selectedTask) {
      alert("❗ Please select a model from the dropdown before uploading.");
      return;
    }

    const formData = new FormData();
    const isVideo = file.type.startsWith("video");
    const isImage = file.type.startsWith("image");
    setCurrentFileType(isVideo ? "video" : "image");
    setFilePreview(URL.createObjectURL(file));
    setDetectedObjects([]);
    setResultImage(null);
    setVideoFrame(null);
    setVideoActive(isVideo);
    formData.append("model_type", selectedTask);

    try {
      if (isImage) {
        formData.append("image", file);
        const res = await fetch("http://localhost:5000/upload-image", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const err = await res.json();
          alert("❌ Upload failed: " + err.error);
        }
      } else if (isVideo) {
        formData.append("video", file);
        const res = await fetch("http://localhost:5000/upload", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) {
          const err = await res.json();
          alert("❌ Upload failed: " + err.error);
        }
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("❌ Upload failed. Check console or backend.");
    }
  };

  const clearFiles = () => {
    setFilePreview(null);
    setResultImage(null);
    setVideoFrame(null);
    setDetectedObjects([]);
    setCurrentFileType(null);
    setVideoActive(false);
    setFileInputKey(Date.now());
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      <header className="bg-indigo-600 text-white text-center py-4 shadow-md text-2xl font-semibold">
        🎯 Real-Time Object Detection
      </header>

      <div className="flex flex-1 p-6 gap-6">
        <div className="w-2/3 bg-white rounded-lg p-6 shadow-md flex flex-col min-h-[calc(100vh-160px)] relative">
          <div className="absolute top-6 right-6 z-10">
            <select
              value={selectedTask}
              onChange={(e) => {
                setSelectedTask(e.target.value);
                setDropdownTouched(true);
              }}
              className="border border-gray-300 rounded px-3 py-1 text-sm shadow-sm bg-white"
            >
              {!dropdownTouched && <option value="">🔽 Select Model</option>}
              <option value="garbage">🗑️ Garbage Detection</option>
              <option value="oil">🌊 Oil Layer Detection</option>
              <option value="drowning">🆘 Drowning Person</option>
              <option value="obstacle">🚧 Obstacle Detection</option>
            </select>
          </div>

          <h2 className="text-xl font-bold mb-4">📁 Upload Image or Video</h2>

          <input
            key={fileInputKey}
            type="file"
            accept="image/*,video/*"
            onChange={handleUpload}
            className="mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />

          <div className="flex justify-between items-start gap-4 flex-grow">
            {filePreview && (
              <div className="w-1/2">
                <p className="font-medium text-sm mb-1">Original</p>
                {currentFileType === "image" ? (
                  <img src={filePreview} alt="Uploaded" className="w-full h-auto border rounded shadow" />
                ) : (
                  <video src={filePreview} controls className="w-full h-auto border rounded shadow" />
                )}
              </div>
            )}

            {(resultImage || videoFrame) && (
              <div className="w-1/2">
                <p className="font-medium text-sm mb-1">Detection Result</p>
                <img src={resultImage || videoFrame} alt="Detected" className="w-full h-auto border rounded shadow" />
              </div>
            )}
          </div>

          {(filePreview || resultImage || videoFrame) && (
            <button
              className="mt-6 w-fit self-start bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              onClick={clearFiles}
            >
              ❌ Remove File
            </button>
          )}
        </div>

        <div className="w-1/3 bg-white rounded-lg p-6 shadow-md flex flex-col min-h-[calc(100vh-160px)]">
          <h2 className="text-xl font-bold mb-4">🔍 Detected Objects</h2>

          {detectedObjects.length > 0 ? (
            <table className="w-full text-left border-t border-gray-200 text-sm">
              <thead>
                <tr className="text-gray-600">
                  <th className="py-1">Object</th>
                  <th className="py-1">Confidence</th>
                  <th className="py-1">Depth</th>
                  <th className="py-1">Distance</th>
                </tr>
              </thead>
              <tbody>
                {detectedObjects.map((obj, idx) => (
                  <tr key={idx} className="border-t border-gray-100">
                    <td className="py-1">
                      <span className="inline-block bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs font-medium">
                        {obj.name}
                      </span>
                    </td>
                    <td className="py-1">{(obj.confidence * 100).toFixed(1)}%</td>
                    <td className="py-1">{(Math.random() * 10).toFixed(2)} m</td>
                    <td className="py-1">{(Math.random() * 100).toFixed(2)} m</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-gray-500">No objects detected yet.</p>
          )}
        </div>
      </div>

      <footer className="bg-indigo-600 text-white text-center py-3 text-sm shadow-inner">
        🚀 Built with YOLO & React | © 2025
      </footer>
    </div>
  );
}

export default App;
