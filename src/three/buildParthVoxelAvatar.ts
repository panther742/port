import * as THREE from 'three';
import type { MinecraftTextureSet } from './minecraftTextures';

export interface ParthVoxelRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  shadowDisc: THREE.Mesh;
  dispose: () => void;
}

/**
 * Builds an authentic classic Minecraft player character (Steve/Alex proportions)
 * styled directly after Parth's uploaded photo (side-swept black hair, mustache,
 * olive/forest green collared button-down shirt with white emblem) holding a
 * 3D voxel Diamond Pickaxe, pivoted bottom-center at y = 0.
 */
export function buildParthVoxelAvatar(textures: MinecraftTextureSet): ParthVoxelRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const root = new THREE.Group();
  root.name = 'ParthMinecraftSkin';

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16161a,
      roughness: 0.84,
      metalness: 0.04,
    })
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc98f68,
      roughness: 0.74,
      metalness: 0.02,
    })
  );
  const shirtFrontMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parthShirtFront,
      roughness: 0.85,
      metalness: 0.03,
    })
  );
  const shirtSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parthShirtSide,
      roughness: 0.86,
      metalness: 0.03,
    })
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222936,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x191b1e,
      roughness: 0.55,
      metalness: 0.08,
    })
  );
  const stickMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7b532c,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const diamondMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4aedd9,
      emissive: 0x1e8f84,
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.65,
    })
  );

  // Classic Minecraft Legs (0.25 x 0.72 x 0.25, boots flush at y = 0)
  const legGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.58, 0.24));
  const shoeGeo = trackGeo(new THREE.BoxGeometry(0.25, 0.14, 0.27));

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.13, 0.72, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.y = -0.29;
  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.65, 0.01);
  leftShoe.castShadow = true;
  leftLegPivot.add(leftLeg, leftShoe);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.13, 0.72, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.y = -0.29;
  rightLeg.castShadow = true;
  rightLeg.receiveShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.65, 0.01);
  rightShoe.castShadow = true;
  rightLegPivot.add(rightLeg, rightShoe);

  bodyPivot.add(leftLegPivot, rightLegPivot);

  // Classic Minecraft Torso (olive/forest green button-down shirt)
  const torsoGeo = trackGeo(new THREE.BoxGeometry(0.52, 0.72, 0.26));
  const torso = new THREE.Mesh(torsoGeo, [
    shirtSideMat,
    shirtSideMat,
    shirtSideMat,
    shirtSideMat,
    shirtFrontMat,
    shirtSideMat,
  ]);
  torso.position.y = 1.08;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Subtle folded shirt collar detail
  const collarGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.28));
  const leftCollar = new THREE.Mesh(collarGeo, shirtSideMat);
  leftCollar.position.set(-0.14, 1.44, 0.01);
  leftCollar.rotation.z = -0.15;
  const rightCollar = new THREE.Mesh(collarGeo, shirtSideMat);
  rightCollar.position.set(0.14, 1.44, 0.01);
  rightCollar.rotation.z = 0.15;
  bodyPivot.add(leftCollar, rightCollar);

  // Right Arm (waves hello)
  const sleeveGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.52, 0.22));
  const handGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.18, 0.2));

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.37, 1.38, 0);
  const rightSleeve = new THREE.Mesh(sleeveGeo, shirtSideMat);
  rightSleeve.position.y = -0.24;
  rightSleeve.castShadow = true;
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.y = -0.57;
  rightHand.castShadow = true;
  rightArmPivot.add(rightSleeve, rightHand);
  bodyPivot.add(rightArmPivot);

  // Left Arm holding a real 3D Minecraft Diamond Pickaxe!
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.37, 1.38, 0);
  const leftSleeve = new THREE.Mesh(sleeveGeo, shirtSideMat);
  leftSleeve.position.y = -0.24;
  leftSleeve.castShadow = true;
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.y = -0.57;
  leftHand.castShadow = true;

  // Composite Voxel Diamond Pickaxe attached to left hand
  const pickaxeGroup = new THREE.Group();
  pickaxeGroup.position.set(0, -0.56, 0.16);
  pickaxeGroup.rotation.x = 0.72;
  const handle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.62, 0.07)), stickMat);
  handle.position.y = 0.22;
  handle.castShadow = true;
  const headCenter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.09, 0.09)), diamondMat);
  headCenter.position.set(0, 0.5, 0);
  headCenter.castShadow = true;
  const headLeftTip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.08)), diamondMat);
  headLeftTip.position.set(-0.2, 0.43, 0);
  const headRightTip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.08)),
    diamondMat
  );
  headRightTip.position.set(0.2, 0.43, 0);
  pickaxeGroup.add(handle, headCenter, headLeftTip, headRightTip);

  leftArmPivot.add(leftSleeve, leftHand, pickaxeGroup);
  bodyPivot.add(leftArmPivot);

  // Classic Minecraft 8x8 Cube Head (0.52 x 0.52 x 0.52) with 3D outer hair layer
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.44, 0);

  const faceMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parthFace,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  const hairSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parthHairSide,
      roughness: 0.85,
      metalness: 0.03,
    })
  );
  const hairBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.parthHairBack,
      roughness: 0.85,
      metalness: 0.03,
    })
  );

  const headMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.52, 0.52)), [
    hairSideMat,
    hairSideMat,
    hairMat,
    skinMat,
    faceMat,
    hairBackMat,
  ]);
  headMesh.position.y = 0.26;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Authentic Minecraft 2nd-layer hair cap with subtle side-swept bangs
  const hairCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.12, 0.56)), hairMat);
  hairCap.position.set(0, 0.52, 0);
  hairCap.castShadow = true;
  const hairFringe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.09, 0.06)), hairMat);
  hairFringe.position.set(-0.12, 0.43, 0.27);
  headGroup.add(hairCap, hairFringe);

  bodyPivot.add(headGroup);

  // Grounding contact shadow disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    })
  );
  const shadowDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.58, 20)), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.018;
  root.add(shadowDisc);

  return {
    root,
    bodyPivot,
    headGroup,
    rightArmPivot,
    leftArmPivot,
    leftLegPivot,
    rightLegPivot,
    shadowDisc,
    dispose: () => {
      shadowTex.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
