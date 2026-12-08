import Phaser from 'phaser';

const profiles: Record<string, { ambient: number; smoke: number }> = {
  NO01_Puerto: { ambient: 0.19, smoke: 0.72 },
  NO02_Cruce_Caravanas: { ambient: 0.16, smoke: 0.58 },
  NO03_Basilich: { ambient: 0.25, smoke: 0.9 },
  NO04_Suministros: { ambient: 0.23, smoke: 0.84 },
  NO05_Capital_Exterior: { ambient: 0.29, smoke: 1 },
  NO07_Memorial_Sion: { ambient: 0.2, smoke: 0.65 },
  NO08_Frontera_Occidental: { ambient: 0.14, smoke: 0.47 },
  NO09_Delverhold: { ambient: 0.23, smoke: 0.86 },
  NO10_Ironspike: { ambient: 0.27, smoke: 0.95 }
};

const keys = ['noxus-coal-smoke-low', 'noxus-coal-smoke-high'] as const;

// Wrap the noise lattice so the texture repeats without a visible seam.
function noise(x: number, y: number, columns: number, rows: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = Phaser.Math.SmoothStep(x - xi, 0, 1);
  const v = Phaser.Math.SmoothStep(y - yi, 0, 1);
  const value = (a: number, b: number) => {
    const hash = Math.imul((a % columns) + seed, 374761393) ^ Math.imul((b % rows) + 71, 668265263);
    return (Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0) / 4294967295;
  };
  return Phaser.Math.Linear(
    Phaser.Math.Linear(value(xi, yi), value(xi + 1, yi), u),
    Phaser.Math.Linear(value(xi, yi + 1), value(xi + 1, yi + 1), u),
    v
  );
}

function makeSmoke(scene: Phaser.Scene, key: string, seed: number) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, 256, 128);
  if (!texture) return;
  const ctx = texture.context;
  const image = ctx.createImageData(256, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 256; x++) {
      const px = x / 256, py = y / 128;
      const body = noise(px * 5, py * 6, 5, 6, seed);
      const wisps = noise(px * 10, py * 16, 10, 16, seed + 31);
      const grain = noise(px * 40, py * 32, 40, 32, seed + 57);
      const density = Phaser.Math.SmoothStep(body * 0.71 + wisps * 0.23 + grain * 0.06, 0.36, 0.76);
      const i = (y * 256 + x) * 4;
      image.data.set([22, 19, 23, Math.round(density * 116)], i);
    }
  }
  ctx.putImageData(image, 0, 0);
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  texture.refresh();
}

export function addNoxusIndustrialAir(scene: Phaser.Scene, mapId: string,
  roofing: Phaser.Tilemaps.TilemapLayerBase | undefined): void {
  const profile = profiles[mapId];
  if (!profile || new URLSearchParams(location.search).get('noxusAir') === 'clear') return;

  keys.forEach((key, index) => makeSmoke(scene, key, 17 + index * 36));
  const camera = scene.cameras.main;
  const ambient = scene.add.rectangle(0, 0, 1, 1, 0x29232c, profile.ambient)
    .setName('noxus-industrial-ambient').setDepth(20).setScrollFactor(0);
  const smoke = keys.filter(key => scene.textures.exists(key)).map((key, index) =>
    scene.add.tileSprite(0, 0, 1, 1, key).setName(key).setDepth(21 + index)
      .setScrollFactor(0).setAlpha(profile.smoke * (index ? 0.65 : 0.95))
      .setTileScale(2.4 + index, 2.2 + index * 0.55));
  const brightness = Math.round(255 * (1 - profile.ambient * 0.78));
  roofing?.forEachTile(tile => { if (tile.index >= 0) tile.tint = Phaser.Display.Color.GetColor(brightness, brightness, brightness); });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drift = 0;
  function update(_time: number, delta: number) {
    const width = camera.width / camera.zoom;
    const height = camera.height / camera.zoom;
    const x = camera.width / 2, y = camera.height / 2;
    ambient.setPosition(x, y).setSize(width, height);
    if (!reducedMotion.matches) drift += Math.min(delta || 0, 50) / 1000;
    for (const [index, layer] of smoke.entries()) {
      if (layer.width !== width || layer.height !== height) {
        layer.setSize(width, height);
        layer.updateDisplayOrigin();
      }
      layer.setPosition(x, y);
      layer.tilePositionX = (camera.scrollX * (0.32 + index * 0.15) - drift * (11.5 + index * 6)) / layer.tileScaleX;
      layer.tilePositionY = (camera.scrollY * (0.33 + index * 0.1) + drift * (index ? 3 : -1.6)) / layer.tileScaleY;
    }
  }
  update(0, 0);
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, update);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, update));
}
