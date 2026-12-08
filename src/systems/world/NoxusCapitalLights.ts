import Phaser from 'phaser';

type Layer = Phaser.Tilemaps.TilemapLayerBase;
type Light = { x: number; y: number; size: number; alpha: number };

// Local tile IDs and the position of each flame within its authored sprite.
const decorations: Record<number, Light> = {
  0: { x: 16, y: 16, size: 152, alpha: 0.95 },
  2: { x: 15, y: 15, size: 152, alpha: 0.95 },
  4: { x: 21, y: 41, size: 116, alpha: 0.72 },
  6: { x: 15, y: 36, size: 116, alpha: 0.72 }
};
const statueTorches: Record<number, Light> = {
  48: { x: 23, y: 21, size: 112, alpha: 0.83 },
  51: { x: 6, y: 21, size: 112, alpha: 0.83 },
  53: { x: 17, y: 22, size: 112, alpha: 0.83 },
  55: { x: 12, y: 22, size: 112, alpha: 0.83 },
  57: { x: 22, y: 26, size: 112, alpha: 0.83 },
  60: { x: 8, y: 27, size: 112, alpha: 0.83 }
};

export function addNoxusCapitalLights(scene: Phaser.Scene, layers: Map<string, Layer>): void {
  if (new URLSearchParams(location.search).get('noxusLights') === 'off') return;
  const key = 'noxus-capital-amber';
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 64, 64);
    if (!texture) return;
    const ctx = texture.context;
    const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,173,70,0.43)');
    glow.addColorStop(0.16, 'rgba(249,125,39,0.27)');
    glow.addColorStop(0.4, 'rgba(220,87,27,0.14)');
    glow.addColorStop(0.72, 'rgba(179,62,20,0.055)');
    glow.addColorStop(1, 'rgba(140,46,16,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 64);
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    texture.refresh();
  }

  const seen = new Set<string>();
  const lights: Array<{ image: Phaser.GameObjects.Image; alpha: number; phase: number }> = [];
  for (const name of ['Decoration', 'Structures', 'AbovePlayer']) {
    const layer = layers.get(name);
    layer?.forEachTile(tile => {
      if (tile.index < 0) return;
      const set = layer.gidMap[tile.index];
      const sources = set?.name === 'Noxus_decoracion_32' ? decorations
        : set?.name === 'Noxus_Estatuas_Imperiales_32' ? statueTorches : undefined;
      const light = set && sources?.[tile.index - set.firstgid];
      if (!light) return;
      const x = tile.pixelX + (tile.flipX ? tile.width - light.x : light.x);
      const y = tile.pixelY + light.y;
      const locationKey = x + ',' + y;
      if (seen.has(locationKey)) return;
      seen.add(locationKey);
      const image = scene.add.image(x, y, key).setName(key).setDepth(24)
        .setDisplaySize(light.size, light.size * 0.78)
        .setBlendMode(Phaser.BlendModes.ADD).setAlpha(light.alpha);
      lights.push({ image, alpha: light.alpha, phase: (x * 0.173 + y * 0.119) % (2 * Math.PI) });
    });
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  function animate(_time: number, delta: number): void {
    if (!reducedMotion.matches) elapsed += Math.min(delta || 0, 50) / 1000;
    for (const { image, alpha, phase } of lights) {
      const sway = reducedMotion.matches ? 0
        : Math.sin(elapsed * 3.2 + phase) * 0.075 + Math.sin(elapsed * 5.4 - phase * 1.7) * 0.035;
      image.setAlpha(alpha * (1 + sway));
    }
  }
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, animate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, animate));
}
