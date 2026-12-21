import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCustomVoxel,
  calculateXpSegments,
  canPlaceCustomVoxel,
  CRAFTING_RECIPES,
  getCraftingRecipeForSpec,
  getNextWorldTime,
  isWithinBuildBounds,
  removeCustomVoxelByKey,
  voxelKey,
  WORLD_BUILD_BOUNDS,
} from './minecraftWorld';

test('voxelKey normalizes integer grid coordinates', () => {
  assert.equal(voxelKey(1.2, 2.8, -0.9), '1,3,-1');
});

test('custom voxel placement enforces island bounds, reserved tiles, and duplicate prevention', () => {
  assert.equal(isWithinBuildBounds(1, 1, 2), true);
  assert.equal(isWithinBuildBounds(9, 1, 0), false);
  assert.equal(isWithinBuildBounds(0, 0, 0), false);

  // Reserved coordinate (Parth character standing spot at 0,1,0) cannot be overwritten
  assert.equal(canPlaceCustomVoxel(0, 1, 0, []), false);

  // Valid coordinate succeeds and prevents duplicates
  const placed = addCustomVoxel([], 1, 1, 2, 'gold');
  assert.equal(placed.length, 1);
  assert.equal(placed[0].type, 'gold');
  assert.equal(canPlaceCustomVoxel(1, 1, 2, placed), false);

  const removed = removeCustomVoxelByKey(placed, placed[0].key);
  assert.equal(removed.length, 0);
});

test('world time preset cycles cleanly through day, sunset, and night', () => {
  assert.equal(getNextWorldTime('day'), 'sunset');
  assert.equal(getNextWorldTime('sunset'), 'night');
  assert.equal(getNextWorldTime('night'), 'day');
});

test('XP bar segment math maps CorelDRAW 99% and Photoshop 50% accurately', () => {
  assert.equal(calculateXpSegments(99, 10), 10);
  assert.equal(calculateXpSegments(50, 10), 5);
  assert.equal(calculateXpSegments(0, 10), 0);
  assert.equal(calculateXpSegments(150, 10), 10);
});

test('all 5 resume specializations have valid 3x3 crafting recipes and block limit is positive', () => {
  assert.equal(CRAFTING_RECIPES.length, 5);
  for (const recipe of CRAFTING_RECIPES) {
    assert.equal(recipe.grid.length, 9);
    const resolved = getCraftingRecipeForSpec(recipe.specializationId);
    assert.equal(resolved.title, recipe.title);
  }
  assert.ok(WORLD_BUILD_BOUNDS.maxCustomBlocks >= 20);
});
