import * as THREE from 'three';

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function makePixelCanvas(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx, size);
  return canvas;
}

function toVoxelTexture(
  canvas: HTMLCanvasElement,
  isColor = true,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export interface MinecraftTextureSet {
  grassTop: THREE.CanvasTexture;
  grassSide: THREE.CanvasTexture;
  dirt: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  cobblestone: THREE.CanvasTexture;
  deepslate: THREE.CanvasTexture;
  goldOre: THREE.CanvasTexture;
  goldBlock: THREE.CanvasTexture;
  diamondOre: THREE.CanvasTexture;
  oakLogSide: THREE.CanvasTexture;
  oakLogTop: THREE.CanvasTexture;
  oakLeaves: THREE.CanvasTexture;
  oakPlanks: THREE.CanvasTexture;
  craftingTop: THREE.CanvasTexture;
  craftingSide: THREE.CanvasTexture;
  furnaceFront: THREE.CanvasTexture;
  chestFront: THREE.CanvasTexture;
  chestTop: THREE.CanvasTexture;
  glowstone: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  poppy: THREE.CanvasTexture;
  dandelion: THREE.CanvasTexture;
  tallGrass: THREE.CanvasTexture;
  parthFace: THREE.CanvasTexture;
  parthHairSide: THREE.CanvasTexture;
  parthHairBack: THREE.CanvasTexture;
  parthShirtFront: THREE.CanvasTexture;
  parthShirtSide: THREE.CanvasTexture;
  bumpPixel: THREE.CanvasTexture;
  dispose: () => void;
}

export function createMinecraftTextures(): MinecraftTextureSet {
  const textures: THREE.CanvasTexture[] = [];
  const track = (canvas: HTMLCanvasElement, isColor = true, repeat = false) => {
    const tex = toVoxelTexture(canvas, isColor, repeat);
    textures.push(tex);
    return tex;
  };

  // Authentic Minecraft Plains Grass Top
  const grassTop = track(
    makePixelCanvas(16, (ctx) => {
      const greens = ['#63B038', '#56A22F', '#72BE45', '#4E9429', '#6BB83E'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = greens[Math.floor(hash2d(x, y, 1) * greens.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Classic Minecraft Dirt with pebble flecks
  const dirt = track(
    makePixelCanvas(16, (ctx) => {
      const browns = ['#866043', '#79553A', '#946B4B', '#6A4931', '#8E6647'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = hash2d(x, y, 2);
          ctx.fillStyle = r > 0.92 ? '#6D6E70' : browns[Math.floor(r * browns.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Classic Minecraft Grass Side with iconic stepped grass rim
  const grassSide = track(
    makePixelCanvas(16, (ctx) => {
      const browns = ['#866043', '#79553A', '#946B4B', '#6A4931'];
      const greens = ['#63B038', '#56A22F', '#72BE45', '#4C8F28'];
      const overhangPattern = [4, 5, 3, 4, 6, 4, 3, 5, 4, 3, 5, 6, 4, 3, 5, 4];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const cut = overhangPattern[x];
          if (y < cut) {
            ctx.fillStyle =
              y === cut - 1
                ? '#458323'
                : greens[Math.floor(hash2d(x, y, 4) * greens.length)];
          } else {
            ctx.fillStyle = browns[Math.floor(hash2d(x, y, 5) * browns.length)];
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Classic Minecraft Stone
  const stone = track(
    makePixelCanvas(16, (ctx) => {
      const grays = ['#7D8285', '#707578', '#8B9093', '#64696C', '#93989B'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const strata = y % 4 === 0 && hash2d(x, y, 60) > 0.45 ? 3 : 0;
          const idx = Math.floor(hash2d(x, y, 6) * grays.length);
          ctx.fillStyle = grays[(idx + strata) % grays.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Classic Minecraft Cobblestone (chunky interlocking cobbles)
  const cobblestone = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#4B4F52';
      ctx.fillRect(0, 0, 16, 16);
      const cobbles: [number, number, number, number, string, string][] = [
        [0, 0, 7, 5, '#8A8F93', '#6E7377'],
        [8, 0, 8, 4, '#7C8185', '#61666A'],
        [0, 6, 5, 5, '#7E8387', '#63686C'],
        [6, 5, 6, 6, '#909599', '#73787C'],
        [13, 5, 3, 6, '#82878B', '#676C70'],
        [0, 12, 8, 4, '#888D91', '#6B7074'],
        [9, 12, 7, 4, '#797E82', '#5E6367'],
      ];
      cobbles.forEach(([x, y, w, h, light, mid]) => {
        ctx.fillStyle = mid;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = light;
        ctx.fillRect(x, y, w - 1, 1);
        ctx.fillRect(x, y, 1, h - 1);
      });
    })
  );

  // Deepslate
  const deepslate = track(
    makePixelCanvas(16, (ctx) => {
      const slate = ['#444A4F', '#393E42', '#50565B', '#303438'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const stripe = y % 4 === 0 ? 1 : 0;
          const idx = Math.floor(hash2d(x, y, 7) * slate.length);
          ctx.fillStyle = slate[(idx + stripe) % slate.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Gold Ore
  const goldOre = track(
    makePixelCanvas(16, (ctx) => {
      const grays = ['#767B7F', '#686D71', '#84898D', '#5D6266'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = grays[Math.floor(hash2d(x, y, 8) * grays.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      const nuggets = [
        [2, 3], [3, 3], [4, 3], [3, 4], [10, 4], [11, 4], [11, 5],
        [5, 9], [6, 9], [6, 10], [7, 10], [11, 11], [12, 11], [12, 12],
      ];
      nuggets.forEach(([gx, gy], i) => {
        ctx.fillStyle = i % 3 === 0 ? '#FFF29C' : '#F5B000';
        ctx.fillRect(gx, gy, 1, 1);
      });
    })
  );

  // Classic Minecraft Gold Block
  const goldBlock = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#F5B000';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#FFF08A';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillStyle = '#C47F00';
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(14, 0, 2, 16);
      for (let y = 2; y < 14; y++) {
        for (let x = 2; x < 14; x++) {
          const r = hash2d(x, y, 11);
          ctx.fillStyle = r > 0.72 ? '#FFE066' : r > 0.35 ? '#F5B000' : '#E09600';
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#FFF9C4';
      ctx.fillRect(3, 3, 4, 2);
      ctx.fillRect(3, 5, 2, 2);
    })
  );

  // Classic Minecraft Diamond Ore
  const diamondOre = track(
    makePixelCanvas(16, (ctx) => {
      const grays = ['#74797D', '#666B6F', '#82878B', '#5C6165'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = grays[Math.floor(hash2d(x, y, 12) * grays.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      const gems = [
        [3, 3], [4, 3], [4, 4], [10, 3], [11, 3], [11, 4], [12, 4],
        [5, 9], [6, 9], [6, 10], [11, 10], [12, 10], [12, 11], [3, 12], [4, 12],
      ];
      gems.forEach(([gx, gy], i) => {
        ctx.fillStyle = i % 2 === 0 ? '#4AEDD9' : '#B8FFF7';
        ctx.fillRect(gx, gy, 1, 1);
      });
    })
  );

  // Oak Log Side
  const oakLogSide = track(
    makePixelCanvas(16, (ctx) => {
      const bark = ['#6B5133', '#5C4429', '#795D3B', '#4B3721'];
      for (let x = 0; x < 16; x++) {
        for (let y = 0; y < 16; y++) {
          const streak = x % 3 === 0 ? 1 : 0;
          ctx.fillStyle =
            bark[(Math.floor(hash2d(x, y, 15) * bark.length) + streak) % bark.length];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Oak Log Top
  const oakLogTop = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#5D452A';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#B8945F';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#9C7847';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#C7A46E';
      ctx.fillRect(6, 6, 4, 4);
    })
  );

  // Oak Leaves (vibrant pixel canopy)
  const oakLeaves = track(
    makePixelCanvas(16, (ctx) => {
      const leaf = ['#498E2E', '#3A7723', '#5AA33B', '#2F651C', '#67B344'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = leaf[Math.floor(hash2d(x, y, 19) * leaf.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Classic Minecraft Oak Planks
  const oakPlanks = track(
    makePixelCanvas(16, (ctx) => {
      const woods = ['#AF8A54', '#A27E4B', '#BD965E', '#967242'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (y % 4 === 0) {
            ctx.fillStyle = '#6E502B';
          } else {
            ctx.fillStyle = woods[Math.floor(hash2d(x, y, 21) * woods.length)];
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#6E502B';
      ctx.fillRect(7, 0, 1, 4);
      ctx.fillRect(13, 4, 1, 4);
      ctx.fillRect(4, 8, 1, 4);
      ctx.fillRect(10, 12, 1, 4);
    })
  );

  // Crafting Table Top
  const craftingTop = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#9A6F40';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#5E3D1E';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = '#C49560';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#402811';
      ctx.fillRect(2, 6, 12, 1);
      ctx.fillRect(2, 10, 12, 1);
      ctx.fillRect(6, 2, 1, 12);
      ctx.fillRect(10, 2, 1, 12);
    })
  );

  // Crafting Table Side
  const craftingSide = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#A87D4B';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#6B4823';
      ctx.fillRect(0, 0, 16, 3);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      // Classic saw & hammer tool graphics
      ctx.fillStyle = '#D6DCE0';
      ctx.fillRect(4, 5, 2, 7);
      ctx.fillRect(3, 5, 4, 2);
      ctx.fillStyle = '#3B3F44';
      ctx.fillRect(10, 5, 2, 7);
      ctx.fillStyle = '#F5B000';
      ctx.fillRect(9, 10, 4, 2);
    })
  );

  // Lit Minecraft Furnace Front
  const furnaceFront = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#73787C';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#575B5E';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      // Top intake vent
      ctx.fillStyle = '#252729';
      ctx.fillRect(3, 3, 10, 4);
      // Bottom glowing coal mouth
      ctx.fillStyle = '#221814';
      ctx.fillRect(3, 9, 10, 5);
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(4, 11, 8, 3);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(5, 12, 6, 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(7, 12, 2, 1);
    })
  );

  // Classic Minecraft Oak Chest Front
  const chestFront = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#9D6C34';
      ctx.fillRect(0, 0, 16, 16);
      // Dark oak border trim
      ctx.fillStyle = '#3B2611';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      // Lid split seam
      ctx.fillRect(0, 5, 16, 2);
      // Wood highlights
      ctx.fillStyle = '#BA8644';
      ctx.fillRect(2, 2, 12, 3);
      ctx.fillRect(2, 7, 12, 7);
      // Iconic silver iron latch
      ctx.fillStyle = '#D4D9DD';
      ctx.fillRect(7, 4, 2, 4);
      ctx.fillStyle = '#6E7478';
      ctx.fillRect(7, 7, 2, 1);
    })
  );

  const chestTop = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#B37E3E';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#3B2611';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
    })
  );

  // Glowstone
  const glowstone = track(
    makePixelCanvas(16, (ctx) => {
      const tones = ['#FDE047', '#F59E0B', '#FEF9C3', '#D97706', '#92400E'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = tones[Math.floor(hash2d(x, y, 29) * tones.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    })
  );

  // Classic Minecraft Sparkling Water (tileable & scrollable)
  const water = track(
    makePixelCanvas(16, (ctx) => {
      const blues = ['#2B7DE9', '#2570D4', '#388EF5', '#1F63BF', '#5AA9FA'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const ripple = (x + y * 2) % 6 === 0 ? 4 : Math.floor(hash2d(x, y, 33) * 4);
          ctx.fillStyle = blues[ripple];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    true,
    true
  );

  // Classic Minecraft Red Poppy sprite (transparent alpha)
  const poppy = track(
    makePixelCanvas(16, (ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      // Stem
      ctx.fillStyle = '#3B8A26';
      ctx.fillRect(7, 8, 2, 8);
      ctx.fillRect(5, 11, 2, 2);
      ctx.fillRect(9, 10, 2, 2);
      // Red petals
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(5, 4, 6, 4);
      ctx.fillRect(6, 3, 4, 6);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(6, 4, 2, 2);
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(7, 5, 2, 2);
    })
  );

  // Classic Minecraft Yellow Dandelion sprite
  const dandelion = track(
    makePixelCanvas(16, (ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.fillStyle = '#48982E';
      ctx.fillRect(7, 9, 2, 7);
      ctx.fillRect(5, 12, 2, 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(5, 5, 6, 4);
      ctx.fillRect(6, 4, 4, 6);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(6, 5, 2, 2);
    })
  );

  // Minecraft Tall Grass sprite
  const tallGrass = track(
    makePixelCanvas(16, (ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      const greens = ['#4E9E2D', '#5FB239', '#3D8221'];
      const blades = [
        [2, 9, 2, 7],
        [5, 6, 2, 10],
        [8, 7, 2, 9],
        [11, 5, 2, 11],
        [13, 10, 2, 6],
      ];
      blades.forEach(([x, y, w, h], i) => {
        ctx.fillStyle = greens[i % greens.length];
        ctx.fillRect(x, y, w, h);
      });
    })
  );

  // Parth Real-Photo Classic 8x8 Minecraft Skin Face (scaled cleanly on 16x16 canvas)
  // Matches /assets/aistudio/image_8b048172.png: side-swept black hair, warm brown eyes, neat mustache
  const parthFace = track(
    makePixelCanvas(16, (ctx) => {
      // Warm skin base
      ctx.fillStyle = '#C98F68';
      ctx.fillRect(0, 0, 16, 16);
      // Subtle cheek & chin Minecraft shading
      ctx.fillStyle = '#BC8059';
      ctx.fillRect(0, 10, 2, 6);
      ctx.fillRect(14, 10, 2, 6);
      ctx.fillRect(6, 9, 4, 2); // nose bridge

      // Side-swept black hair fringe matching uploaded photo
      ctx.fillStyle = '#151518';
      ctx.fillRect(0, 0, 16, 4);
      ctx.fillRect(0, 4, 6, 2); // side sweep
      ctx.fillRect(14, 4, 2, 3);
      ctx.fillRect(0, 6, 2, 2);
      ctx.fillStyle = '#25262C';
      ctx.fillRect(4, 1, 5, 2);
      ctx.fillRect(11, 1, 3, 2);

      // Eyebrows
      ctx.fillStyle = '#1B1A1E';
      ctx.fillRect(2, 6, 4, 1);
      ctx.fillRect(10, 6, 4, 1);

      // Classic Minecraft Steve-style expressive pixel eyes (white sclera + dark brown iris)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2, 8, 2, 2);
      ctx.fillRect(12, 8, 2, 2);
      ctx.fillStyle = '#2A1B14';
      ctx.fillRect(4, 8, 2, 2);
      ctx.fillRect(10, 8, 2, 2);

      // Neat dark mustache matching Parth's real photo
      ctx.fillStyle = '#1E1A18';
      ctx.fillRect(5, 11, 6, 2);
      // Friendly mouth line below mustache
      ctx.fillStyle = '#9E6147';
      ctx.fillRect(6, 13, 4, 1);
    })
  );

  // Parth Hair Side
  const parthHairSide = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#17171B';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#232429';
      ctx.fillRect(2, 2, 6, 3);
      ctx.fillRect(9, 4, 5, 2);
      // Skin ear/jaw area
      ctx.fillStyle = '#C98F68';
      ctx.fillRect(4, 8, 8, 8);
      ctx.fillStyle = '#17171B';
      ctx.fillRect(0, 6, 4, 6);
    })
  );

  // Parth Hair Back
  const parthHairBack = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#17171B';
      ctx.fillRect(0, 0, 16, 13);
      ctx.fillStyle = '#232429';
      ctx.fillRect(3, 3, 4, 3);
      ctx.fillRect(9, 5, 4, 2);
      ctx.fillStyle = '#BC8059';
      ctx.fillRect(0, 13, 16, 3);
    })
  );

  // Parth Dark Olive/Forest Green Collared Button-Down Shirt Front (matches uploaded photo!)
  const parthShirtFront = track(
    makePixelCanvas(16, (ctx) => {
      // Forest olive green fabric base
      ctx.fillStyle = '#2F412A';
      ctx.fillRect(0, 0, 16, 16);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (hash2d(x, y, 51) > 0.7) {
            ctx.fillStyle = '#384C32';
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      // Open shirt collar & skin V-neck
      ctx.fillStyle = '#C98F68';
      ctx.fillRect(6, 0, 4, 2);
      ctx.fillStyle = '#1F2C1C';
      ctx.fillRect(4, 0, 2, 3);
      ctx.fillRect(10, 0, 2, 3);

      // Center button placket & dark buttons
      ctx.fillStyle = '#243320';
      ctx.fillRect(7, 2, 2, 14);
      ctx.fillStyle = '#161E14';
      ctx.fillRect(7, 4, 2, 1);
      ctx.fillRect(7, 8, 2, 1);
      ctx.fillRect(7, 12, 2, 1);

      // Left chest pocket with iconic tiny white pixel stag/antler emblem from Parth's photo!
      ctx.fillStyle = '#273623';
      ctx.fillRect(10, 5, 4, 5);
      ctx.fillStyle = '#E5ECE2';
      ctx.fillRect(11, 6, 1, 1);
      ctx.fillRect(13, 6, 1, 1);
      ctx.fillRect(12, 7, 1, 2);
    })
  );

  // Parth Dark Olive Shirt Side/Sleeves
  const parthShirtSide = track(
    makePixelCanvas(16, (ctx) => {
      ctx.fillStyle = '#2E3F29';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#364A30';
      ctx.fillRect(2, 2, 12, 12);
    })
  );

  // Subtle pixel relief bump map
  const bumpPixel = track(
    makePixelCanvas(16, (ctx) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const v = Math.floor(115 + hash2d(x, y, 77) * 85);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }),
    false
  );

  return {
    grassTop,
    grassSide,
    dirt,
    stone,
    cobblestone,
    deepslate,
    goldOre,
    goldBlock,
    diamondOre,
    oakLogSide,
    oakLogTop,
    oakLeaves,
    oakPlanks,
    craftingTop,
    craftingSide,
    furnaceFront,
    chestFront,
    chestTop,
    glowstone,
    water,
    poppy,
    dandelion,
    tallGrass,
    parthFace,
    parthHairSide,
    parthHairBack,
    parthShirtFront,
    parthShirtSide,
    bumpPixel,
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}
