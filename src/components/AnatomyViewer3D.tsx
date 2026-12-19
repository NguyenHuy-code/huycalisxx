import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { AnatomyRegion, ExerciseAnimationType } from '../data/types';
import { ANATOMY_LABELS } from '../data/exercises';

interface AnatomyViewer3DProps {
  exerciseName: string;
  primaryMuscles: AnatomyRegion[];
  secondaryMuscles: AnatomyRegion[];
  animationType: ExerciseAnimationType;
  heightClass?: string;
}

type MuscleMeshMap = Record<AnatomyRegion, THREE.Mesh[]>;

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createFloorTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#131d19';
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric calibration circles
    ctx.strokeStyle = 'rgba(182, 243, 107, 0.14)';
    ctx.lineWidth = 2;
    [95, 165, 228].forEach((r) => {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Crosshairs
    ctx.strokeStyle = 'rgba(166, 179, 170, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= size; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function AnatomyViewer3D({
  exerciseName,
  primaryMuscles,
  secondaryMuscles,
  animationType,
  heightClass = 'h-[370px] sm:h-[400px]',
}: AnatomyViewer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    primaryMuscles,
    secondaryMuscles,
    animationType,
    playing,
    cameraPreset: null as null | { pos: [number, number, number]; target: [number, number, number] },
  });

  stateRef.current.primaryMuscles = primaryMuscles;
  stateRef.current.secondaryMuscles = secondaryMuscles;
  stateRef.current.animationType = animationType;
  stateRef.current.playing = playing;

  const muscleMaterialsRef = useRef<Record<AnatomyRegion, THREE.MeshStandardMaterial> | null>(null);
  const equipmentRef = useRef<{
    pullUpRig: THREE.Group;
    dipBars: THREE.Group;
  } | null>(null);

  const applyMuscleColors = (
    primary: AnatomyRegion[],
    secondary: AnatomyRegion[],
  ) => {
    const mats = muscleMaterialsRef.current;
    if (!mats) return;
    (Object.keys(mats) as AnatomyRegion[]).forEach((region) => {
      const mat = mats[region];
      if (primary.includes(region)) {
        mat.color.set('#B6F36B');
        mat.emissive.set('#4D8A1A');
        mat.emissiveIntensity = 0.65;
        mat.roughness = 0.36;
      } else if (secondary.includes(region)) {
        mat.color.set('#42C6A6');
        mat.emissive.set('#145B4D');
        mat.emissiveIntensity = 0.45;
        mat.roughness = 0.48;
      } else {
        mat.color.set('#3A4741');
        mat.emissive.set('#0B120F');
        mat.emissiveIntensity = 0.08;
        mat.roughness = 0.72;
      }
    });
  };

  useEffect(() => {
    applyMuscleColors(primaryMuscles, secondaryMuscles);
    if (equipmentRef.current) {
      const isPull = ['pull_up', 'leg_raise', 'front_lever'].includes(animationType);
      const isBars = ['dip', 'l_sit', 'planche', 'row'].includes(animationType);
      equipmentRef.current.pullUpRig.visible = isPull;
      equipmentRef.current.dipBars.visible = isBars;
    }
  }, [primaryMuscles, secondaryMuscles, animationType]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0E1613');
    scene.fog = new THREE.Fog('#0E1613', 7.5, 16);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(2.35, 1.82, 4.1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => setContextLost(false);
    canvas.addEventListener('webglcontextlost', handleLost);
    canvas.addEventListener('webglcontextrestored', handleRestored);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 1.28, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 7.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const onControlStart = () => {
      stateRef.current.cameraPreset = null;
    };
    controls.addEventListener('start', onControlStart);

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight('#c4ded3', '#16211c', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff2dd', 1.85);
    keyLight.position.set(3.5, 5.5, 4.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -2.8;
      keyLight.shadow.camera.right = 2.8;
      keyLight.shadow.camera.top = 3.6;
      keyLight.shadow.camera.bottom = -1.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#a8f072', 0.95);
    rimLight.position.set(-3.2, 3.0, -3.5);
    scene.add(rimLight);

    // Ground platform with procedural calibration markings
    const floorTex = createFloorTexture(renderer);
    const floorGeo = new THREE.CircleGeometry(3.2, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorTex,
      roughness: 0.85,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const contactShadowGeo = new THREE.CircleGeometry(0.9, 32);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      color: '#000000',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.015;
    scene.add(contactShadow);

    // Equipment: Steel material
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#252f2b',
      metalness: 0.82,
      roughness: 0.28,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: '#121715',
      metalness: 0.1,
      roughness: 0.9,
    });

    // Pull-up rig
    const pullUpRig = new THREE.Group();
    const pillarGeo = new THREE.CylinderGeometry(0.04, 0.045, 2.38, 12);
    [-0.78, 0.78].forEach((x) => {
      const p = new THREE.Mesh(pillarGeo, steelMat);
      p.position.set(x, 1.19, 0);
      p.castShadow = !isSoftwareGl;
      pullUpRig.add(p);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 12), rubberMat);
      foot.position.set(x, 0.03, 0);
      pullUpRig.add(foot);
    });
    const barGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.66, 14);
    barGeo.rotateZ(Math.PI / 2);
    const topBar = new THREE.Mesh(barGeo, steelMat);
    topBar.position.set(0, 2.28, 0);
    pullUpRig.add(topBar);
    scene.add(pullUpRig);

    // Parallel Dip / Low Bars
    const dipBars = new THREE.Group();
    [-0.36, 0.36].forEach((x) => {
      const railGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.1, 12);
      railGeo.rotateX(Math.PI / 2);
      const rail = new THREE.Mesh(railGeo, steelMat);
      rail.position.set(x, 0.95, 0);
      dipBars.add(rail);
      [-0.45, 0.45].forEach((z) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.95, 10), steelMat);
        leg.position.set(x, 0.475, z);
        dipBars.add(leg);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.04, 10), rubberMat);
        cap.position.set(x, 0.02, z);
        dipBars.add(cap);
      });
    });
    scene.add(dipBars);
    equipmentRef.current = { pullUpRig, dipBars };

    // Shared neutral joint & head materials
    const jointMat = new THREE.MeshStandardMaterial({
      color: '#202925',
      roughness: 0.52,
      metalness: 0.25,
    });
    const headMat = new THREE.MeshStandardMaterial({
      color: '#46544e',
      roughness: 0.62,
      metalness: 0.12,
    });

    // Dedicated PBR materials per anatomical region
    const regions: AnatomyRegion[] = [
      'chest', 'lats', 'traps', 'lowerBack', 'delts', 'biceps', 'triceps',
      'forearms', 'abs', 'obliques', 'quads', 'hamstrings', 'glutes', 'calves',
    ];
    const muscleMaterials = {} as Record<AnatomyRegion, THREE.MeshStandardMaterial>;
    regions.forEach((r) => {
      muscleMaterials[r] = new THREE.MeshStandardMaterial({
        color: '#3A4741',
        roughness: 0.72,
        metalness: 0.18,
      });
    });
    muscleMaterialsRef.current = muscleMaterials;

    const muscleMeshes = {} as MuscleMeshMap;
    regions.forEach((r) => {
      muscleMeshes[r] = [];
    });

    const addMuscle = (
      region: AnatomyRegion,
      geo: THREE.BufferGeometry,
      parent: THREE.Object3D,
      pos: [number, number, number],
      scale: [number, number, number] = [1, 1, 1],
      rot: [number, number, number] = [0, 0, 0],
    ) => {
      const m = new THREE.Mesh(geo, muscleMaterials[region]);
      m.position.set(...pos);
      m.scale.set(...scale);
      m.rotation.set(...rot);
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = !isSoftwareGl;
      parent.add(m);
      muscleMeshes[region].push(m);
      return m;
    };

    // Articulated human mannequin hierarchy
    const figureRoot = new THREE.Group();
    scene.add(figureRoot);

    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.96, 0);
    figureRoot.add(pelvis);

    // Sculpted athletic pelvis (eliminates boxy edges and hip gaps)
    const hipCore = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), jointMat);
    hipCore.scale.set(1.06, 0.62, 0.72);
    pelvis.add(hipCore);

    const pelvisBand = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.145, 0.09, 16), jointMat);
    pelvisBand.position.set(0, 0.045, 0);
    pelvisBand.scale.set(1.0, 1.0, 0.74);
    pelvis.add(pelvisBand);

    // Glutes (left/right back)
    const sphereGeo = new THREE.SphereGeometry(0.11, 16, 14);
    addMuscle('glutes', sphereGeo, pelvis, [-0.078, -0.015, -0.068], [0.95, 0.88, 0.85]);
    addMuscle('glutes', sphereGeo, pelvis, [0.078, -0.015, -0.068], [0.95, 0.88, 0.85]);

    // Spine / Torso pivot
    const torso = new THREE.Group();
    torso.position.set(0, 0.08, 0);
    pelvis.add(torso);

    // Tapered athletic torso core (seamless waist to ribcage)
    const coreSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.44, 16), jointMat);
    coreSpine.position.set(0, 0.23, 0);
    coreSpine.scale.set(1.0, 1.0, 0.72);
    torso.add(coreSpine);

    // Collarbone / Upper chest bridge
    const clavicle = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.34, 6, 12), jointMat);
    clavicle.rotation.z = Math.PI / 2;
    clavicle.position.set(0, 0.435, -0.005);
    torso.add(clavicle);

    // Abs (6 rounded sculpted segments)
    const abGeo = new THREE.SphereGeometry(0.048, 12, 10);
    [0.085, 0.168, 0.252].forEach((y) => {
      addMuscle('abs', abGeo, torso, [-0.043, y, 0.095], [0.96, 0.78, 0.56]);
      addMuscle('abs', abGeo, torso, [0.043, y, 0.095], [0.96, 0.78, 0.56]);
    });

    // Obliques
    const obGeo = new THREE.CapsuleGeometry(0.044, 0.145, 6, 10);
    addMuscle('obliques', obGeo, torso, [-0.122, 0.14, 0.015], [0.9, 1, 1.15]);
    addMuscle('obliques', obGeo, torso, [0.122, 0.14, 0.015], [0.9, 1, 1.15]);

    // Chest (Pectorals)
    const pecGeo = new THREE.SphereGeometry(0.105, 16, 12);
    addMuscle('chest', pecGeo, torso, [-0.092, 0.365, 0.075], [1.08, 0.74, 0.56]);
    addMuscle('chest', pecGeo, torso, [0.092, 0.365, 0.075], [1.08, 0.74, 0.56]);

    // Lats (broader V-taper wings visible from both 3/4 front and back)
    const latGeo = new THREE.SphereGeometry(0.128, 16, 14);
    addMuscle('lats', latGeo, torso, [-0.155, 0.305, -0.025], [0.88, 1.38, 0.76], [0, 0, -0.24]);
    addMuscle('lats', latGeo, torso, [0.155, 0.305, -0.025], [0.88, 1.38, 0.76], [0, 0, 0.24]);

    // Lower back
    const lbGeo = new THREE.CapsuleGeometry(0.05, 0.16, 6, 10);
    addMuscle('lowerBack', lbGeo, torso, [-0.052, 0.135, -0.075]);
    addMuscle('lowerBack', lbGeo, torso, [0.052, 0.135, -0.075]);

    // Traps
    const trapGeo = new THREE.SphereGeometry(0.108, 14, 12);
    addMuscle('traps', trapGeo, torso, [-0.082, 0.475, -0.032], [1.05, 0.68, 0.78], [0, 0, 0.35]);
    addMuscle('traps', trapGeo, torso, [0.082, 0.475, -0.032], [1.05, 0.68, 0.78], [0, 0, -0.35]);

    // Neck & Head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.064, 0.11, 12), jointMat);
    neck.position.set(0, 0.515, 0);
    torso.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), headMat);
    head.position.set(0, 0.645, 0.01);
    head.scale.set(0.92, 1.12, 0.98);
    head.castShadow = !isSoftwareGl;
    torso.add(head);

    // Visor brow line to show facing direction clearly
    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.022, 0.03),
      new THREE.MeshStandardMaterial({ color: '#B6F36B', emissive: '#649e23', emissiveIntensity: 0.4, roughness: 0.3 }),
    );
    brow.position.set(0, 0.655, 0.105);
    torso.add(brow);

    // Arms helper (total reach L1 + L2 = 0.30 + 0.28 = 0.58)
    const makeArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.235, 0.435, 0);
      torso.add(shoulder);

      const deltGeo = new THREE.SphereGeometry(0.082, 14, 12);
      addMuscle('delts', deltGeo, shoulder, [0, 0, 0], [1.02, 1.05, 0.98]);

      const upperArmCore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.04, 0.26, 10), jointMat);
      upperArmCore.position.set(0, -0.15, 0);
      shoulder.add(upperArmCore);

      const bicepGeo = new THREE.CapsuleGeometry(0.044, 0.13, 6, 10);
      addMuscle('biceps', bicepGeo, shoulder, [0, -0.145, 0.028]);

      const tricepGeo = new THREE.CapsuleGeometry(0.046, 0.13, 6, 10);
      addMuscle('triceps', tricepGeo, shoulder, [0, -0.145, -0.03]);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.30, 0);
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 10), jointMat);
      elbow.add(elbowJoint);

      const forearmGeo = new THREE.CapsuleGeometry(0.039, 0.20, 6, 10);
      addMuscle('forearms', forearmGeo, elbow, [0, -0.13, 0]);

      // Rounded closed fist grip (centers at y = -0.28)
      const hand = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.068, 12), jointMat);
      hand.rotation.z = Math.PI / 2;
      hand.position.set(0, -0.28, 0);
      elbow.add(hand);

      return { shoulder, elbow };
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Legs helper
    const makeLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.098, -0.035, 0);
      pelvis.add(hip);

      // Seamless hip socket sphere bridging pelvis to thigh
      const hipSocket = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), jointMat);
      hip.add(hipSocket);

      const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.38, 12), jointMat);
      thighCore.position.set(0, -0.22, 0);
      hip.add(thighCore);

      const quadGeo = new THREE.CapsuleGeometry(0.062, 0.22, 6, 10);
      addMuscle('quads', quadGeo, hip, [0, -0.21, 0.032]);

      const hamGeo = new THREE.CapsuleGeometry(0.056, 0.22, 6, 10);
      addMuscle('hamstrings', hamGeo, hip, [0, -0.21, -0.035]);

      const knee = new THREE.Group();
      knee.position.set(0, -0.43, 0);
      hip.add(knee);

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), jointMat);
      knee.add(kneeJoint);

      const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.034, 0.36, 10), jointMat);
      shinCore.position.set(0, -0.20, 0);
      knee.add(shinCore);

      const calfGeo = new THREE.CapsuleGeometry(0.048, 0.18, 6, 10);
      addMuscle('calves', calfGeo, knee, [0, -0.15, -0.025]);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.17), jointMat);
      foot.position.set(0, -0.41, 0.045);
      knee.add(foot);

      return { hip, knee };
    };

    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Apply initial highlight + equipment visibility
    applyMuscleColors(stateRef.current.primaryMuscles, stateRef.current.secondaryMuscles);
    const initType = stateRef.current.animationType;
    pullUpRig.visible = ['pull_up', 'leg_raise', 'front_lever'].includes(initType);
    dipBars.visible = ['dip', 'l_sit', 'planche', 'row'].includes(initType);

    // Reusable scratch vectors (zero GC in loop)
    const _targetPos = new THREE.Vector3();
    const _targetLook = new THREE.Vector3();

    // 2-bone frontal-plane IK helper so hands always grip the bar accurately
    const ARM_L1 = 0.30;
    const ARM_L2 = 0.28;
    const solveArmZ = (side: -1 | 1, shoulderWorldY: number, gripX: number, targetY: number) => {
      const sx = side * 0.235;
      const dx = gripX - sx;
      const dy = targetY - shoulderWorldY;
      const d = Math.max(0.12, Math.min(ARM_L1 + ARM_L2 - 0.004, Math.hypot(dx, dy)));
      const angleToTarget = Math.atan2(dx, -dy);
      const cosA = Math.max(-1, Math.min(1, (ARM_L1 * ARM_L1 + d * d - ARM_L2 * ARM_L2) / (2 * ARM_L1 * d)));
      const cosB = Math.max(-1, Math.min(1, (ARM_L1 * ARM_L1 + ARM_L2 * ARM_L2 - d * d) / (2 * ARM_L1 * ARM_L2)));
      const alpha = Math.acos(cosA);
      const beta = Math.acos(cosB);
      return {
        shoulderZ: angleToTarget + side * alpha,
        elbowZ: -side * (Math.PI - beta),
      };
    };

    const applyPose = (type: ExerciseAnimationType, phase: number) => {
      // Reset base transforms
      figureRoot.position.set(0, 0, 0);
      figureRoot.rotation.set(0, 0, 0);
      pelvis.position.set(0, 0.96, 0);
      pelvis.rotation.set(0, 0, 0);
      torso.rotation.set(0, 0, 0);
      leftArm.shoulder.rotation.set(0, 0, 0.08);
      rightArm.shoulder.rotation.set(0, 0, -0.08);
      leftArm.elbow.rotation.set(0, 0, 0);
      rightArm.elbow.rotation.set(0, 0, 0);
      leftLeg.hip.rotation.set(0, 0, 0);
      rightLeg.hip.rotation.set(0, 0, 0);
      leftLeg.knee.rotation.set(0, 0, 0);
      rightLeg.knee.rotation.set(0, 0, 0);

      const wave = 0.5 - 0.5 * Math.cos(phase); // smooth 0 -> 1 -> 0
      const BAR_Y = 2.28;
      const DIP_Y = 0.95;

      if (type === 'pull_up') {
        // Shoulder baseline in root coords is 0.96 + 0.08 + 0.435 = 1.475
        // Range: hanging (shoulderY = 1.73) -> chin above bar (shoulderY = 2.13)
        const rootY = 0.255 + wave * 0.40;
        const shoulderY = 1.475 + rootY;
        figureRoot.position.set(0, rootY, 0);
        const lIk = solveArmZ(-1, shoulderY, -0.36, BAR_Y);
        const rIk = solveArmZ(1, shoulderY, 0.36, BAR_Y);
        leftArm.shoulder.rotation.set(0, 0, lIk.shoulderZ);
        rightArm.shoulder.rotation.set(0, 0, rIk.shoulderZ);
        leftArm.elbow.rotation.set(0, 0, lIk.elbowZ);
        rightArm.elbow.rotation.set(0, 0, rIk.elbowZ);
        // Subtle hollow-body leg bend
        leftLeg.hip.rotation.set(-0.08, 0, 0.04);
        rightLeg.hip.rotation.set(-0.08, 0, -0.04);
        leftLeg.knee.rotation.set(0.32, 0, 0);
        rightLeg.knee.rotation.set(0.32, 0, 0);
      } else if (type === 'push_up' || type === 'plank') {
        const drop = type === 'plank' ? 0.015 * Math.sin(phase) : wave * 0.2;
        figureRoot.rotation.set(Math.PI / 2 - 0.14, 0, 0);
        figureRoot.position.set(0, 0.44 - drop, 0.56);
        leftArm.shoulder.rotation.set(-1.35 + (type === 'plank' ? 0 : wave * 0.58), 0, -0.22);
        rightArm.shoulder.rotation.set(-1.35 + (type === 'plank' ? 0 : wave * 0.58), 0, 0.22);
        leftArm.elbow.rotation.set(type === 'plank' ? -1.45 : -0.08 - wave * 1.32, 0, 0);
        rightArm.elbow.rotation.set(type === 'plank' ? -1.45 : -0.08 - wave * 1.32, 0, 0);
      } else if (type === 'dip') {
        // Keep hands anchored cleanly onto parallel bars at x = ±0.36, y = 0.95
        const rootY = 0.045 - wave * 0.24;
        const shoulderY = 1.475 + rootY;
        figureRoot.position.set(0, rootY, 0);
        torso.rotation.set(0.14, 0, 0);
        const lIk = solveArmZ(-1, shoulderY, -0.36, DIP_Y);
        const rIk = solveArmZ(1, shoulderY, 0.36, DIP_Y);
        leftArm.shoulder.rotation.set(0, 0, lIk.shoulderZ);
        rightArm.shoulder.rotation.set(0, 0, rIk.shoulderZ);
        leftArm.elbow.rotation.set(0, 0, lIk.elbowZ);
        rightArm.elbow.rotation.set(0, 0, rIk.elbowZ);
        leftLeg.hip.rotation.set(0.15, 0, 0);
        rightLeg.hip.rotation.set(0.15, 0, 0);
        leftLeg.knee.rotation.set(0.65, 0, 0);
        rightLeg.knee.rotation.set(0.65, 0, 0);
      } else if (type === 'row') {
        figureRoot.rotation.set(-1.02, 0, 0);
        figureRoot.position.set(0, 0.48 + wave * 0.28, -0.25);
        leftArm.shoulder.rotation.set(-0.55 - wave * 0.25, 0, 0.24);
        rightArm.shoulder.rotation.set(-0.55 - wave * 0.25, 0, -0.24);
        leftArm.elbow.rotation.set(-wave * 1.25, 0, 0);
        rightArm.elbow.rotation.set(-wave * 1.25, 0, 0);
      } else if (type === 'squat') {
        pelvis.position.set(0, 0.96 - wave * 0.38, 0);
        torso.rotation.set(wave * 0.36, 0, 0);
        leftLeg.hip.rotation.set(-wave * 1.35, 0, 0.1);
        rightLeg.hip.rotation.set(-wave * 1.35, 0, -0.1);
        leftLeg.knee.rotation.set(wave * 1.65, 0, 0);
        rightLeg.knee.rotation.set(wave * 1.65, 0, 0);
        leftArm.shoulder.rotation.set(-wave * 1.25, 0, 0.1);
        rightArm.shoulder.rotation.set(-wave * 1.25, 0, -0.1);
      } else if (type === 'lunge') {
        pelvis.position.set(0, 0.94 - wave * 0.26, 0);
        leftLeg.hip.rotation.set(-0.3 - wave * 0.9, 0, 0);
        leftLeg.knee.rotation.set(0.35 + wave * 1.0, 0, 0);
        rightLeg.hip.rotation.set(0.35 + wave * 0.35, 0, 0);
        rightLeg.knee.rotation.set(0.3 + wave * 1.15, 0, 0);
      } else if (type === 'calf_raise') {
        pelvis.position.set(0, 0.96 + wave * 0.085, 0);
        leftArm.shoulder.rotation.set(-0.18, 0, 0.12);
        rightArm.shoulder.rotation.set(-0.18, 0, -0.12);
      } else if (type === 'pike') {
        figureRoot.position.set(0, 0.45 - wave * 0.14, 0.15);
        pelvis.position.set(0, 0.56, -0.2);
        torso.rotation.set(2.15, 0, 0);
        leftLeg.hip.rotation.set(1.25, 0, 0);
        rightLeg.hip.rotation.set(1.25, 0, 0);
        leftArm.shoulder.rotation.set(-2.35 + wave * 0.35, 0, 0.18);
        rightArm.shoulder.rotation.set(-2.35 + wave * 0.35, 0, -0.18);
        leftArm.elbow.rotation.set(-wave * 1.15, 0, 0);
        rightArm.elbow.rotation.set(-wave * 1.15, 0, 0);
      } else if (type === 'handstand') {
        const sway = Math.sin(phase) * 0.035;
        figureRoot.rotation.set(Math.PI, 0, sway);
        figureRoot.position.set(0, 2.04, 0);
        leftArm.shoulder.rotation.set(-Math.PI, 0, 0.05);
        rightArm.shoulder.rotation.set(-Math.PI, 0, -0.05);
      } else if (type === 'leg_raise') {
        const rootY = 0.255;
        const shoulderY = 1.475 + rootY;
        figureRoot.position.set(0, rootY, 0);
        const lIk = solveArmZ(-1, shoulderY, -0.34, BAR_Y);
        const rIk = solveArmZ(1, shoulderY, 0.34, BAR_Y);
        leftArm.shoulder.rotation.set(0, 0, lIk.shoulderZ);
        rightArm.shoulder.rotation.set(0, 0, rIk.shoulderZ);
        leftArm.elbow.rotation.set(0, 0, lIk.elbowZ);
        rightArm.elbow.rotation.set(0, 0, rIk.elbowZ);
        leftLeg.hip.rotation.set(-wave * 1.55, 0, 0);
        rightLeg.hip.rotation.set(-wave * 1.55, 0, 0);
      } else if (type === 'l_sit') {
        // Hands firmly on parallel bars at x = ±0.36, y = 0.95
        const rootY = 0.045 + Math.sin(phase) * 0.012;
        const shoulderY = 1.475 + rootY;
        figureRoot.position.set(0, rootY, 0);
        const lIk = solveArmZ(-1, shoulderY, -0.36, DIP_Y);
        const rIk = solveArmZ(1, shoulderY, 0.36, DIP_Y);
        leftArm.shoulder.rotation.set(0, 0, lIk.shoulderZ);
        rightArm.shoulder.rotation.set(0, 0, rIk.shoulderZ);
        leftArm.elbow.rotation.set(0, 0, lIk.elbowZ);
        rightArm.elbow.rotation.set(0, 0, rIk.elbowZ);
        leftLeg.hip.rotation.set(-1.55, 0, 0);
        rightLeg.hip.rotation.set(-1.55, 0, 0);
      } else if (type === 'front_lever') {
        // Horizontal body hanging directly beneath the pull-up bar (y = 2.28, z = 0)
        figureRoot.rotation.set(-Math.PI / 2, 0, 0);
        figureRoot.position.set(0, 1.72 + Math.sin(phase) * 0.015, -0.82);
        leftArm.shoulder.rotation.set(-Math.PI / 2, 0, -0.18);
        rightArm.shoulder.rotation.set(-Math.PI / 2, 0, 0.18);
      } else if (type === 'planche') {
        // Horizontal planche supported over parallel bars (y = 0.95)
        figureRoot.rotation.set(Math.PI / 2 - 0.04, 0, 0);
        figureRoot.position.set(0, 1.42 + Math.sin(phase) * 0.015, 0.52);
        leftArm.shoulder.rotation.set(-1.12, 0, -0.16);
        rightArm.shoulder.rotation.set(-1.12, 0, 0.16);
      }
    };

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let phase = 0.6;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (stateRef.current.playing) {
        phase += dt * 2.1;
      }
      applyPose(stateRef.current.animationType, phase);

      const preset = stateRef.current.cameraPreset;
      if (preset) {
        _targetPos.set(...preset.pos);
        _targetLook.set(...preset.target);
        const k = 1 - Math.exp(-8 * dt);
        camera.position.lerp(_targetPos, k);
        controls.target.lerp(_targetLook, k);
        if (camera.position.distanceTo(_targetPos) < 0.03) {
          stateRef.current.cameraPreset = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    applyPose(stateRef.current.animationType, phase);
    tick();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', handleLost);
      canvas.removeEventListener('webglcontextrestored', handleRestored);
      floorTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      renderer.dispose();
    };
  }, []);

  const setPreset = (pos: [number, number, number], target: [number, number, number] = [0, 1.05, 0]) => {
    stateRef.current.cameraPreset = { pos, target };
  };

  if (contextLost) {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#141E19] border border-white/10 flex flex-col items-center justify-center p-6 text-center`}>
        <p className="font-display text-xl font-bold text-white mb-2">Mô hình 3D tạm thời gián đoạn</p>
        <p className="text-sm text-[#A6B3AA] max-w-sm">
          Trình duyệt chưa cấp phát được ngữ cảnh WebGL cho {exerciseName}. Bạn vẫn có thể xem hướng dẫn nhóm cơ chính và kỹ thuật bên cạnh.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden bg-[#0E1613] border border-white/10`}
      data-testid="anatomy-3d-viewport"
      data-animation={animationType}
    >
      {/* Dedicated isolated WebGL mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top minimal overlay (solid rgba, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-3">
        <div className="px-3 py-1.5 rounded-lg bg-[#101815]/90 border border-white/10">
          <p className="text-xs font-medium text-white truncate">
            Mô hình 3D · {exerciseName}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#101815]/90 border border-white/10 text-[11px] text-[#A6B3AA]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#B6F36B] inline-block" />
            Cơ chính
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#42C6A6] inline-block" />
            Cơ phụ
          </span>
        </div>
      </div>

      {/* Unified bottom control dock (solid rgba, zero backdrop-blur over WebGL) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[540px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#101815]/92 border border-white/12">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Tạm dừng chuyển động 3D' : 'Phát chuyển động 3D'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B6F36B] text-[#101815] text-xs font-semibold hover:bg-[#a5e658] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? 'Dừng' : 'Phát'}
        </button>

        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setPreset([0.2, 1.65, 4.1], [0, 1.28, 0])}
            className="px-2.5 py-1.5 rounded-md text-xs text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Trước
          </button>
          <button
            type="button"
            onClick={() => setPreset([0.2, 1.65, -4.1], [0, 1.28, 0])}
            className="px-2.5 py-1.5 rounded-md text-xs text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sau
          </button>
          <button
            type="button"
            onClick={() => setPreset([3.9, 1.7, 0.35], [0, 1.28, 0])}
            className="px-2.5 py-1.5 rounded-md text-xs text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nghiêng
          </button>
          <button
            type="button"
            onClick={() => setPreset([2.35, 1.82, 4.1], [0, 1.28, 0])}
            aria-label="Đặt lại góc nhìn 3D"
            className="p-1.5 rounded-md text-[#A6B3AA] hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Screen-reader anatomical summary */}
      <span className="sr-only">
        Nhóm cơ chính: {primaryMuscles.map((m) => ANATOMY_LABELS[m]).join(', ')}.
        Nhóm cơ phụ: {secondaryMuscles.map((m) => ANATOMY_LABELS[m]).join(', ')}.
      </span>
    </div>
  );
}
