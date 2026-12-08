import Phaser from 'phaser';
import mapImage from './shurima/capital-semienterrada.png';
import { ShurimaSandstorm } from './shurima-sandstorm';

const main = document.querySelector('main')!;
const control = document.querySelector<HTMLButtonElement>('#weather')!;
// The source is Tiled's rendered map. These footprints make this isolated plaza walkable.
const footprints = [
  [0, 98, 187, 56], [199, 98, 180, 59],
  [410, 180, 270, 104], [707, 94, 218, 66],
  [681, 204, 125, 62],
];
const directions = ['down', 'up', 'left', 'right'] as const;

class SandstormScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body };
  private sprite!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private weather!: ShurimaSandstorm;
  private facing = 0;

  preload() {
    this.load.image('shurima-plaza', mapImage);
    this.load.spritesheet('walker', './assets/player/overworld.png', { frameWidth: 96, frameHeight: 96 });
  }

  create() {
    this.physics.world.setBounds(0, 0, 928, 448);
    this.cameras.main.setBounds(0, 0, 928, 448);
    this.cameras.main.setZoom(1.5).setRoundPixels(true);
    this.add.image(0, 0, 'shurima-plaza').setOrigin(0);
    this.player = this.add.rectangle(464, 354, 16, 10, 0x000000, 0) as typeof this.player;
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    for (const [x, y, width, height] of footprints) {
      const solid = this.add.rectangle(x + width / 2, y + height / 2, width, height, 0, 0);
      this.physics.add.existing(solid, true);
      this.physics.add.collider(this.player, solid);
    }
    this.sprite = this.add.sprite(this.player.x, this.player.y + 6, 'walker', 1)
      .setOrigin(0.5, 1).setDisplaySize(52, 52).setDepth(28);
    this.cameras.main.startFollow(this.player);
    directions.forEach((dir, index) => this.anims.create({
      key: dir, frames: this.anims.generateFrameNumbers('walker', { start: index * 3, end: index * 3 + 2 }),
      frameRate: 9, repeat: -1,
    }));
    const keyboard = this.input.keyboard!;
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D') as typeof this.keys;
    this.weather = new ShurimaSandstorm(this);
    control.onclick = () => {
      this.weather.enabled = !this.weather.enabled;
      control.setAttribute('aria-pressed', String(this.weather.enabled));
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.draw, this);
    main.dataset.ready = 'true';
  }

  update() {
    const keys = this.keys, cursors = this.cursors;
    const dx = Number(cursors.right.isDown || keys.D.isDown) - Number(cursors.left.isDown || keys.A.isDown);
    const dy = Number(cursors.down.isDown || keys.S.isDown) - Number(cursors.up.isDown || keys.W.isDown);
    this.player.body.setVelocity(dx * 112, dy * 112);
    if (dx && dy) this.player.body.velocity.normalize().scale(112);
    if (dx || dy) {
      this.facing = dx ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1;
      this.sprite.play(directions[this.facing], true);
    } else {
      this.sprite.anims.stop();
      this.sprite.setFrame(this.facing * 3 + 1);
    }
  }

  private draw(_time: number, delta: number) {
    this.sprite.setPosition(Math.round(this.player.x), Math.round(this.player.y) + 6);
    this.weather.update(this.cameras.main, delta);
  }
}

new Phaser.Game({
  parent: 'arena', width: 960, height: 540, type: Phaser.AUTO, pixelArt: true,
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } }, scene: SandstormScene,
});
