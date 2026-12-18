import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ROLE_THEMES } from '../../constants/routesConfig';

/**
 * Clean, studio-lit Three.js 3D Blob Character for the Login page.
 * Adapts color palette dynamically to the selected CRM role character,
 * with squash-and-stretch breathing, expressive tracking eyes + blinking eyelids,
 * animated mouth, and stubby blob arms that cover both eyes on hidden password
 * and drop one arm to peek with one eye when Show Password is toggled.
 */
export default function LoginCharacter3D({
  focusField = 'none',
  emailLength = 0,
  showPassword = false,
  authState = 'idle',
  roleId = 'role-sales-agent',
}) {
  const containerRef = useRef(null);
  const interactionRef = useRef({
    focusField,
    emailLength,
    showPassword,
    authState,
    roleId,
    pointerX: 0,
    pointerY: 0,
    lastKeystrokeAt: 0,
  });

  useEffect(() => {
    if (interactionRef.current.emailLength !== emailLength) {
      interactionRef.current.lastKeystrokeAt = performance.now();
    }
    interactionRef.current.focusField = focusField;
    interactionRef.current.emailLength = emailLength;
    interactionRef.current.showPassword = showPassword;
    interactionRef.current.authState = authState;
    interactionRef.current.roleId = roleId;
  }, [focusField, emailLength, showPassword, authState, roleId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 560;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);

    const updateCameraFraming = (w, h) => {
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      if (aspect > 1.25 && w < 768) {
        camera.position.set(0, 1.05, 5.1);
        camera.lookAt(0, 0.8, 0);
      } else {
        camera.position.set(0, 1.12, 4.45);
        camera.lookAt(0, 0.82, 0);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    // Soft Studio Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0d243c);

    const topPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    topPanel.position.set(0, 5, 2);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    const leftPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 6),
      new THREE.MeshBasicMaterial({ color: 0x26ded5 })
    );
    leftPanel.position.set(-5, 2, -1);
    leftPanel.rotation.y = Math.PI / 2;
    envScene.add(leftPanel);

    const rightPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe4bc })
    );
    rightPanel.position.set(5, 2, 1);
    rightPanel.rotation.y = -Math.PI / 2;
    envScene.add(rightPanel);

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();
    envScene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });

    // Studio Lighting
    const hemi = new THREE.HemisphereLight(0xeefafa, 0x0b2038, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.75);
    keyLight.position.set(3.2, 5.2, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 4;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 15;
    scene.add(keyLight);

    const rimTeal = new THREE.PointLight(0x13b8b0, 3.0, 11);
    rimTeal.position.set(-2.5, 2.2, -1.8);
    scene.add(rimTeal);

    const rimWarm = new THREE.PointLight(0xf6be72, 1.2, 10);
    rimWarm.position.set(2.5, 1.4, -1.4);
    scene.add(rimWarm);

    // Clay / Vinyl Toy Blob Materials
    const blobSkinMat = new THREE.MeshPhysicalMaterial({
      color: 0x0fa3a8,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    });
    const blobBellyMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff5f5,
      roughness: 0.48,
      metalness: 0.0,
      clearcoat: 0.15,
    });
    const blobDarkMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a777c,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.25,
    });
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xf48d94,
      roughness: 0.65,
      transparent: true,
      opacity: 0.72,
    });
    const eyeWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      clearcoat: 0.75,
    });
    const pupilMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c1b2e,
      roughness: 0.08,
      clearcoat: 0.8,
    });
    const mouthLineMat = new THREE.MeshStandardMaterial({
      color: 0x0b2038,
      roughness: 0.35,
    });
    const mouthInnerMat = new THREE.MeshStandardMaterial({
      color: 0x3b1824,
      roughness: 0.55,
    });
    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xf07582,
      roughness: 0.45,
    });
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x102944,
      roughness: 0.34,
      metalness: 0.35,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x13b8b0,
      roughness: 0.22,
      metalness: 0.35,
      emissive: 0x13b8b0,
      emissiveIntensity: 0.45,
    });

    // Pedestal & Shadow Floor
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(2.5, 64),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.02;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.1, 0.18, 64), plinthMat);
    plinth.position.y = -0.11;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.024, 16, 64), ringMat);
    statusRing.rotation.x = Math.PI / 2;
    statusRing.position.y = -0.018;
    scene.add(statusRing);

    // Blob Root Group (for bounce, tilt, squash & stretch)
    const blobRoot = new THREE.Group();
    blobRoot.position.y = 0;
    scene.add(blobRoot);

    // Cute Stubby Feet
    const footGeo = new THREE.SphereGeometry(0.18, 28, 20);
    const leftFoot = new THREE.Mesh(footGeo, blobDarkMat);
    leftFoot.position.set(-0.28, 0.1, 0.14);
    leftFoot.scale.set(1.0, 0.62, 1.35);
    leftFoot.castShadow = true;
    blobRoot.add(leftFoot);

    const rightFoot = new THREE.Mesh(footGeo, blobDarkMat);
    rightFoot.position.set(0.28, 0.1, 0.14);
    rightFoot.scale.set(1.0, 0.62, 1.35);
    rightFoot.castShadow = true;
    blobRoot.add(rightFoot);

    // Main Smooth Blob Body Group (Squash & Stretch Target)
    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = 0.06;
    blobRoot.add(bodyGroup);

    // Pear-shaped / capsule-like smooth rounded blob silhouette
    const bodyCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.64, 0.52, 32, 64), blobSkinMat);
    bodyCore.position.y = 0.78;
    bodyCore.scale.set(1.04, 1.0, 0.96);
    bodyCore.castShadow = true;
    bodyGroup.add(bodyCore);

    // Soft Cream Belly Patch
    const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.46, 36, 32), blobBellyMat);
    bellyPatch.position.set(0, 0.56, 0.34);
    bellyPatch.scale.set(1.0, 1.08, 0.68);
    bodyGroup.add(bellyPatch);

    // Little Cute Antenna / Sprout Nub on top for personality
    const sproutStem = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.12, 12, 16),
      blobDarkMat
    );
    sproutStem.position.set(0, 1.66, -0.02);
    sproutStem.rotation.z = -0.18;
    bodyGroup.add(sproutStem);

    const sproutTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 20), blobBellyMat);
    sproutTip.position.set(0.03, 1.78, -0.02);
    bodyGroup.add(sproutTip);

    // Face Group (Turns smoothly toward cursor/input!)
    const faceGroup = new THREE.Group();
    faceGroup.position.set(0, 1.06, 0.52);
    bodyGroup.add(faceGroup);

    // Cheek Blush Spots
    const blushGeo = new THREE.SphereGeometry(0.095, 20, 16);
    const leftBlush = new THREE.Mesh(blushGeo, blushMat);
    leftBlush.position.set(-0.34, -0.08, 0.02);
    leftBlush.scale.set(1.2, 0.68, 0.4);
    faceGroup.add(leftBlush);

    const rightBlush = new THREE.Mesh(blushGeo, blushMat);
    rightBlush.position.set(0.34, -0.08, 0.02);
    rightBlush.scale.set(1.2, 0.68, 0.4);
    faceGroup.add(rightBlush);

    // Expressive Big Blob Eyes + Pupils + Eyelids
    const makeEye = (xPos) => {
      const socket = new THREE.Group();
      socket.position.set(xPos, 0.08, 0.07);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 28), eyeWhiteMat);
      sclera.scale.set(0.95, 1.12, 0.65);
      socket.add(sclera);

      const pupilGroup = new THREE.Group();
      pupilGroup.position.set(0, 0, 0.068);
      socket.add(pupilGroup);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.072, 24, 20), pupilMat);
      pupil.scale.set(0.95, 1.08, 0.55);
      pupilGroup.add(pupil);

      const catchlightBig = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 14), eyeWhiteMat);
      catchlightBig.position.set(0.026, 0.032, 0.036);
      pupilGroup.add(catchlightBig);

      const catchlightSmall = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), eyeWhiteMat);
      catchlightSmall.position.set(-0.02, -0.024, 0.036);
      pupilGroup.add(catchlightSmall);

      const eyelid = new THREE.Mesh(
        new THREE.SphereGeometry(0.142, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.54),
        blobSkinMat
      );
      eyelid.scale.set(0.98, 1.14, 0.72);
      eyelid.rotation.x = -Math.PI * 0.55;
      socket.add(eyelid);

      faceGroup.add(socket);
      return { socket, pupilGroup, eyelid };
    };

    const leftEye = makeEye(-0.2);
    const rightEye = makeEye(0.2);

    // Cute Eyebrows
    const browGeo = new THREE.CapsuleGeometry(0.02, 0.09, 10, 14);
    const leftBrow = new THREE.Mesh(browGeo, blobDarkMat);
    leftBrow.position.set(-0.2, 0.255, 0.08);
    leftBrow.rotation.z = Math.PI / 2 - 0.14;
    faceGroup.add(leftBrow);

    const rightBrow = new THREE.Mesh(browGeo, blobDarkMat);
    rightBrow.position.set(0.2, 0.255, 0.08);
    rightBrow.rotation.z = Math.PI / 2 + 0.14;
    faceGroup.add(rightBrow);

    // Animated Mouth (Smooth Smile Curve + Open Mouth Cavity + Tongue)
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.09, 0.14);
    faceGroup.add(mouthGroup);

    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.028, -0.02),
      new THREE.Vector3(-0.045, -0.015, 0.012),
      new THREE.Vector3(0, -0.022, 0.018),
      new THREE.Vector3(0.045, -0.015, 0.012),
      new THREE.Vector3(0.11, 0.028, -0.02),
    ]);
    const smileMesh = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 28, 0.014, 10, false),
      mouthLineMat
    );
    mouthGroup.add(smileMesh);

    const openMouthGroup = new THREE.Group();
    openMouthGroup.position.set(0, -0.018, -0.008);
    openMouthGroup.scale.set(1, 0.01, 1);
    mouthGroup.add(openMouthGroup);

    const mouthHollow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 22, 18), mouthInnerMat);
    mouthHollow.scale.set(1.15, 0.9, 0.45);
    openMouthGroup.add(mouthHollow);

    const tongueMesh = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 14), tongueMat);
    tongueMesh.position.set(0, -0.022, 0.02);
    tongueMesh.scale.set(1.15, 0.55, 0.55);
    openMouthGroup.add(tongueMesh);

    // Stubby Rounded Blob Arms (Positioned at sides; swing smoothly over eyes!)
    const makeBlobArm = (side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.58, 0.88, 0.1);
      bodyGroup.add(armPivot);

      const armMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.135, 0.28, 20, 32),
        blobSkinMat
      );
      armMesh.position.set(side * 0.06, -0.18, 0.04);
      armMesh.rotation.z = side * 0.28;
      armMesh.castShadow = true;
      armPivot.add(armMesh);

      const pawTip = new THREE.Mesh(new THREE.SphereGeometry(0.138, 24, 20), blobDarkMat);
      pawTip.position.set(side * 0.12, -0.34, 0.07);
      pawTip.scale.set(1, 0.85, 0.95);
      armPivot.add(pawTip);

      return armPivot;
    };

    const leftArmPivot = makeBlobArm(-1);
    const rightArmPivot = makeBlobArm(1);

    // Pointer Listeners
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      interactionRef.current.pointerX = THREE.MathUtils.clamp(nx, -1.2, 1.2);
      interactionRef.current.pointerY = THREE.MathUtils.clamp(ny, -1.2, 1.2);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        updateCameraFraming(w, h);
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let blinkTimer = 0;
    let nextBlink = 2.4;
    let errorShakeTime = 0;
    let prevAuthState = 'idle';

    const cssVar = (name, fallback) => {
      if (typeof window === 'undefined') return fallback;
      const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return val || fallback;
    };
    const themeDangerColor = cssVar('--color-danger', '#E45B5B');
    const themeSuccessColor = cssVar('--color-success', '#27A66A');

    const lerp = THREE.MathUtils.lerp;
    const targetSkinCol = new THREE.Color();
    const targetBellyCol = new THREE.Color();
    const targetDarkCol = new THREE.Color();
    const targetRingCol = new THREE.Color();

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const {
        focusField: field,
        emailLength: len,
        showPassword: peeking,
        authState: status,
        roleId: activeRoleId,
        pointerX,
        pointerY,
        lastKeystrokeAt,
      } = interactionRef.current;

      const roleTheme = ROLE_THEMES[activeRoleId] || ROLE_THEMES['role-sales-agent'];
      const colorSmooth = 1 - Math.exp(-6 * dt);
      targetSkinCol.setHex(roleTheme.skinHex);
      targetBellyCol.setHex(roleTheme.bellyHex);
      targetDarkCol.setHex(roleTheme.darkHex);
      blobSkinMat.color.lerp(targetSkinCol, colorSmooth);
      blobBellyMat.color.lerp(targetBellyCol, colorSmooth);
      blobDarkMat.color.lerp(targetDarkCol, colorSmooth);

      if (status === 'error' && prevAuthState !== 'error') {
        errorShakeTime = 0.55;
      }
      prevAuthState = status;
      if (errorShakeTime > 0) {
        errorShakeTime = Math.max(0, errorShakeTime - dt);
      }

      // Pedestal Glow
      if (status === 'error') {
        targetRingCol.set(themeDangerColor);
      } else if (status === 'success') {
        targetRingCol.set(themeSuccessColor);
      } else {
        targetRingCol.setHex(roleTheme.ringHex);
      }
      ringMat.color.lerp(targetRingCol, colorSmooth);
      ringMat.emissive.lerp(targetRingCol, colorSmooth);

      const motionScale = prefersReducedMotion ? 0.15 : 1;

      // Cute Blob Squash-and-Stretch Breathing
      const breathWave = Math.sin(elapsed * 2.4);
      const targetScaleY =
        status === 'success'
          ? 1 + Math.abs(Math.sin(elapsed * 7)) * 0.08
          : 1 + breathWave * 0.028 * motionScale;
      const targetScaleXZ = 1 / Math.sqrt(targetScaleY);

      const smooth = 1 - Math.exp(-9 * dt);
      bodyGroup.scale.y = lerp(bodyGroup.scale.y, targetScaleY, smooth);
      bodyGroup.scale.x = lerp(bodyGroup.scale.x, targetScaleXZ, smooth);
      bodyGroup.scale.z = lerp(bodyGroup.scale.z, targetScaleXZ, smooth);

      // Sprout wiggle
      sproutStem.rotation.z = -0.18 + Math.sin(elapsed * 3.1) * 0.09 * motionScale;
      sproutTip.position.x = 0.03 + Math.sin(elapsed * 3.1) * 0.015 * motionScale;

      // Face, Eye & Mouth Targets
      let targetBodyRotY = pointerX * 0.22;
      let targetBodyRotX = pointerY * 0.08;
      let targetFaceX = pointerX * 0.06;
      let targetFaceY = 1.06 - pointerY * 0.04;
      let targetPupilX = pointerX * 0.042;
      let targetPupilY = -pointerY * 0.032;
      let targetBrowY = 0.255;
      let targetMouthOpen = 0.01;
      let targetSmileScale = 1;
      let targetJumpY = 0;

      const recentlyTyped = now - lastKeystrokeAt < 340;

      if (field === 'email') {
        const progress = Math.min(1, len / 26);
        targetBodyRotY = 0.24 + (progress - 0.5) * 0.22;
        targetBodyRotX = 0.08;
        targetFaceX = 0.05 + (progress - 0.5) * 0.05;
        targetFaceY = 1.03;
        targetPupilX = 0.022 + (progress - 0.5) * 0.045;
        targetPupilY = -0.02;
        targetMouthOpen = recentlyTyped
          ? 0.4 + Math.abs(Math.sin(elapsed * 16)) * 0.45
          : 0.1;
      } else if (field === 'password') {
        if (peeking) {
          // Seeing password with ONE eye!
          targetBodyRotY = 0.18;
          targetBodyRotX = 0.04;
          targetPupilX = 0.038;
          targetPupilY = -0.012;
          targetBrowY = 0.285;
          targetMouthOpen = 0.32;
          targetSmileScale = 1.12;
        } else {
          // Covering eyes cleanly
          targetBodyRotY = 0;
          targetBodyRotX = 0.1;
          targetPupilX = 0;
          targetPupilY = -0.015;
          targetMouthOpen = 0.01;
          targetSmileScale = 0.85;
        }
      }

      if (status === 'error') {
        targetMouthOpen = 0.9;
        targetSmileScale = 0.72;
        targetBrowY = 0.235;
      } else if (status === 'success') {
        targetJumpY = Math.abs(Math.sin(elapsed * 7)) * 0.14;
        targetBodyRotY = Math.sin(elapsed * 5) * 0.1;
        targetBrowY = 0.29;
        targetMouthOpen = 0.95;
        targetSmileScale = 1.24;
      }

      const shakeOffset =
        errorShakeTime > 0 ? Math.sin(errorShakeTime * 38) * 0.28 * (errorShakeTime / 0.55) : 0;

      blobRoot.position.y = lerp(blobRoot.position.y, targetJumpY, smooth);
      bodyGroup.rotation.y = lerp(bodyGroup.rotation.y, targetBodyRotY + shakeOffset, smooth);
      bodyGroup.rotation.x = lerp(bodyGroup.rotation.x, targetBodyRotX, smooth);

      faceGroup.position.x = lerp(faceGroup.position.x, targetFaceX, smooth);
      faceGroup.position.y = lerp(faceGroup.position.y, targetFaceY, smooth);

      // Moving Eyes
      leftEye.pupilGroup.position.x = lerp(leftEye.pupilGroup.position.x, targetPupilX, smooth);
      leftEye.pupilGroup.position.y = lerp(leftEye.pupilGroup.position.y, targetPupilY, smooth);
      rightEye.pupilGroup.position.x = lerp(rightEye.pupilGroup.position.x, targetPupilX, smooth);
      rightEye.pupilGroup.position.y = lerp(rightEye.pupilGroup.position.y, targetPupilY, smooth);

      leftBrow.position.y = lerp(leftBrow.position.y, targetBrowY, smooth);
      rightBrow.position.y = lerp(rightBrow.position.y, targetBrowY, smooth);

      // Moving Mouth
      openMouthGroup.scale.y = lerp(openMouthGroup.scale.y, targetMouthOpen, smooth);
      smileMesh.scale.x = lerp(smileMesh.scale.x, targetSmileScale, smooth);

      // Natural Blinking (+ wink left eye when peeking with right eye)
      blinkTimer += dt;
      let blinkClosed = false;
      if (blinkTimer >= nextBlink) {
        if (blinkTimer < nextBlink + 0.14) {
          blinkClosed = true;
        } else {
          blinkTimer = 0;
          nextBlink = 2.2 + Math.random() * 2.8;
        }
      }
      const leftLidTarget =
        blinkClosed || (field === 'password' && peeking) ? 0.05 : -Math.PI * 0.55;
      const rightLidTarget = blinkClosed ? 0.05 : -Math.PI * 0.55;
      leftEye.eyelid.rotation.x = lerp(leftEye.eyelid.rotation.x, leftLidTarget, 0.42);
      rightEye.eyelid.rotation.x = lerp(rightEye.eyelid.rotation.x, rightLidTarget, 0.42);

      // Blob Arm Targets: Idle -> Cover Both Eyes -> Peek One Eye -> Happy Wave
      let lArmRotX = 0.08;
      let lArmRotZ = -0.1 + Math.sin(elapsed * 2) * 0.05 * motionScale;
      let lArmPosZ = 0.1;

      let rArmRotX = 0.08;
      let rArmRotZ = 0.1 - Math.sin(elapsed * 2) * 0.05 * motionScale;
      let rArmPosZ = 0.1;

      if (field === 'password' && status !== 'success') {
        if (!peeking) {
          // Hide password -> Both stubby arms swing smoothly up & inward over eyes!
          lArmRotX = -2.28;
          lArmRotZ = -0.58;
          lArmPosZ = 0.46;

          rArmRotX = -2.28;
          rArmRotZ = 0.58;
          rArmPosZ = 0.46;
        } else {
          // Seeing password with ONE eye -> Left arm stays over left eye, Right arm drops!
          lArmRotX = -2.24;
          lArmRotZ = -0.55;
          lArmPosZ = 0.45;

          rArmRotX = -0.25;
          rArmRotZ = 0.35;
          rArmPosZ = 0.16;
        }
      } else if (status === 'success') {
        // Happy wave!
        rArmRotX = -2.4;
        rArmRotZ = 0.45 + Math.sin(elapsed * 10) * 0.3;
        rArmPosZ = 0.22;

        lArmRotX = -2.4;
        lArmRotZ = -0.45 - Math.sin(elapsed * 10) * 0.3;
        lArmPosZ = 0.22;
      }

      const armSmooth = 1 - Math.exp(-10 * dt);
      leftArmPivot.rotation.x = lerp(leftArmPivot.rotation.x, lArmRotX, armSmooth);
      leftArmPivot.rotation.z = lerp(leftArmPivot.rotation.z, lArmRotZ, armSmooth);
      leftArmPivot.position.z = lerp(leftArmPivot.position.z, lArmPosZ, armSmooth);

      rightArmPivot.rotation.x = lerp(rightArmPivot.rotation.x, rArmRotX, armSmooth);
      rightArmPivot.rotation.z = lerp(rightArmPivot.rotation.z, rArmRotZ, armSmooth);
      rightArmPivot.position.z = lerp(rightArmPivot.position.z, rArmPosZ, armSmooth);

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      envRT.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full min-h-[190px] select-none touch-pan-y"
      aria-label="Interactive 3D blob buddy responding to login inputs"
    />
  );
}
