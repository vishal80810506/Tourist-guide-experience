import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import SceneManager from "./SceneManager";

const ModelViewer = ({ modelPath }) => {
  const mountRef = useRef(null);
  const sceneManagerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mountRef.current) return;

    // Create scene manager
    const sceneManager = new SceneManager(mountRef.current);
    sceneManagerRef.current = sceneManager;

    // Load model and start animation
    sceneManager.loadModel(modelPath)
      .then(() => {
        sceneManager.startAnimation();
      })
      .catch((error) => {
        console.error("Failed to load model:", error);
      });

    // Cleanup on unmount
    return () => {
      if (sceneManagerRef.current) {
        sceneManagerRef.current.dispose();
      }
    };
  }, [modelPath]);

  const handleARMode = () => {
    navigate(`/ar${window.location.pathname}`);
  };

  return (
    <div ref={mountRef} style={{ width: "100%", height: "100vh", position: "relative" }}>
      <button
        onClick={() => navigate("/")}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(118, 111, 111, 0.9)",
          border: "none",
          color: "#333",
          padding: "12px 20px",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          zIndex: 1000,
        }}
      >
        ← Back
      </button>

      <button
        onClick={handleARMode}
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          background: "linear-gradient(45deg, #646c6cff, #6f7777ff)",
          border: "none",
          color: "#000",
          padding: "12px 20px",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "16px",
          fontWeight: "bold",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          zIndex: 1000,
          transition: "transform 0.2s ease",
        }}
        onMouseEnter={(e) => e.target.style.transform = "scale(1.05)"}
        onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
      >
        📱 AR Mode
      </button>
{/* 
      <div style={{
        position: "absolute",
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(0, 0, 0, 0.7)",
        color: "white",
        padding: "12px 16px",
        borderRadius: "8px",
        fontSize: "14px",
        zIndex: 1000,
        textAlign: "center",
      }}>
        Drag to rotate • Scroll to zoom
      </div> */}
    </div>
  );
};

export default ModelViewer;