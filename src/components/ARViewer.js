import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { ARButton } from "three/examples/jsm/webxr/ARButton";

const ARViewer = ({ modelPath }) => {
  const mountRef = useRef(null);
  const modelRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const reticleRef = useRef(null);
  const controllerRef = useRef(null);
  const hasPlacedModel = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Create scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Create camera
    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.01,
      200
    );
    cameraRef.current = camera;

    // Create renderer with WebXR support
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.xr.enabled = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Setup lighting for AR
    setupARLighting();

    // Load model
    loadModel();

    // Create reticle for hit testing
    createReticle();

    // Setup AR button
    setupARButton();

    // Setup WebXR controller
    setupController();

    // Start animation loop
    startAnimationLoop();

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      cleanup();
    };

    function setupARLighting() {
      // Ambient light for AR
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      // Directional light that follows the camera
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(0, 10, 5);
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 1024;
      directionalLight.shadow.mapSize.height = 1024;
      scene.add(directionalLight);
    }

    function loadModel() {
      const loader = new GLTFLoader();
      loader.load(
        modelPath,
        (gltf) => {
          gltf.scene.scale.set(0.3, 0.3, 0.3); // Smaller for AR
          gltf.scene.position.set(0, 0, 0);
          
          // Enable shadows and update materials for AR
          gltf.scene.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              if (child.material) {
                child.material.needsUpdate = true;
                // Enhance materials for AR lighting
                if (child.material.type === 'MeshStandardMaterial') {
                  child.material.envMapIntensity = 0.3;
                }
              }
            }
          });

          modelRef.current = gltf.scene;
          modelRef.current.visible = false; // Hidden until placed
          console.log(`AR Model loaded: ${modelPath}`);
        },
        (progress) => {
          console.log(`AR Loading progress: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
        },
        (error) => {
          console.error(`AR Error loading model: ${error}`);
        }
      );
    }

    function createReticle() {
      const reticleGeometry = new THREE.RingGeometry(0.05, 0.08, 32);
      reticleGeometry.rotateX(-Math.PI / 2);

      const reticleMaterial = new THREE.MeshBasicMaterial({
        color: 0x4dffff,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
      });

      const reticle = new THREE.Mesh(reticleGeometry, reticleMaterial);
      reticle.matrixAutoUpdate = false;
      reticle.visible = false;
      reticle.renderOrder = 999;
      reticleRef.current = reticle;
      scene.add(reticle);
    }

    function setupARButton() {
      const arButton = ARButton.createButton(renderer, {
        requiredFeatures: ["hit-test"],
        optionalFeatures: ["dom-overlay"],
        domOverlay: { root: document.body },
        onSessionStart: () => {
          console.log("AR session started");
          hasPlacedModel.current = false;
          if (modelRef.current) {
            modelRef.current.visible = false;
            if (scene.children.includes(modelRef.current)) {
              scene.remove(modelRef.current);
            }
          }
        },
        onSessionError: (error) => {
          console.error("AR session error:", error);
          alert("Unable to start AR. Please check device compatibility and permissions.");
        },
      });

      // Style the AR button
      arButton.style.position = 'absolute';
      arButton.style.bottom = '20px';
      arButton.style.left = '50%';
      arButton.style.transform = 'translateX(-50%)';
      arButton.style.padding = '12px 24px';
      arButton.style.backgroundColor = '#555b5bff';
      arButton.style.color = '#000';
      arButton.style.border = 'none';
      arButton.style.borderRadius = '8px';
      arButton.style.fontSize = '16px';
      arButton.style.fontWeight = 'bold';
      arButton.style.cursor = 'pointer';
      arButton.style.zIndex = '1000';

      mountRef.current.appendChild(arButton);
    }

    function setupController() {
      const controller = renderer.xr.getController(0);
      controllerRef.current = controller;
      scene.add(controller);

      // Handle select event for model placement
      let hitTestSource = null;
      let hitTestSourceRequested = false;

      controller.addEventListener("select", () => {
        if (reticleRef.current.visible && modelRef.current && !hasPlacedModel.current) {
          console.log("Placing model at hit position");
          
          // Position model at reticle location
          modelRef.current.position.setFromMatrixPosition(reticleRef.current.matrix);
          modelRef.current.rotation.y = Math.random() * Math.PI * 2; // Random rotation
          
          scene.add(modelRef.current);
          modelRef.current.visible = true;
          hasPlacedModel.current = true;
          
          // Hide reticle after placement
          reticleRef.current.visible = false;
          
          console.log("Model placed successfully");
        }
      });

      // Store hit test source for cleanup
      controllerRef.current.hitTestSource = hitTestSource;
      controllerRef.current.hitTestSourceRequested = hitTestSourceRequested;
    }

    function startAnimationLoop() {
      let hitTestSource = null;
      let hitTestSourceRequested = false;

      const animate = () => {
        renderer.setAnimationLoop((timestamp, frame) => {
          if (frame && renderer.xr.isPresenting) {
            // AR mode - handle hit testing
            if (!hitTestSourceRequested) {
              renderer.xr.getSession().requestReferenceSpace("viewer").then((referenceSpace) => {
                renderer.xr.getSession().requestHitTestSource({ space: referenceSpace }).then((source) => {
                  hitTestSource = source;
                  console.log("Hit-test source acquired");
                }).catch((error) => {
                  console.error("Hit-test source request failed:", error);
                });
              }).catch((error) => {
                console.error("Viewer reference space request failed:", error);
              });
              hitTestSourceRequested = true;
            }

            // Process hit-test results
            if (hitTestSource && !hasPlacedModel.current) {
              const hitTestResults = frame.getHitTestResults(hitTestSource);
              if (hitTestResults.length > 0) {
                const hit = hitTestResults[0];
                const hitPose = hit.getPose(renderer.xr.getReferenceSpace());
                reticleRef.current.visible = true;
                reticleRef.current.matrix.fromArray(hitPose.transform.matrix);
              } else {
                reticleRef.current.visible = false;
              }
            }

            // Animate placed model
            if (modelRef.current && modelRef.current.visible) {
              modelRef.current.rotation.y += 0.005; // Slow rotation
            }
          }

          renderer.render(scene, camera);
        });
      };

      animate();
    }

    function cleanup() {
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      renderer.setAnimationLoop(null);
      renderer.dispose();
      
      // Clean up hit test source
      if (controllerRef.current && controllerRef.current.hitTestSource) {
        controllerRef.current.hitTestSource.cancel();
      }
    }

  }, [modelPath]);

  return (
    <div ref={mountRef} style={{ width: "100%", height: "100vh", position: "relative" }}>
      <button
        onClick={() => navigate("/")}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(121, 117, 117, 0.9)",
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

      {/* <div style={{
        position: "absolute",
        top: "20px",
        right: "20px",
        background: "rgba(0, 0, 0, 0.7)",
        color: "white",
        padding: "12px 16px",
        borderRadius: "8px",
        fontSize: "14px",
        zIndex: 1000,
      }}>
        Tap to place model in AR
      </div> */}
    </div>
  );
};

export default ARViewer;