import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader";

const MainComponent = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const backgroundSphereRef = useRef(null);
  const controlsRef = useRef(null);

  useEffect(() => {
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    scene.background = new THREE.Color(0x353B31);

    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.01,
      200
    );
    camera.position.set(0, 10, 20);
    camera.lookAt(0, 3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 10;
    controls.maxDistance = 30;
    controls.minPolarAngle = THREE.MathUtils.degToRad(30);
    controls.maxPolarAngle = THREE.MathUtils.degToRad(70);
    controls.minAzimuthAngle = THREE.MathUtils.degToRad(-60);
    controls.maxAzimuthAngle = THREE.MathUtils.degToRad(30);
    controlsRef.current = controls;

    const setupEnhancedLighting = () => {
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
      directionalLight.position.set(5, -5, 10);
      scene.add(directionalLight);

      const directionalLight2 = new THREE.DirectionalLight(0xffffff, 1.5);
      directionalLight2.position.set(-20, -5, -2);
      scene.add(directionalLight2);

      const directionalLight3 = new THREE.DirectionalLight(0xffffff, 3);
      directionalLight3.position.set(5, 10, 10);
      scene.add(directionalLight3);
    };

    setupEnhancedLighting();

    const additionalLoader = new GLTFLoader();
    let modelGroup = new THREE.Group();
    additionalLoader.load(
      '../assets/landScape_hdri1.glb',
      (gltf) => {
        gltf.scene.scale.set(1, 1, 1);
        gltf.scene.position.set(0, 0, 0);

        gltf.scene.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material.envMapIntensity = 1.0;
            child.material.needsUpdate = true;
          }
        });

        modelGroup.add(gltf.scene);
        scene.add(modelGroup);
        console.log('Additional mountain model loaded successfully');

        setupContentAndCylinders(gltf.scene);
      },
      (progress) => {
        console.log('Additional model loading progress:', progress);
      },
      (error) => {
        console.error('Error loading additional mountain model:', error);
      }
    );

    const mixers = [];
    const clock = new THREE.Clock();
    const clickableMapPins = [];
    const contentObjects = [];
    const linkIcons = [];
    const contentAnimationState = [];

    const imageUrls = {
      content1: "../assets/city.jpeg",
      content2: "../assets/temple.jpeg",
      content3: "../assets/waterfalls.jpeg",
      content4: "../assets/fort.jpeg",
      content5: "../assets/temple2.jpeg",
    };

    const textContent = {
      content1: "Vibrant City Views\nExplore the bustling urban landscape",
      content2: "Sacred Temple Grounds\nDiscover ancient spiritual heritage",
      content3: "Majestic Waterfalls\nWitness nature's spectacular beauty",
      content4: "Enchanted Forest\nImmerse in pristine wilderness",
      content5: "Golden Beach Paradise\nRelax on pristine coastal shores",
    };

    const contentScales = {
      content1: new THREE.Vector3(0.15, 0.1, 0.1),
      content2: new THREE.Vector3(0.2, 0.15, 0.1),
      content3: new THREE.Vector3(0.2, 0.15, 0.1),
      content4: new THREE.Vector3(0.15, 0.1, 0.1),
      content5: new THREE.Vector3(0.15, 0.14, 0.1),
    };

    const contentLinks = {
      content1: "../model-viewer1",
      content2: "../model-viewer2",
      content3: "../model-viewer3",
      content4: "../model-viewer4",
      content5: "../model-viewer5",
    };

    const contentPositions = [
      new THREE.Vector3(12, 10.7, 6.5),
      new THREE.Vector3(5.5, 10.4, -2),
      new THREE.Vector3(-0.5, 10.6, 0.5),
      new THREE.Vector3(-8, 10.8, -8.5),
      new THREE.Vector3(-12, 10.5, 4.4)
    ];

    const mapPinPositions = [
      new THREE.Vector3(12, 5.7, 6.5),
      new THREE.Vector3(5.5, 5.4, -2),
      new THREE.Vector3(-0.5, 5.6, 0.5),
      new THREE.Vector3(-8, 5.8, -8.5),
      new THREE.Vector3(-12, 5.5, 4.4)
    ];

    const loadClickableMapPin = (position, parentScene, index) => {
      const mapPinLoader = new GLTFLoader();
      mapPinLoader.load(
        '../assets/map_pin.glb',
        (gltf) => {
          const mapPin = gltf.scene.clone();
          mapPin.scale.set(2.5, 2.5, 2.5);
          mapPin.position.copy(position);

          mapPin.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material = child.material.clone();
              child.material.transparent = false;
              child.material.opacity = 1;
              child.material.color.set(0x0086b3);
            }
          });

          mapPin.userData = { isClickable: true, isBillboard: true, index: index };
          parentScene.add(mapPin);
          clickableMapPins[index] = mapPin;
          console.log(`Clickable map pin ${index + 1} loaded successfully`);
        },
        (progress) => {
          console.log(`Clickable map pin ${index + 1} loading progress:`, progress);
        },
        (error) => {
          console.error(`Error loading clickable map pin ${index + 1}:`, error);
        }
      );
    };

    const createCombinedTexture = (imageUrl, text, callback) => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = 1024;
      canvas.height = 1024;

      const imageHeight = 650;
      const textHeight = 274;
      const iconHeight = 100;

      const img = new Image();
      img.crossOrigin = 'anonymous';

      // Load the arrow image
      const arrowImg = new Image();
      arrowImg.crossOrigin = 'anonymous';

      const drawCanvas = () => {
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);

        const aspectRatio = img.width / img.height;
        let drawWidth = canvas.width;
        let drawHeight = drawWidth / aspectRatio;

        if (drawHeight > imageHeight) {
          drawHeight = imageHeight;
          drawWidth = drawHeight * aspectRatio;
        }

        const imageX = (canvas.width - drawWidth) / 2;
        const imageY = (imageHeight - drawHeight) / 2;
        context.drawImage(img, imageX, imageY, drawWidth, drawHeight);

        context.fillStyle = '#f8f9fa';
        context.fillRect(0, imageHeight, canvas.width, textHeight);
        context.fillStyle = '#e9ecef';
        context.fillRect(0, imageHeight - 2, canvas.width, 4);

        context.font = 'bold 48px Arial';
        context.fillStyle = '#2c3e50';
        context.textAlign = 'center';
        context.textBaseline = 'middle';

        const lines = text.split('\n');
        const lineHeight = 50;
        const textSectionCenter = imageHeight + textHeight / 2;
        const startY = textSectionCenter - (lines.length - 1) * lineHeight / 2;

        lines.forEach((line, index) => {
          context.fillText(line, canvas.width / 2, startY + index * lineHeight);
        });

        context.fillStyle = '#ffffff';
        context.fillRect(0, imageHeight + textHeight, canvas.width, iconHeight);
        context.fillStyle = '#e9ecef';
        context.fillRect(0, imageHeight + textHeight - 2, canvas.width, 4);

        // Draw the arrow image
        const arrowSize = 160;
        const arrowX = canvas.width - arrowSize - 5;
        const arrowY = imageHeight + textHeight + (iconHeight - arrowSize) / 2;
        context.drawImage(arrowImg, arrowX, arrowY, arrowSize, arrowSize);

        const texture = new THREE.CanvasTexture(canvas);
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.format = THREE.RGBAFormat;
        callback(texture);
      };

      const handleImageError = () => {
        console.error('Error loading image:', imageUrl);
        context.fillStyle = '#f8f9fa';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = '#dee2e6';
        context.fillRect(0, 0, canvas.width, imageHeight);
        context.font = 'bold 36px Arial';
        context.fillStyle = '#000000';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText('Image Not Available', canvas.width / 2, imageHeight / 2);
        context.fillStyle = '#e9ecef';
        context.fillRect(0, imageHeight - 2, canvas.width, 4);
        context.font = 'bold 38px Arial';
        context.fillStyle = '#2c3e50';

        const lines = text.split('\n');
        const lineHeight = 50;
        const textSectionCenter = imageHeight + textHeight / 2;
        const startY = textSectionCenter - (lines.length - 1) * lineHeight / 2;

        lines.forEach((line, index) => {
          context.fillText(line, canvas.width / 2, startY + index * lineHeight);
        });

        context.fillStyle = '#ffffff';
        context.fillRect(0, imageHeight + textHeight, canvas.width, iconHeight);
        context.fillStyle = '#e9ecef';
        context.fillRect(0, imageHeight + textHeight - 2, canvas.width, 4);

        // Draw the arrow image even on image error
        const arrowSize = 90;
        const arrowX = canvas.width - arrowSize - 5;
        const arrowY = imageHeight + textHeight + (iconHeight - arrowSize) / 2;
        context.drawImage(arrowImg, arrowX, arrowY, arrowSize, arrowSize);

        const texture = new THREE.CanvasTexture(canvas);
        callback(texture);
      };

      // Load images and draw canvas when both are ready
      let imagesLoaded = 0;
      const checkImagesLoaded = () => {
        imagesLoaded++;
        if (imagesLoaded === 2) {
          drawCanvas();
        }
      };

      img.onload = checkImagesLoaded;
      img.onerror = () => {
        imagesLoaded++;
        if (imagesLoaded === 2) {
          handleImageError();
        }
      };
      arrowImg.onload = checkImagesLoaded;
      arrowImg.onerror = () => {
        console.error('Error loading arrow image: ../assets/blue_arrow.png');
        imagesLoaded++;
        if (imagesLoaded === 2) {
          handleImageError();
        }
      };

      img.src = imageUrl;
      arrowImg.src = '../assets/blue_arrow.jpg';
    };

    const createCombinedContentPlane = (imageUrl, text, position, parent, scale = new THREE.Vector3(1, 1, 1), contentIndex) => {
      const geometry = new THREE.PlaneGeometry(40, 34);
      const material = new THREE.MeshBasicMaterial({
        transparent: true,
        side: THREE.DoubleSide,
        opacity: 0,
      });

      const plane = new THREE.Mesh(geometry, material);
      plane.scale.set(0, 0, 0);
      plane.position.copy(position);
      plane.visible = false;

      plane.userData = {
        isBillboard: true,
        contentIndex: contentIndex,
        isContentPlane: true
      };

      createCombinedTexture(imageUrl, text, (texture) => {
        material.map = texture;
        material.needsUpdate = true;
      });

      parent.add(plane);
      return plane;
    };

    const setupContentAndCylinders = (parentScene) => {
      const content1 = createCombinedContentPlane(
        imageUrls.content1,
        textContent.content1,
        contentPositions[0],
        parentScene,
        contentScales.content1,
        0
      );
      const content2 = createCombinedContentPlane(
        imageUrls.content2,
        textContent.content2,
        contentPositions[1],
        parentScene,
        contentScales.content2,
        1
      );
      const content3 = createCombinedContentPlane(
        imageUrls.content3,
        textContent.content3,
        contentPositions[2],
        parentScene,
        contentScales.content3,
        2
      );
      const content4 = createCombinedContentPlane(
        imageUrls.content4,
        textContent.content4,
        contentPositions[3],
        parentScene,
        contentScales.content4,
        3
      );
      const content5 = createCombinedContentPlane(
        imageUrls.content5,
        textContent.content5,
        contentPositions[4],
        parentScene,
        contentScales.content5,
        4
      );

      contentObjects.push(content1, content2, content3, content4, content5);

      mapPinPositions.forEach((position, index) => {
        loadClickableMapPin(position, parentScene, index);
      });

      contentAnimationState.push(
        { isAnimating: false, progress: 0 },
        { isAnimating: false, progress: 0 },
        { isAnimating: false, progress: 0 },
        { isAnimating: false, progress: 0 },
        { isAnimating: false, progress: 0 }
      );
    };

    const animateContentAppearance = (contentIndex) => {
      if (!contentObjects[contentIndex]) return;

      const content = contentObjects[contentIndex];
      const targetScale = contentScales[`content${contentIndex + 1}`];

      contentAnimationState[contentIndex] = {
        isAnimating: true,
        progress: 0,
        targetScale: targetScale.clone(),
        startTime: clock.getElapsedTime()
      };

      content.visible = true;
      content.scale.set(0, 0, 0);
      content.material.opacity = 0;
    };

    const animateContentDisappearance = (contentIndex) => {
      if (!contentObjects[contentIndex]) return;

      contentAnimationState[contentIndex] = {
        isAnimating: true,
        progress: 0,
        isDisappearing: true,
        startTime: clock.getElapsedTime()
      };
    };

    const updateBillboards = () => {
      contentObjects.forEach((content) => {
        if (content && content.visible && content.userData.isBillboard) {
          content.lookAt(camera.position);
        }
      });
      clickableMapPins.forEach((mapPin) => {
        if (mapPin && mapPin.userData.isBillboard) {
          mapPin.lookAt(camera.position);
        }
      });
    };

    const isClickOnLinkIcon = (intersect) => {
      const uv = intersect.uv;
      if (!uv) return false;
      return uv.y <= 0.2 && uv.x >= 0.9;
      //return uv.y <= 0.1172 && uv.x >= 0.8828; // Adjusted for larger arrow (120px)
    };

    const openContentLink = (contentIndex) => {
      const link = contentLinks[`content${contentIndex + 1}`];
      if (link) {
        window.location.href = link;
      }
    };

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseClick = (event) => {
      event.preventDefault();
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      const visibleContentObjects = contentObjects.filter(obj => obj && obj.visible);
      const contentIntersects = raycaster.intersectObjects(visibleContentObjects);

      if (contentIntersects.length > 0) {
        const intersect = contentIntersects[0];
        const clickedContent = intersect.object;

        if (isClickOnLinkIcon(intersect)) {
          const contentIndex = clickedContent.userData.contentIndex;
          openContentLink(contentIndex);
          return;
        }
      }

      const clickableObjects = [];
      clickableMapPins.forEach(mapPin => {
        if (mapPin) {
          mapPin.traverse((child) => {
            if (child.isMesh) {
              clickableObjects.push(child);
            }
          });
        }
      });

      const intersects = raycaster.intersectObjects(clickableObjects);

      if (intersects.length > 0) {
        const clickedObject = intersects[0].object;

        let mapPinIndex = -1;
        clickableMapPins.forEach((mapPin, index) => {
          if (mapPin) {
            mapPin.traverse((child) => {
              if (child === clickedObject) {
                mapPinIndex = index;
              }
            });
          }
        });

        if (mapPinIndex !== -1) {
          const mapPin = clickableMapPins[mapPinIndex];
          if (mapPin) {
            camera.lookAt(mapPin.position);
            controls.target.copy(mapPin.position);
            controls.update();
          }

          contentObjects.forEach((obj, index) => {
            if (obj && index !== mapPinIndex && obj.visible) {
              animateContentDisappearance(index);
            }
          });

          if (contentObjects[mapPinIndex]) {
            animateContentAppearance(mapPinIndex);
          }

          if (mapPin) {
            mapPin.traverse((child) => {
              if (child.isMesh && child.material) {
                const originalOpacity = child.material.opacity;
                child.material.opacity = 0.5;
                setTimeout(() => {
                  child.material.opacity = originalOpacity;
                }, 300);
              }
            });
          }
        }
      }
    };

    window.addEventListener('click', onMouseClick);

    const easeOutBack = (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    const animate = () => {
      requestAnimationFrame(animate);

      controls.update();

      const delta = clock.getDelta();
      mixers.forEach((mixer) => mixer.update(delta));

      clickableMapPins.forEach((mapPin, index) => {
        if (mapPin) {
          const time = clock.getElapsedTime();
          const pulseIntensity = 0.05 + Math.sin(time * 2 + index) * 0.03;

          mapPin.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material.opacity = Math.max(0.1, 0.1 + pulseIntensity);
            }
          });

          const originalY = mapPinPositions[index].y;
          mapPin.position.y = originalY + Math.sin(time * 1.5 + index) * 0.02;
        }
      });

      contentObjects.forEach((content, index) => {
        if (!content || !contentAnimationState[index]) return;

        const animState = contentAnimationState[index];
        if (!animState.isAnimating) return;

        const currentTime = clock.getElapsedTime();
        const elapsed = currentTime - animState.startTime;
        const duration = 0.8;

        let progress = Math.min(elapsed / duration, 1);

        if (animState.isDisappearing) {
          progress = 1 - progress;
          const scale = progress;

          content.scale.set(
            animState.targetScale ? animState.targetScale.x * scale : scale * 0.15,
            animState.targetScale ? animState.targetScale.y * scale : scale * 0.1,
            animState.targetScale ? animState.targetScale.z * scale : scale * 0.1
          );
          content.material.opacity = progress;

          if (progress <= 0) {
            content.visible = false;
            animState.isAnimating = false;
            animState.isDisappearing = false;
          }
        } else {
          const easedProgress = easeOutBack(progress);
          const scale = easedProgress;
          const opacity = progress;

          content.scale.set(
            animState.targetScale.x * scale,
            animState.targetScale.y * scale,
            animState.targetScale.z * scale
          );
          content.material.opacity = opacity;

          if (progress >= 1) {
            animState.isAnimating = false;
          }
        }
      });

      updateBillboards();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener('click', onMouseClick);
      if (controls) {
        controls.dispose();
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100vh" }} />;
};

export default MainComponent;