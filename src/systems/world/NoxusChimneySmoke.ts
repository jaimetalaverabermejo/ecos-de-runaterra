import Phaser from 'phaser';

// The two mouth offsets are relative to the roof tile with the adjoining cap.
const mouths: Readonly<Record<number, { x: number; y: number }>> = {
  75: { x: 29, y: 7 },
  89: { x: 16, y: 9 }
};

function makePuff(scene: Phaser.Scene, key: string, seed: number) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, 32, 32);
  if (!texture) return;
  const ctx = texture.context;
  const art = ctx.createImageData(32, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const px = (x - 15.5) / 16, py = (y - 15.5) / 16;
      const angle = Math.atan2(py, px);
      const envelope = Math.hypot(px, py) / (0.82 + Math.sin(angle * 4 + seed) * 0.1 + Math.cos(angle * 7 - seed) * 0.055);
      const swirl = 0.77 + 0.14 * Math.sin(px * 7 + py * 5 + seed) + 0.09 * Math.cos(py * 12 - px * 8);
      const opacity = (1 - Phaser.Math.SmoothStep(envelope, 0.14, 1)) * swirl;
      art.data.set([24, 21, 24, Math.round(220 * opacity)], (y * 32 + x) * 4);
    }
  }
  ctx.putImageData(art, 0, 0);
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  texture.refresh();
}

export function addNoxusChimneySmoke(scene: Phaser.Scene, roof: Phaser.Tilemaps.TilemapLayerBase | undefined): void {
  if (!roof || new URLSearchParams(location.search).get('noxusAir') === 'clear') return;
  const sources: { x: number; y: number }[] = [];
  roof.forEachTile(tile => {
    if (tile.index < 0) return;
    const set = roof.gidMap[tile.index];
    if (set?.name !== 'edificios Noxus') return;
    const anchor = mouths[tile.index - set.firstgid];
    if (anchor) sources.push({
      x: tile.pixelX + (tile.flipX ? tile.width - anchor.x : anchor.x),
      y: tile.pixelY + anchor.y
    });
  });
  if (!sources.length) return;

  const puffKeys = ['coal-puff-a', 'coal-puff-b', 'coal-puff-c'];
  puffKeys.forEach((key, index) => makePuff(scene, key, 2 + index * 2.4));
  const puffCount = 8;
  const puffs = sources.flatMap((source, sourceIndex) => Array.from({ length: puffCount }, (_, index) => {
    const key = puffKeys[(index + sourceIndex) % puffKeys.length];
    const sprite = scene.add.image(source.x, source.y, key).setName('noxus-chimney-puff').setDepth(roof.depth + 0.1);
    return { source, sprite, phase: (index + sourceIndex * 0.33) / puffCount, sway: index * 1.65 + sourceIndex };
  }));

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  function animate(_time: number, delta: number): void {
    if (!reducedMotion.matches) elapsed += Math.min(delta || 0, 50) / 1000;
    for (const { source, sprite, phase, sway } of puffs) {
      const age = (elapsed / 5.2 + phase) % 1;
      const side = Math.sin(elapsed * 1.08 + sway) * age * 10;
      const size = 14 + age * 75;
      const alpha = Phaser.Math.SmoothStep(age, 0, 0.12) * (1 - Phaser.Math.SmoothStep(age, 0.19, 1));
      sprite.setPosition(source.x + 82 * age * age + side, source.y - 20 * age - 54 * age * age)
        .setDisplaySize(size, size * 0.82)
        .setAlpha(alpha * 0.85);
    }
  }
  animate(0, 0);
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, animate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, animate));
}
