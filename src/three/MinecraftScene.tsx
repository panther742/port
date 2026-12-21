import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Hammer,
  Moon,
  Pickaxe,
  RotateCcw,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PANTHER_ASSETS } from '../data/pantherData';
import {
  addCustomVoxel,
  playBlockSound,
  removeCustomVoxelByKey,
  VOXEL_PALETTE,
  WORLD_TIME_CONFIGS,
  type CharacterAnimMode,
  type PlacedVoxelBlock,
  type VoxelBlockType,
  type WorldTimePreset,
} from '../utils/minecraftWorld';
import { createMinecraftTextures } from './minecraftTextures';
import { buildParthVoxelAvatar } from './buildParthVoxelAvatar';

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(8.2, 6.0, 9.8);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0.85, 0);

// Pre-allocated scratch helpers outside animation loop (zero GC churn)
const _targetSky = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _rayMouse = new THREE.Vector2();
const _placePos = new THREE.Vector3();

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

export function MinecraftScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  // Default to iconic bright Minecraft Overworld Daylight!
  const [timePreset, setTimePreset] = useState<WorldTimePreset>('day');
  const [animMode, setAnimMode] = useState<CharacterAnimMode>('wave');
  const [selectedBlock, setSelectedBlock] = useState<VoxelBlockType>('gold');
  const [interactionTool, setInteractionTool] = useState<'place' | 'break'>('place');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [placedBlocks, setPlacedBlocks] = useState<PlacedVoxelBlock[]>([
    { key: '2,1,2', x: 2, y: 1, z: 2, type: 'gold' },
    { key: '-2,1,2', x: -2, y: 1, z: 2, type: 'diamond' },
  ]);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const timeRef = useRef<WorldTimePreset>(timePreset);
  const animRef = useRef<CharacterAnimMode>(animMode);
  const selectedBlockRef = useRef<VoxelBlockType>(selectedBlock);
  const toolRef = useRef<'place' | 'break'>(interactionTool);
  const soundRef = useRef<boolean>(soundEnabled);
  const placedRef = useRef<PlacedVoxelBlock[]>(placedBlocks);
  const resetCameraFnRef = useRef<(() => void) | null>(null);
  const syncBlocksFnRef = useRef<((blocks: PlacedVoxelBlock[]) => void) | null>(null);

  useEffect(() => {
    timeRef.current = timePreset;
  }, [timePreset]);

  useEffect(() => {
    animRef.current = animMode;
  }, [animMode]);

  useEffect(() => {
    selectedBlockRef.current = selectedBlock;
  }, [selectedBlock]);

  useEffect(() => {
    toolRef.current = interactionTool;
  }, [interactionTool]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    placedRef.current = placedBlocks;
    syncBlocksFnRef.current?.(placedBlocks);
  }, [placedBlocks]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialPreset = WORLD_TIME_CONFIGS[timeRef.current];
    scene.background = new THREE.Color(initialPreset.skyHex);
    scene.fog = new THREE.FogExp2(initialPreset.fogHex, 0.024);

    // Mandatory studio environment reflections via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(41, width / height, 0.1, 140);
    camera.position.copy(DEFAULT_CAMERA_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_CAMERA_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5.4;
    controls.maxDistance = 15.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = 0.32;
    controls.update();

    let cameraResetActive = false;
    controls.addEventListener('start', () => {
      cameraResetActive = false;
    });
    resetCameraFnRef.current = () => {
      cameraResetActive = true;
    };

    // Balanced warm sun key light + cool sky/ground hemisphere fill + subtle rim
    const keyLight = new THREE.DirectionalLight(
      initialPreset.keyLightHex,
      initialPreset.keyLightIntensity
    );
    keyLight.position.set(9, 14, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      initialPreset.hemiSkyHex,
      initialPreset.hemiGroundHex,
      initialPreset.hemiIntensity
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffe194, 0.5);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    // Procedural Minecraft Pixel Textures
    const textures = createMinecraftTextures();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    Object.values(textures).forEach((val) => {
      if (val instanceof THREE.Texture) {
        val.anisotropy = maxAniso;
      }
    });

    // Shared Geometries & Materials
    const unitCubeGeo = new THREE.BoxGeometry(1, 1, 1);
    const particleGeo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
    const extraGeos: THREE.BufferGeometry[] = [];
    const extraMats: THREE.Material[] = [];

    const makeStdMat = (opts: THREE.MeshStandardMaterialParameters) => {
      const m = new THREE.MeshStandardMaterial(opts);
      extraMats.push(m);
      return m;
    };

    const grassSideMat = makeStdMat({
      color: 0xffffff,
      map: textures.grassSide,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.02,
      roughness: 0.88,
      metalness: 0.02,
    });
    const grassTopMat = makeStdMat({
      color: 0xffffff,
      map: textures.grassTop,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.02,
      roughness: 0.86,
      metalness: 0.02,
    });
    const dirtMat = makeStdMat({
      color: 0xffffff,
      map: textures.dirt,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.025,
      roughness: 0.92,
      metalness: 0.02,
    });
    const stoneMat = makeStdMat({
      color: 0xffffff,
      map: textures.stone,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.03,
      roughness: 0.84,
      metalness: 0.04,
    });
    const cobbleMat = makeStdMat({
      color: 0xffffff,
      map: textures.cobblestone,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.04,
      roughness: 0.86,
      metalness: 0.04,
    });
    const deepslateMat = makeStdMat({
      color: 0xffffff,
      map: textures.deepslate,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.035,
      roughness: 0.82,
      metalness: 0.06,
    });
    const goldOreMat = makeStdMat({
      color: 0xffffff,
      map: textures.goldOre,
      roughness: 0.5,
      metalness: 0.35,
    });
    const goldBlockMat = makeStdMat({
      color: 0xffffff,
      map: textures.goldBlock,
      roughness: 0.24,
      metalness: 0.78,
    });
    const diamondOreMat = makeStdMat({
      color: 0xffffff,
      map: textures.diamondOre,
      roughness: 0.38,
      metalness: 0.3,
    });
    const oakPlanksMat = makeStdMat({
      color: 0xffffff,
      map: textures.oakPlanks,
      bumpMap: textures.bumpPixel,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.02,
    });
    const oakLogSideMat = makeStdMat({
      color: 0xffffff,
      map: textures.oakLogSide,
      roughness: 0.9,
      metalness: 0.02,
    });
    const oakLogTopMat = makeStdMat({
      color: 0xffffff,
      map: textures.oakLogTop,
      roughness: 0.88,
      metalness: 0.02,
    });
    const oakLeavesMat = makeStdMat({
      color: 0xffffff,
      map: textures.oakLeaves,
      roughness: 0.9,
      metalness: 0.02,
    });
    const craftingTopMat = makeStdMat({
      color: 0xffffff,
      map: textures.craftingTop,
      roughness: 0.78,
      metalness: 0.03,
    });
    const craftingSideMat = makeStdMat({
      color: 0xffffff,
      map: textures.craftingSide,
      roughness: 0.8,
      metalness: 0.03,
    });
    const furnaceFrontMat = makeStdMat({
      color: 0xffffff,
      map: textures.furnaceFront,
      emissive: 0xff6b1a,
      emissiveIntensity: 0.28,
      roughness: 0.75,
      metalness: 0.06,
    });
    const chestFrontMat = makeStdMat({
      color: 0xffffff,
      map: textures.chestFront,
      roughness: 0.78,
      metalness: 0.08,
    });
    const chestTopMat = makeStdMat({
      color: 0xffffff,
      map: textures.chestTop,
      roughness: 0.8,
      metalness: 0.06,
    });
    const glowstoneMat = makeStdMat({
      color: 0xffffff,
      map: textures.glowstone,
      emissive: 0xffb703,
      emissiveIntensity: 0.75,
      roughness: 0.35,
      metalness: 0.08,
    });
    const waterMat = makeStdMat({
      color: 0xffffff,
      map: textures.water,
      transparent: true,
      opacity: 0.84,
      roughness: 0.14,
      metalness: 0.15,
    });

    const grassBoxMats = [
      grassSideMat,
      grassSideMat,
      grassTopMat,
      dirtMat,
      grassSideMat,
      grassSideMat,
    ];
    const oakLogMats = [
      oakLogSideMat,
      oakLogSideMat,
      oakLogTopMat,
      oakLogTopMat,
      oakLogSideMat,
      oakLogSideMat,
    ];
    const craftingMats = [
      craftingSideMat,
      craftingSideMat,
      craftingTopMat,
      oakPlanksMat,
      craftingSideMat,
      craftingSideMat,
    ];
    const furnaceMats = [
      stoneMat,
      stoneMat,
      stoneMat,
      stoneMat,
      furnaceFrontMat,
      stoneMat,
    ];
    const chestMats = [
      chestTopMat,
      chestTopMat,
      chestTopMat,
      chestTopMat,
      chestFrontMat,
      chestTopMat,
    ];

    const getBlockMaterial = (type: VoxelBlockType): THREE.Material | THREE.Material[] => {
      switch (type) {
        case 'grass':
          return grassBoxMats;
        case 'gold':
          return goldBlockMat;
        case 'diamond':
          return diamondOreMat;
        case 'oak_planks':
          return oakPlanksMat;
        case 'crafting_table':
          return craftingMats;
        case 'glowstone':
          return glowstoneMat;
      }
    };

    const islandGroup = new THREE.Group();
    scene.add(islandGroup);
    const interactables: THREE.Object3D[] = [];

    // 1. Main Overworld Grass Platform (7x7 organic floating island top)
    // Carve out x = -3, z = 0 for a sparkling Minecraft water spring!
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 3; z++) {
        if (Math.abs(x) === 3 && Math.abs(z) === 3) continue;
        if (x === -3 && z === 0) continue; // water waterfall cutout
        const isStoneEdge = (x === -2 && z === 0) || (x === -3 && z === 1);
        const block = new THREE.Mesh(
          unitCubeGeo,
          isStoneEdge ? cobbleMat : grassBoxMats
        );
        block.position.set(x, 0, z);
        block.receiveShadow = true;
        block.castShadow = true;
        block.userData = { isBaseBlock: true, gridX: x, gridY: 0, gridZ: z };
        islandGroup.add(block);
        interactables.push(block);
      }
    }

    // 2. Cascading Animated Minecraft Waterfall (spring pool + 4-block vertical waterfall!)
    const waterSpring = new THREE.Mesh(new THREE.BoxGeometry(1, 0.88, 1), waterMat);
    extraGeos.push(waterSpring.geometry);
    waterSpring.position.set(-3, -0.06, 0);
    islandGroup.add(waterSpring);

    const waterfallStream = new THREE.Mesh(new THREE.BoxGeometry(0.72, 4.2, 0.72), waterMat);
    extraGeos.push(waterfallStream.geometry);
    waterfallStream.position.set(-3.18, -2.15, 0);
    islandGroup.add(waterfallStream);

    // 3. Sculpted Tapered Floating Island Underside (Dirt, Cobble, Gold/Diamond Ore, Deepslate Spire)
    const undersideCoords: { x: number; y: number; z: number; mat: THREE.Material }[] = [];
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        if (Math.abs(x) === 2 && Math.abs(z) === 2) continue;
        const isGoldVein = (x === 2 && z === 0) || (x === -1 && z === 2);
        const isDiamondVein = x === 1 && z === -2;
        const isCobble = (x === -2 && z === 0) || (x === 0 && z === 2);
        undersideCoords.push({
          x,
          y: -1,
          z,
          mat: isGoldVein
            ? goldOreMat
            : isDiamondVein
            ? diamondOreMat
            : isCobble
            ? cobbleMat
            : dirtMat,
        });
      }
    }
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        const isGoldVein = x === 1 && z === 1;
        const isDiamondVein = x === -1 && z === 0;
        undersideCoords.push({
          x,
          y: -2,
          z,
          mat: isGoldVein ? goldOreMat : isDiamondVein ? diamondOreMat : stoneMat,
        });
      }
    }
    undersideCoords.push({ x: 0, y: -3, z: 0, mat: deepslateMat });

    undersideCoords.forEach((c) => {
      const m = new THREE.Mesh(unitCubeGeo, c.mat);
      m.position.set(c.x, c.y, c.z);
      m.castShadow = true;
      m.receiveShadow = true;
      islandGroup.add(m);
    });

    // 4. Classic Minecraft Oak Tree (back-left at x = -2, z = -2)
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-2, 0.5, -2);
    for (let ty = 0; ty < 3; ty++) {
      const trunk = new THREE.Mesh(unitCubeGeo, oakLogMats);
      trunk.position.set(0, ty + 0.5, 0);
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      treeGroup.add(trunk);
    }
    const leavesCrown = new THREE.Group();
    leavesCrown.position.set(0, 3.5, 0);
    const leafCoords: [number, number, number][] = [
      [-1, 0, -1], [0, 0, -1], [1, 0, -1],
      [-1, 0, 0], [0, 0, 0], [1, 0, 0],
      [-1, 0, 1], [0, 0, 1], [1, 0, 1],
      [0, 1, -1], [-1, 1, 0], [0, 1, 0], [1, 1, 0], [0, 1, 1],
      [0, 2, 0],
    ];
    leafCoords.forEach(([lx, ly, lz]) => {
      const leaf = new THREE.Mesh(unitCubeGeo, oakLeavesMat);
      leaf.position.set(lx, ly, lz);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      leavesCrown.add(leaf);
    });
    treeGroup.add(leavesCrown);
    islandGroup.add(treeGroup);

    // 5. Real Minecraft Survival Workshop Cluster: Crafting Table + Lit Furnace + Oak Chest!
    const craftingBench = new THREE.Mesh(unitCubeGeo, craftingMats);
    craftingBench.position.set(-2, 1, 1);
    craftingBench.castShadow = true;
    craftingBench.receiveShadow = true;
    islandGroup.add(craftingBench);

    const furnaceBlock = new THREE.Mesh(unitCubeGeo, furnaceMats);
    furnaceBlock.position.set(-1, 1, -2);
    furnaceBlock.castShadow = true;
    furnaceBlock.receiveShadow = true;
    islandGroup.add(furnaceBlock);

    const chestGroup = new THREE.Group();
    chestGroup.position.set(0.15, 0.94, -2.15);
    const chestBody = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.88), chestMats);
    extraGeos.push(chestBody.geometry);
    chestBody.castShadow = true;
    chestBody.receiveShadow = true;
    const chestLatchMat = makeStdMat({ color: 0xd9dee2, roughness: 0.35, metalness: 0.7 });
    const chestLatch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.08), chestLatchMat);
    extraGeos.push(chestLatch.geometry);
    chestLatch.position.set(0, 0.08, 0.45);
    chestGroup.add(chestBody, chestLatch);
    islandGroup.add(chestGroup);

    // 6. Authentic Minecraft Torch on Fence Post + Warm Flickering Flame!
    const torchGroup = new THREE.Group();
    torchGroup.position.set(2, 0.5, 1);
    const fencePost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, 0.24), oakPlanksMat);
    extraGeos.push(fencePost.geometry);
    fencePost.position.y = 0.5;
    fencePost.castShadow = true;

    const torchStickMat = makeStdMat({ color: 0x7b532c, roughness: 0.85, metalness: 0.02 });
    const torchStick = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), torchStickMat);
    extraGeos.push(torchStick.geometry);
    torchStick.position.y = 1.26;
    const torchFlameMat = makeStdMat({
      color: 0xffd166,
      emissive: 0xff8800,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const torchFlame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.16), torchFlameMat);
    extraGeos.push(torchFlame.geometry);
    torchFlame.position.y = 1.56;
    torchGroup.add(fencePost, torchStick, torchFlame);

    const lanternLight = new THREE.PointLight(0xffaa33, initialPreset.lanternIntensity, 11, 1.5);
    lanternLight.position.set(2, 2.35, 1);
    islandGroup.add(torchGroup, lanternLight);

    // 7. Classic Minecraft Crossed-Plane Red Poppies, Yellow Dandelions & Tall Grass!
    const addCrossFoliage = (tex: THREE.CanvasTexture, x: number, z: number, scale = 0.7) => {
      const mat = makeStdMat({
        color: 0xffffff,
        map: tex,
        transparent: true,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        roughness: 0.9,
      });
      const planeGeo = new THREE.PlaneGeometry(scale, scale);
      extraGeos.push(planeGeo);
      const p1 = new THREE.Mesh(planeGeo, mat);
      p1.rotation.y = Math.PI / 4;
      const p2 = new THREE.Mesh(planeGeo, mat);
      p2.rotation.y = -Math.PI / 4;
      const g = new THREE.Group();
      g.position.set(x, 0.5 + scale * 0.48, z);
      g.add(p1, p2);
      islandGroup.add(g);
    };

    addCrossFoliage(textures.poppy, 1.15, 2.1, 0.68);
    addCrossFoliage(textures.dandelion, -1.1, 2.05, 0.64);
    addCrossFoliage(textures.poppy, -2.85, -1.0, 0.66);
    addCrossFoliage(textures.tallGrass, 2.75, 0.05, 0.72);
    addCrossFoliage(textures.tallGrass, -0.8, 1.35, 0.65);
    addCrossFoliage(textures.dandelion, 1.15, -2.8, 0.62);

    // 8. Minecraft Oak-and-Gold Gallery Easel displaying Parth's newly uploaded real photo!
    const easelGroup = new THREE.Group();
    easelGroup.position.set(2.05, 0.5, -1.65);
    easelGroup.rotation.y = -0.52;

    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.82, 0.16), oakPlanksMat);
    extraGeos.push(frameOuter.geometry);
    frameOuter.position.y = 1.22;
    frameOuter.castShadow = true;

    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.64, 0.19), goldBlockMat);
    extraGeos.push(goldTrim.geometry);
    goldTrim.position.y = 1.22;

    const easelBase = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 0.46), oakLogMats);
    extraGeos.push(easelBase.geometry);
    easelBase.position.y = 0.17;
    easelBase.castShadow = true;

    const portraitLoader = new THREE.TextureLoader();
    const portraitTex = portraitLoader.load(PANTHER_ASSETS.parthRealPhoto);
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.anisotropy = maxAniso;

    const portraitMat = makeStdMat({
      color: 0xffffff,
      map: portraitTex,
      roughness: 0.38,
      metalness: 0.04,
    });
    const portraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.48), portraitMat);
    extraGeos.push(portraitPlane.geometry);
    portraitPlane.position.set(0, 1.22, 0.105);

    easelGroup.add(easelBase, frameOuter, goldTrim, portraitPlane);
    islandGroup.add(easelGroup);

    // 9. Parth's Authentic Classic Minecraft Player Skin grounded at center (0, 0.5, 0)
    const parthRig = buildParthVoxelAvatar(textures);
    parthRig.root.position.set(0, 0.5, 0);
    islandGroup.add(parthRig.root);

    // 10. Iconic Blocky Minecraft Sun & Moon + Fluffy Voxel Overworld Clouds!
    const sunMat = makeStdMat({
      color: 0xfff5b8,
      emissive: 0xffd54f,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const sunMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.35), sunMat);
    extraGeos.push(sunMesh.geometry);
    sunMesh.position.set(-7.5, 9.2, -16);
    scene.add(sunMesh);

    const moonMat = makeStdMat({
      color: 0xe6f0ff,
      emissive: 0x9ec5ff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    const moonMesh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 0.3), moonMat);
    extraGeos.push(moonMesh.geometry);
    moonMesh.position.set(7.5, 8.8, -16);
    moonMesh.visible = false;
    scene.add(moonMesh);

    const cloudsGroup = new THREE.Group();
    const cloudMat = makeStdMat({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.9,
    });
    const cloudSpecs: [number, number, number, number, number][] = [
      [-7.5, 6.8, -8.5, 4.2, 2.0],
      [6.2, 7.6, -10.5, 5.0, 2.2],
      [-0.5, 7.2, -13.0, 5.8, 2.4],
      [9.0, 6.4, -5.5, 3.4, 1.8],
    ];
    const cloudMeshes: THREE.Mesh[] = [];
    cloudSpecs.forEach(([cx, cy, cz, cw, cd]) => {
      const cGeo = new THREE.BoxGeometry(cw, 0.52, cd);
      extraGeos.push(cGeo);
      const cm = new THREE.Mesh(cGeo, cloudMat);
      cm.position.set(cx, cy, cz);
      cloudsGroup.add(cm);
      cloudMeshes.push(cm);
    });
    scene.add(cloudsGroup);

    // 11. Starfield Points (visible at Sunset & Night)
    const starPositions = new Float32Array(130 * 3);
    for (let i = 0; i < 130; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.46;
      const r = 30 + Math.random() * 14;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = 4 + r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    extraGeos.push(starGeo);
    const starMat = new THREE.PointsMaterial({
      color: 0xfff6d1,
      size: 0.26,
      transparent: true,
      opacity: initialPreset.starsOpacity,
    });
    extraMats.push(starMat);
    scene.add(new THREE.Points(starGeo, starMat));

    // 12. Custom Placed Voxel Blocks + Particle Bursts
    const customBlocksGroup = new THREE.Group();
    islandGroup.add(customBlocksGroup);
    const customMeshMap = new Map<string, THREE.Mesh>();
    const burstParticles: BurstParticle[] = [];

    const spawnBurst = (pos: THREE.Vector3, colorHex: number) => {
      const pMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.7,
        metalness: 0.15,
      });
      for (let i = 0; i < 7; i++) {
        const pMesh = new THREE.Mesh(particleGeo, pMat);
        pMesh.position.copy(pos);
        islandGroup.add(pMesh);
        burstParticles.push({
          mesh: pMesh,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * 3.2,
            1.6 + Math.random() * 2.4,
            (Math.random() - 0.5) * 3.2
          ),
          life: 0.55 + Math.random() * 0.25,
        });
      }
    };

    const syncPlacedBlocks = (blocks: PlacedVoxelBlock[]) => {
      const nextKeys = new Set(blocks.map((b) => b.key));
      for (const [key, mesh] of customMeshMap.entries()) {
        if (!nextKeys.has(key)) {
          customBlocksGroup.remove(mesh);
          const idx = interactables.indexOf(mesh);
          if (idx !== -1) interactables.splice(idx, 1);
          customMeshMap.delete(key);
        }
      }
      for (const block of blocks) {
        if (!customMeshMap.has(block.key)) {
          const mesh = new THREE.Mesh(unitCubeGeo, getBlockMaterial(block.type));
          mesh.position.set(block.x, block.y, block.z);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.userData = {
            isCustomBlock: true,
            blockKey: block.key,
            blockType: block.type,
            gridX: block.x,
            gridY: block.y,
            gridZ: block.z,
          };
          customBlocksGroup.add(mesh);
          interactables.push(mesh);
          customMeshMap.set(block.key, mesh);
        }
      }
    };

    syncBlocksFnRef.current = syncPlacedBlocks;
    syncPlacedBlocks(placedRef.current);

    // Raycasting click-to-place & break
    const raycaster = new THREE.Raycaster();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);

      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length === 0) return;

      const hit = hits[0];
      const data = hit.object.userData;

      if (toolRef.current === 'break') {
        if (data.isCustomBlock && typeof data.blockKey === 'string') {
          spawnBurst(hit.object.position, 0xf5b000);
          playBlockSound('break', soundRef.current);
          setPlacedBlocks((prev) => removeCustomVoxelByKey(prev, data.blockKey));
        }
        return;
      }

      if (hit.face) {
        _placePos
          .set(data.gridX, data.gridY, data.gridZ)
          .add(hit.face.normal);
        const nx = Math.round(_placePos.x);
        const ny = Math.round(_placePos.y);
        const nz = Math.round(_placePos.z);
        const chosen = selectedBlockRef.current;

        setPlacedBlocks((prev) => {
          const next = addCustomVoxel(prev, nx, ny, nz, chosen);
          if (next.length !== prev.length) {
            const paletteColor =
              VOXEL_PALETTE.find((p) => p.id === chosen)?.swatch ?? '#F5B000';
            spawnBurst(new THREE.Vector3(nx, ny, nz), new THREE.Color(paletteColor).getHex());
            playBlockSound('place', soundRef.current);
          }
          return next;
        });
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nw = Math.max(1, Math.floor(entry.contentRect.width));
      const nh = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    // High-precision performance.now() loop (avoids deprecated THREE.Clock warning)
    let lastTimeMs = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.08);
      lastTimeMs = nowMs;

      if (!reducedMotion) {
        elapsed += dt;
      }

      // Smooth Time-of-Day atmosphere & celestial transition
      const presetKey = timeRef.current;
      const cfg = WORLD_TIME_CONFIGS[presetKey];
      _targetSky.setHex(cfg.skyHex);
      _targetKey.setHex(cfg.keyLightHex);
      _targetHemiSky.setHex(cfg.hemiSkyHex);
      _targetHemiGround.setHex(cfg.hemiGroundHex);

      const dampFactor = 1 - Math.exp(-4.5 * dt);
      (scene.background as THREE.Color).lerp(_targetSky, dampFactor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetSky, dampFactor);
      }
      keyLight.color.lerp(_targetKey, dampFactor);
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        cfg.keyLightIntensity,
        4.5,
        dt
      );
      hemiLight.color.lerp(_targetHemiSky, dampFactor);
      hemiLight.groundColor.lerp(_targetHemiGround, dampFactor);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, cfg.hemiIntensity, 4.5, dt);
      lanternLight.intensity = THREE.MathUtils.damp(
        lanternLight.intensity,
        cfg.lanternIntensity + Math.sin(elapsed * 8) * 0.16,
        6,
        dt
      );
      starMat.opacity = THREE.MathUtils.damp(starMat.opacity, cfg.starsOpacity, 4, dt);

      sunMesh.visible = presetKey !== 'night';
      moonMesh.visible = presetKey === 'night';
      sunMesh.position.y = THREE.MathUtils.damp(
        sunMesh.position.y,
        presetKey === 'sunset' ? 4.4 : 9.2,
        3.5,
        dt
      );

      // Animate cascading waterfall texture scroll!
      textures.water.offset.y = (elapsed * 0.65) % 1;

      if (cameraResetActive) {
        camera.position.lerp(DEFAULT_CAMERA_POS, dampFactor);
        controls.target.lerp(DEFAULT_CAMERA_TARGET, dampFactor);
        if (camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.05) {
          cameraResetActive = false;
        }
      }

      // Subtle floating island bob
      islandGroup.position.y = Math.sin(elapsed * 1.1) * 0.09;
      leavesCrown.rotation.z = Math.sin(elapsed * 1.45) * 0.025;

      // Drifting Minecraft clouds
      cloudMeshes.forEach((cm, i) => {
        cm.position.x += dt * (0.26 + i * 0.05);
        if (cm.position.x > 14) cm.position.x = -14;
      });

      // Parth Minecraft Skin Animations
      const mode = animRef.current;
      let targetRightArmZ = 0.08;
      let targetRightArmX = 0;
      let targetLeftArmZ = -0.1;
      let targetLeftArmX = -0.22;
      let targetBodyY = 0;
      let targetBodyRotY = 0.12;
      let targetHeadRotY = Math.sin(elapsed * 0.9) * 0.16;
      let targetLegSwing = 0;

      if (mode === 'wave') {
        targetRightArmZ = -2.42 + Math.sin(elapsed * 7.0) * 0.3;
        targetRightArmX = -0.2;
        targetLeftArmX = -0.25 + Math.sin(elapsed * 2.2) * 0.08;
        targetBodyY = Math.abs(Math.sin(elapsed * 2.2)) * 0.04;
        targetHeadRotY = Math.sin(elapsed * 1.6) * 0.18;
      } else if (mode === 'jump') {
        const hop = Math.max(0, Math.sin(elapsed * 5.2));
        targetBodyY = hop * 0.58;
        targetRightArmZ = -0.7 - hop * 0.9;
        targetLeftArmZ = 0.6 + hop * 0.75;
        targetLegSwing = hop * 0.35;
      } else if (mode === 'spin') {
        targetBodyRotY = elapsed * 2.6;
        targetRightArmZ = -0.5;
        targetLeftArmZ = 0.5;
        targetBodyY = 0.12 + Math.sin(elapsed * 4.5) * 0.08;
      } else {
        targetBodyY = Math.sin(elapsed * 2) * 0.02;
        targetRightArmZ = 0.08 + Math.sin(elapsed * 2) * 0.05;
        targetLeftArmZ = -0.08 - Math.sin(elapsed * 2) * 0.05;
      }

      parthRig.rightArmPivot.rotation.z = THREE.MathUtils.damp(
        parthRig.rightArmPivot.rotation.z,
        targetRightArmZ,
        9,
        dt
      );
      parthRig.rightArmPivot.rotation.x = THREE.MathUtils.damp(
        parthRig.rightArmPivot.rotation.x,
        targetRightArmX,
        9,
        dt
      );
      parthRig.leftArmPivot.rotation.z = THREE.MathUtils.damp(
        parthRig.leftArmPivot.rotation.z,
        targetLeftArmZ,
        9,
        dt
      );
      parthRig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
        parthRig.leftArmPivot.rotation.x,
        targetLeftArmX,
        9,
        dt
      );
      parthRig.bodyPivot.position.y = THREE.MathUtils.damp(
        parthRig.bodyPivot.position.y,
        targetBodyY,
        10,
        dt
      );
      parthRig.bodyPivot.rotation.y =
        mode === 'spin'
          ? targetBodyRotY
          : THREE.MathUtils.damp(parthRig.bodyPivot.rotation.y, targetBodyRotY, 7, dt);
      parthRig.headGroup.rotation.y = THREE.MathUtils.damp(
        parthRig.headGroup.rotation.y,
        targetHeadRotY,
        6,
        dt
      );
      parthRig.leftLegPivot.rotation.x = THREE.MathUtils.damp(
        parthRig.leftLegPivot.rotation.x,
        targetLegSwing,
        10,
        dt
      );
      parthRig.rightLegPivot.rotation.x = THREE.MathUtils.damp(
        parthRig.rightLegPivot.rotation.x,
        -targetLegSwing,
        10,
        dt
      );

      // Update block break/place burst particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.life -= dt;
        p.vel.y -= 9.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 5;
        p.mesh.rotation.y += dt * 4;
        const scale = Math.max(0.01, p.life * 1.4);
        p.mesh.scale.setScalar(scale);
        if (p.life <= 0) {
          islandGroup.remove(p.mesh);
          (p.mesh.material as THREE.Material).dispose();
          burstParticles.splice(i, 1);
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      parthRig.dispose();
      textures.dispose();
      portraitTex.dispose();
      envTex.dispose();
      unitCubeGeo.dispose();
      particleGeo.dispose();
      extraGeos.forEach((g) => g.dispose());
      extraMats.forEach((m) => m.dispose());
      burstParticles.forEach((p) => {
        islandGroup.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleTimeSelect = (next: WorldTimePreset) => {
    setTimePreset(next);
    playBlockSound('click', soundEnabled);
  };

  const handleAnimSelect = (next: CharacterAnimMode) => {
    setAnimMode(next);
    playBlockSound('xp', soundEnabled);
  };

  return (
    <div
      data-testid="minecraft-3d-viewport"
      data-time={timePreset}
      data-anim={animMode}
      data-tool={interactionTool}
      data-block-count={placedBlocks.length}
      className="relative w-full h-[460px] lg:h-[520px] mc-panel overflow-hidden select-none"
    >
      {/* Dedicated isolated WebGL mount container */}
      {!webglError ? (
        <div
          ref={mountRef}
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D Minecraft Overworld island with Parth skin and waterfall"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#181D19] p-6 text-center">
          <img
            src={PANTHER_ASSETS.parthRealPhoto}
            alt="Parth M Kachhad portrait"
            referrerPolicy="no-referrer"
            className="w-40 h-40 object-cover object-top mb-4 border-2 border-[#F5B000]"
          />
          <p className="font-display text-sm text-[#F5B000]">3D Minecraft World Preview</p>
          <p className="mt-1 text-xs text-[#A4AEA0]">
            WebGL is unavailable on this device. Showing Parth&apos;s portrait.
          </p>
        </div>
      )}

      {/* Minimal Top-Left World Label (solid dark RGBA — no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 px-3 py-1.5 bg-[#0E110E]/90 border-2 border-[#080A08] text-xs font-mono text-[#E7ECE4]">
        <span>Parth&apos;s Minecraft World</span>
        <span className="mx-1.5 text-[#7A8577]" aria-hidden="true">
          ·
        </span>
        <span className="text-[#F5B000] tabular-nums">{placedBlocks.length} placed</span>
      </div>

      {/* Top-Right Sound & Reset Camera Quick Actions */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) playBlockSound('xp', true);
          }}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
          className="mc-btn px-2.5 py-1.5 text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-[#59A832]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[#9EA89A]" />
          )}
          <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            resetCameraFnRef.current?.();
            playBlockSound('click', soundEnabled);
          }}
          aria-label="Reset 3D camera view"
          title="Reset Camera"
          className="mc-btn p-1.5 text-[#E7ECE4] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero central occlusion, solid RGBA) */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 w-[calc(100%-20px)] max-w-[540px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          aria-expanded={dockExpanded}
          className="mc-btn px-3 py-1 text-[11px] font-mono text-[#D5DDD1] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer mb-1"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#F5B000]" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#F5B000]" />
              <span>Show 3D Controls</span>
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="w-full bg-[#121612]/95 border-2 border-[#080A08] p-2.5 space-y-2 shadow-[0_6px_0_rgba(0,0,0,0.45)]">
            {/* Row 1: Lighting & Character Animation */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1" role="group" aria-label="Time of day lighting">
                {(
                  [
                    { id: 'day', label: 'Day', icon: Sun },
                    { id: 'sunset', label: 'Sunset', icon: Sunset },
                    { id: 'night', label: 'Night', icon: Moon },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = timePreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTimeSelect(item.id)}
                      className={`px-2 py-1 text-[11px] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'mc-btn-gold' : 'mc-btn text-[#C9D2C5]'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1" role="group" aria-label="Character animation">
                {(
                  [
                    { id: 'wave', label: 'Wave' },
                    { id: 'jump', label: 'Jump' },
                    { id: 'spin', label: 'Spin' },
                    { id: 'idle', label: 'Idle' },
                  ] as const
                ).map((anim) => (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() => handleAnimSelect(anim.id)}
                    className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      animMode === anim.id ? 'mc-btn-emerald' : 'mc-btn text-[#C9D2C5]'
                    }`}
                  >
                    {anim.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Block Builder Tool & Palette */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setInteractionTool('place');
                    playBlockSound('click', soundEnabled);
                  }}
                  className={`px-2 py-1 text-[11px] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    interactionTool === 'place' ? 'mc-btn-gold' : 'mc-btn text-[#C9D2C5]'
                  }`}
                >
                  <Hammer className="w-3 h-3" />
                  <span>Place Block</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInteractionTool('break');
                    playBlockSound('click', soundEnabled);
                  }}
                  className={`px-2 py-1 text-[11px] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    interactionTool === 'break' ? 'mc-btn-gold' : 'mc-btn text-[#C9D2C5]'
                  }`}
                >
                  <Pickaxe className="w-3 h-3" />
                  <span>Break</span>
                </button>
              </div>

              <div className="flex items-center gap-1" role="group" aria-label="Block material">
                {VOXEL_PALETTE.map((block) => {
                  const active = selectedBlock === block.id;
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => {
                        setSelectedBlock(block.id);
                        setInteractionTool('place');
                        playBlockSound('click', soundEnabled);
                      }}
                      title={block.label}
                      aria-label={`Select ${block.label}`}
                      aria-pressed={active}
                      className={`w-7 h-7 p-1 flex items-center justify-center cursor-pointer transition-transform ${
                        active
                          ? 'bg-[#F5B000]/25 border-2 border-[#F5B000] scale-105'
                          : 'mc-slot hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-full h-full block border border-black/50"
                        style={{
                          background: `linear-gradient(135deg, ${block.swatch} 55%, ${block.accent} 55%)`,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
