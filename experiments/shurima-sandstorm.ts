import Phaser from 'phaser';

const key = 'shurima-dust';
const colors = [0xe8c78b, 0xd5a663, 0xb7844e] as const;

function makeDust(scene: Phaser.Scene) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, 256, 128);
  if (!texture) return;
  const ctx = texture.context;
  const image = ctx.createImageData(256, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) {
    const a = x * Math.PI / 128, b = y * Math.PI / 64;
    const wave = 0.53 + 0.22 * Math.sin(2 * a - 3 * b + Math.sin(b + a))
      + 0.12 * Math.sin(a - 6 * b) + 0.08 * Math.cos(5 * a + 9 * b);
    const alpha = Phaser.Math.SmoothStep(wave, 0.22, 0.95);
    image.data.set([201, 140, 70, Math.round(alpha * 145)], (y * 256 + x) * 4);
  }
  ctx.putImageData(image, 0, 0);
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  texture.refresh();
}

export class ShurimaSandstorm {
  private dust: Phaser.GameObjects.TileSprite[];
  private haze: Phaser.GameObjects.Rectangle;
  private grains: Phaser.GameObjects.Graphics;
  private elapsed = 0;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly particles = Array.from({ length: 112 }, (_, i) => ({
    x: (i * 193.17) % 937, y: (i * 139.73) % 483,
    speed: 80 + (i * 43) % 118, length: 2 + i % 8, color: colors[i % 3],
  }));
  enabled = true;

  constructor(scene: Phaser.Scene) {
    makeDust(scene);
    this.haze = scene.add.rectangle(0, 0, 1, 1, 0xbc8546, 0.23).setDepth(20).setScrollFactor(0);
    this.dust = scene.textures.exists(key) ? [0, 1].map(i =>
      scene.add.tileSprite(0, 0, 1, 1, key).setDepth(i ? 32 : 22).setScrollFactor(0)
        .setTileScale(2 + i * 0.45, 1.7 + i * 0.35)) : [];
    this.grains = scene.add.graphics().setDepth(33).setScrollFactor(0);
  }

  update(camera: Phaser.Cameras.Scene2D.Camera, delta: number): void {
    this.haze.setVisible(this.enabled);
    this.grains.setVisible(this.enabled);
    this.dust.forEach(layer => layer.setVisible(this.enabled));
    if (!this.enabled) return;
    if (!this.reduced.matches) this.elapsed += Math.min(delta, 50) / 1000;
    const width = camera.width / camera.zoom, height = camera.height / camera.zoom;
    const cx = camera.width / 2, cy = camera.height / 2;
    const gust = this.reduced.matches ? 0.64 : 0.5 + 0.31 * Math.sin(this.elapsed * 0.88) + 0.12 * Math.sin(this.elapsed * 2.1);
    this.haze.setPosition(cx, cy).setSize(width, height).setAlpha(0.23 + gust * 0.14);
    for (const [i, layer] of this.dust.entries()) {
      if (layer.width !== width || layer.height !== height) {
        layer.setSize(width, height);
        layer.updateDisplayOrigin();
      }
      layer.setPosition(cx, cy).setAlpha((i ? 0.32 : 0.71) + gust * (i ? 0.29 : 0.21));
      layer.tilePositionX = (camera.scrollX * (0.32 + i * 0.24) - this.elapsed * (38 + i * 34)) / layer.tileScaleX;
      layer.tilePositionY = (camera.scrollY * 0.32 - this.elapsed * (7 + i * 5)) / layer.tileScaleY;
    }
    this.grains.clear();
    if (this.reduced.matches) return;
    const wrap = (value: number, max: number) => ((value % max) + max) % max;
    for (const grain of this.particles) {
      const travel = this.elapsed * grain.speed;
      const x = Math.round(cx - width / 2 + wrap(grain.x + travel - camera.scrollX * 0.58, width + 16) - 8);
      const y = Math.round(cy - height / 2 + wrap(grain.y + travel * 0.18 - camera.scrollY * 0.53, height));
      this.grains.fillStyle(grain.color, 0.29 + gust * 0.42)
        .fillRect(x, y, grain.length, 1).fillRect(x + grain.length - 2, y + 1, 2, 1);
    }
  }
}
