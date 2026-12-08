import { MelDiplomacyService } from '../systems/world/MelDiplomacyService';
import { WORLD_RUNES, worldRuneTexture } from '../data/WorldRunes';
import { IoniaHealingService } from '../systems/world/IoniaHealingService';
import { IoniaSiegeService } from '../systems/world/IoniaSiegeService';
import { FerryService } from '../systems/world/FerryService';
import { HarborWorld } from '../systems/world/HarborWorld';
import { OverworldStoryPlayer, type WorldStoryActor } from '../systems/world/OverworldStoryPlayer';
import { storyById, playsInWorld, syncWorldStoryProgress } from '../systems/world/WorldStoryCatalog';
import { worldMusic } from '../systems/audio/MusicCatalog';
import { MusicManager } from '../systems/audio/MusicManager';
import { WORLD_PLAYER_VISUAL_SIZE } from '../config/AssetStandards';
import { tiledObjectBounds, type TiledObjectGeometry } from '../systems/world/TiledObjectGeometry';
import { addNoxusIndustrialAir } from '../systems/world/NoxusIndustrialAir';
import { addNoxusCapitalLights } from '../systems/world/NoxusCapitalLights';
import { addNoxusChimneySmoke } from '../systems/world/NoxusChimneySmoke';
import Phaser from 'phaser';
import { configureSceneLayout } from '../config/GameDimensions';
import { DataRegistry } from '../data/DataRegistry';
import type { ChampionInstance, EncounterEntry, EncounterZoneDefinition, MapDefinition, RectDefinition, TransitionDefinition } from '../data/types';
import type { DialogueDefinition, DuelEchoDefinition, NpcDefinition } from '../data/narrativeTypes';
import type { SaveGame } from '../state/GameState';
import { InputManager, type MoveDirection } from '../input/InputManager';
import { ProgressionService } from '../systems/progression/ProgressionService';
import { BattleEngine } from '../systems/combat/BattleEngine';
import { TypeEffectivenessService } from '../systems/combat/TypeEffectivenessService';
import { WindDepartureEffect } from '../systems/world/WindDepartureEffect';
import { QuestNoticeService, type QuestNoticeState } from '../systems/quests/QuestNoticeService';
import { QuestTrackingService } from '../systems/quests/QuestTrackingService';
import { QuestService } from '../systems/quests/QuestService';
import { CraftingService } from '../systems/crafting/CraftingService';
import { EchoReleaseService } from '../systems/echoes/EchoReleaseService';
import { SanctuaryService } from '../systems/sanctuary/SanctuaryService';
import { SaveService } from '../systems/save/SaveService';
import { RoamingEchoService } from '../systems/encounters/RoamingEchoService';
import { EchoAppearanceService, encounterLocation } from '../systems/encounters/EchoAppearanceService';
import { ConditionService } from '../systems/world/ConditionService';
import { KarmaAccessService } from '../systems/world/KarmaAccessService';
import { DuelTeamService } from '../systems/world/DuelTeamService';
import { WorldActionService } from '../systems/world/WorldActionService';
import { SprintController } from '../systems/world/SprintController';
import { VeigarSecretController } from '../systems/world/VeigarSecretController';
import { EchoReleaseEffect } from '../systems/world/EchoReleaseEffect';
import { drawItemIcon } from '../ui/items/ItemIcon';
import { createNarrativeFrame, inferNarrativeMode } from '../ui/narrative/NarrativeUi';
import { UI } from '../ui/theme/UiTheme';

type PhysicsRectangle = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body };
type PhysicsZone = Phaser.GameObjects.Zone & { body: Phaser.Physics.Arcade.Body };
type Facing = 'up' | 'down' | 'left' | 'right';
type NpcResume = { mapId: string; save: SaveGame; entries: Record<string, { x: number; y: number; homeX: number; homeY: number; facing: Facing; patrolIndex: number; target?: { x: number; y: number }; pauseMs: number; autoTalkTriggered?: boolean; guideArrivalTriggered?: boolean; alerted?: boolean }> };
type NpcRuntime = {
  placement: NpcDefinition;
  body: PhysicsRectangle;
  visual: Phaser.GameObjects.Container;
  sprite?: Phaser.GameObjects.Sprite;
  facing: Facing;
  homeX: number;
  homeY: number;
  target?: { x: number; y: number };
  patrolIndex: number;
  pauseUntil: number;
  alerted?: boolean;
  autoTalkTriggered?: boolean;
  guideArrivalTriggered?: boolean;
  playerCollider?: Phaser.Physics.Arcade.Collider;
};

type TiledInteractionRuntime = {
  recipeId?: string;
  id: string;
  name: string;
  action: string;
  x: number;
  y: number;
  width: number;
  height: number;
  requiresInteract: boolean;
  entranceOnly?: boolean;
  itemId?: string;
  quantity?: number;
  gold?: number;
  dialogueId?: string;
  sanctuaryId?: string;
  requiredFlag?: string;
  lockedDialogueId?: string;
  transition?: TransitionDefinition;
  storyMarker?: string;
  completeFlag?: string;
  resolvedFlag?: string;
  resolvedDialogueId?: string;
  visual?: Phaser.GameObjects.Container;
  body?: PhysicsRectangle;
};

type TiledZoneRuntime = {
  id: string;
  action: string;
  x: number;
  y: number;
  width: number;
  height: number;
  ellipse: boolean;
  trigger?: string;
  sanctuaryId?: string;
  healEchos: boolean;
  enableEchoReserve: boolean;
  setCheckpoint: boolean;
};

const PLAYER_TEXTURE_KEY = 'player-overworld';
const PLAYER_IDLE_FRAME: Record<Facing, number> = { down: 1, up: 4, left: 7, right: 10 };
const PLAYER_ANIMATIONS: Record<Facing, string> = {
  down: 'player-walk-down', up: 'player-walk-up', left: 'player-walk-left', right: 'player-walk-right'
};
const WORLD_PIXEL_ZOOM = 2;
const PLAYER_VISUAL_SIZE = WORLD_PLAYER_VISUAL_SIZE;

export class WorldScene extends Phaser.Scene {
  private player!: PhysicsRectangle;
  private playerVisual!: Phaser.GameObjects.Sprite;
  private inputManager!: InputManager;
  private sprintController!: SprintController;
  private veigarSecrets!: VeigarSecretController;
  private save!: SaveGame;
  private transitioning = false;
  private transitionCooldownUntil = 0;
  private encounterCooldownUntil = 0;
  private encounterDistanceAccumulator = 0;
  private readonly moveSpeed = 112;
  private readonly encounterStepDistance = 52;
  private readonly encounterChancePerStep = 0.15;
  private lastFacing: Facing = 'down';
  private menuKey?: Phaser.Input.Keyboard.Key;
  private escapeKey?: Phaser.Input.Keyboard.Key;
  private interactKey?: Phaser.Input.Keyboard.Key;
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private npcs: NpcRuntime[] = [];
  private nearbyNpc?: NpcRuntime;
  private portArrival?: () => void;
  private approachingPort = false;
  private worldCollisionGroup!: Phaser.Physics.Arcade.StaticGroup;
  private worldColliders: Phaser.GameObjects.Rectangle[] = [];
  private tiledMap?: Phaser.Tilemaps.Tilemap;
  private tiledLayers = new Map<string, Phaser.Tilemaps.TilemapLayerBase>();
  private tiledTallGrassLayer?: Phaser.Tilemaps.TilemapLayerBase;
  private tiledInteractions: TiledInteractionRuntime[] = [];
  private nearbyTiledInteraction?: TiledInteractionRuntime;
  private doorPrompt?: Phaser.GameObjects.Text;
  private tiledZones: TiledZoneRuntime[] = [];
  private activeTiledZoneIds = new Set<string>();
  private ledgeJump?: {
    direction: Facing;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    startedAt: number;
    durationMs: number;
  };
  private ledgeJumpCooldownUntil = 0;
  private questHud?: Phaser.GameObjects.Container;
  private questHudKey = '';
  private questNotice!: QuestNoticeState;
  private trackedQuestId?: string;
  private dialogueLayer?: Phaser.GameObjects.Container;
  private dialogueDefinition?: DialogueDefinition;
  private dialogueNode?: DialogueDefinition['nodes'][number];
  dialoguePanelTop = 350;
  private dialogueLineIndex = 0;
  private dialogueChoiceIndex = 0;
  private dialogueNavDirection: MoveDirection = 'none';
  private pendingStoryId?: string;
  private worldPlayback?: OverworldStoryPlayer;
  private worldScriptNpcs = new Set<string>();
  private daisyActor?: WorldStoryActor;
  private npcResume?: NpcResume;
  private pendingDuelStart?: { npc: NpcRuntime; duelId: string };
  private pendingEchoReleaseChampionIds: string[] = [];
  private storyEchoVisual?: Phaser.GameObjects.Container;
  private affinityTutorialLayer?: Phaser.GameObjects.Container;
  private affinityTutorialStep = 0;
  private npcEventLock = false;
  private departingNpcId?: string;
  private playerTrail: Array<{ x: number; y: number }> = [];

  constructor() { super('WorldScene'); }

  create(): void {
    MusicManager.play(worldMusic((this.registry.get('save') as { currentMapId?: string } | undefined)?.currentMapId ?? 'clearing'));
    configureSceneLayout(this);
    // Integer camera zoom avoids nearest-neighbour sampling on fractional
    // screen pixels while staying visually close to the previous 1.875 zoom.
    this.cameras.main.setZoom(WORLD_PIXEL_ZOOM);
    this.save = this.registry.get('save') as SaveGame;
    if (this.save.worldProgress.flags.includes('story:spirit-rune-carried')) {
      WorldActionService.apply(this.save, { type: 'set-flag', id: 'story:ionia-kennen-following', value: false });
    }
    IoniaSiegeService.sync(this.save);
    if (this.save.worldProgress.flags.includes('story:ionia-complete')
      && QuestService.complete(this.save, 'ionia-placidium-defense')) SaveService.save(this.save);
    IoniaHealingService.migrate(this.save);
    syncWorldStoryProgress(this.save);
    this.daisyActor = undefined;
    KarmaAccessService.sync(this.save);
    KarmaAccessService.recoverPosition(this.save);
    const resume = this.registry.get('world.npcResume') as NpcResume | undefined;
    this.npcResume = resume?.save === this.save && resume.mapId === this.save.currentMapId ? resume : undefined;
    this.registry.remove('world.npcResume');
    const map = DataRegistry.map(this.save.currentMapId);
    if (map.id === 'NO06_Bastion_Interior' && !this.save.worldProgress.flags.includes('bastion:distribucion-v2')) {
      // Older saves in the Bastion use coordinates from the previous floor plan.
      this.save.playerPosition = { x: map.spawn.x, y: map.spawn.y };
      WorldActionService.apply(this.save, { type: 'set-flag', id: 'bastion:distribucion-v2' });
      SaveService.save(this.save);
    }
    if (map.regionId && map.zoneId) this.syncWorldProgress(map.id);
    this.questHud = undefined;
    this.questHudKey = '';
    this.questNotice = this.registry.get('world.questNotice') ?? { signature: '', pending: true, until: 0 };
    this.registry.set('world.questNotice', this.questNotice);
    const remindAfterMenu = (): void => { this.questNotice.pending = true; };
    this.events.on(Phaser.Scenes.Events.RESUME, remindAfterMenu);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, remindAfterMenu));
    this.transitioning = false;
    this.transitionCooldownUntil = this.time.now + 250;
    this.encounterCooldownUntil = this.time.now + 1000;
    this.encounterDistanceAccumulator = 0;
    this.portArrival = undefined;
    this.approachingPort = false;
    this.npcs = [];
    this.worldColliders = [];
    this.tiledMap = undefined;
    this.tiledLayers.clear();
    this.tiledTallGrassLayer = undefined;
    if (this.rewardSave !== this.save) this.rewardQueue = [];
    this.rewardSave = this.save;
    this.rewardCard = undefined;
    this.tiledInteractions = [];
    this.doorPrompt?.destroy();
    this.doorPrompt = undefined;
    this.nearbyTiledInteraction = undefined;
    this.tiledZones = [];
    this.activeTiledZoneIds.clear();
    this.registry.remove('world.echoReserveAvailable');
    this.registry.remove('world.activeSanctuaryId');
    this.ledgeJump = undefined;
    this.ledgeJumpCooldownUntil = 0;
    this.nearbyNpc = undefined;
    this.dialogueChoiceIndex = 0;
    this.dialogueNavDirection = 'none';
    this.pendingStoryId = undefined;
    this.worldPlayback = undefined;
    this.worldScriptNpcs.clear();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.worldPlayback?.destroy());
    this.pendingDuelStart = undefined;
    this.pendingEchoReleaseChampionIds = [];
    this.storyEchoVisual = undefined;
    this.affinityTutorialLayer = undefined;
    this.affinityTutorialStep = 0;
    this.npcEventLock = false;
    this.departingNpcId = undefined;
    this.playerTrail = [];

    this.physics.world.setBounds(0, 0, map.width, map.height);
    this.cameras.main.setBounds(0, 0, map.width, map.height);
    this.cameras.main.setBackgroundColor('#172026');
    if (!this.npcResume) this.cameras.main.fadeIn(150, 20, 15, 28);

    this.createMapBackground(map);
    this.ensurePlayerAnimations();
    this.createPlayer(this.save.playerPosition.x, this.save.playerPosition.y);
    this.worldCollisionGroup = this.physics.add.staticGroup();
    this.physics.add.collider(this.player, this.worldCollisionGroup);
    this.veigarSecrets = new VeigarSecretController(
      this,
      this.save,
      this.player,
      (dialogue) => this.beginWorldDialogue(dialogue),
      () => this.sprintController?.isSprinting ?? false
    );
    this.resetPlayerTrail();
    if (map.tiled) {
      this.configureTiledMapGameplay();
      // A dialogue refresh can round a position against a wall. Recover locally
      // so the player stays near the NPC or interaction that refreshed the map.
      if ((map.regionId === 'ionia' && map.id === map.zoneId) || map.id === 'NO01_Puerto' || map.id === 'NO05_Capital_Exterior') {
        this.recoverBlockedExteriorPosition();
      }
      this.recoverGardenPosition();
      // Older saves may remember a position inside furniture after replacing an interior.
      if (map.tiled.tilesets.every(set => set.name.startsWith('jonia-interiores-'))
        && this.worldColliders.some(collider => {
          const rect = collider.getBounds();
          return this.player.x + 8 > rect.x && this.player.x - 8 < rect.right
            && this.player.y + 5 > rect.y && this.player.y - 5 < rect.bottom;
        })) {
        this.player.body.reset(map.spawn.x, map.spawn.y);
        this.save.playerPosition = { ...map.spawn };
        this.resetPlayerTrail();
      }
      const arrivalTilemap = this.tiledMap as Phaser.Tilemaps.Tilemap | undefined;
      const blockedBuilding = arrivalTilemap?.getObjectLayer('Collisions')?.objects.find(object => {
        if (!this.tiledObjectStringProperty(object, 'buildingId')) return false;
        const rect = this.tiledObjectRect(object);
        return this.player.x + 8 > rect.x && this.player.x - 8 < rect.x + rect.width
          && this.player.y + 5 > rect.y && this.player.y - 5 < rect.y + rect.height;
      });
      if (blockedBuilding) {
        const houseId = this.tiledObjectStringProperty(blockedBuilding, 'buildingId') ?? '';
        const number = Number(houseId.match(/house_(\d+)$/)?.[1]);
        const returnSpawn = this.tiledObjectStringProperty(blockedBuilding, 'returnSpawn');
        const arrival = (returnSpawn ? map.spawns?.[returnSpawn] : undefined) ?? map.spawns?.[`from_house_${number}`] ?? map.spawn;
        this.player.body.reset(arrival.x, arrival.y);
        this.save.playerPosition = { x: arrival.x, y: arrival.y };
        this.resetPlayerTrail();
      }
    } else {
      for (const rect of map.collisions) this.createCollision(rect);
      for (const zone of map.encounterZones) this.createEncounterZone(zone);
      for (const transition of map.transitions) this.createTransition(transition);
    }
    this.createNpcs(map.id);
    HarborWorld.draw(this, map.id);
    this.drawJhinAftermath();
    this.maybePlayVeigarEntrance();
    this.time.delayedCall(260, () => this.maybeOpenPendingWorldDialogue());
    this.time.delayedCall(430, () => {
      if (!this.dialogueLayer && !this.npcEventLock) this.playEchoReleaseSequence(this.pendingEchoReleasesHere());
    });

    this.inputManager = new InputManager(this);
    this.sprintController = new SprintController(this, this.save, this.inputManager);
    if (this.input.keyboard) {
      this.menuKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
      this.escapeKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
      this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    // Pixel art should not interpolate camera scroll between subpixels.
    const playerCameraTarget = this.add.zone(Math.round(this.player.x), Math.round(this.player.y), 1, 1);
    this.cameras.main.startFollow(playerCameraTarget, true, 1, 1);
    this.cameras.main.setRoundPixels(true);
    if (map.regionId === 'noxus') addNoxusIndustrialAir(this, map.id, this.tiledLayers.get('AbovePlayer'));
    if (map.id === 'NO05_Capital_Exterior') {
      addNoxusCapitalLights(this, this.tiledLayers);
      addNoxusChimneySmoke(this, this.tiledLayers.get('AbovePlayer'));
    }
    if (map.id === 'NO01_Puerto' && this.save.worldProgress.flags.includes('story:mel-passage-accepted')
      && !this.save.worldProgress.flags.includes('story:mel-noxus-arrived')
      && this.player.x >= 2112 && Math.abs(this.player.y - 528) <= 32) {
      this.playNoxusPortArrival(playerCameraTarget);
    } else if (map.id === 'NO01_Puerto') {
      HarborWorld.createBoat(this, { x: 2240, y: 528 }, -90);
    }
    const syncPlayerRender = (): void => {
      this.syncPlayerRender();
      playerCameraTarget.setPosition(Math.round(this.player.x), Math.round(this.player.y));
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, syncPlayerRender);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, syncPlayerRender));

    const areaPlate = this.add.rectangle(234, 135, 214, 28, UI.colors.panel, 0.78)
      .setOrigin(0, 0)
      .setStrokeStyle(1, UI.colors.borderSoft, 0.78)
      .setScrollFactor(0)
      .setDepth(3000);
    areaPlate.setAlpha(0.88);
    this.add.text(244, 141, map.name.toUpperCase(), {
      fontFamily: UI.font.family, fontSize: UI.font.small, fontStyle: 'bold', color: UI.text.primary
    }).setScrollFactor(0).setDepth(3001);

    this.createMenuButton();
    this.displayNextReward();
    this.veigarSecrets.createRuntime();
    this.time.delayedCall(720, () => this.veigarSecrets.maybeShowHint());
    this.maybeLaunchDoubleBattleSandbox();

    this.time.addEvent({
      delay: 15000,
      loop: true,
      callback: () => {
        if (!this.transitioning && !this.dialogueLayer) SaveService.save(this.save);
      }
    });
  }

  update(_time: number, delta: number): void {
    this.doorPrompt?.setVisible(false);
    if (!this.player || this.transitioning) return;

    this.updateQuestHud();
    if (this.ledgeJump) {
      this.updateLedgeJump();
      return;
    }

    const keyboardInteract = Boolean(
      (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) ||
      (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey))
    );
    const actionA = keyboardInteract || this.inputManager.consumeActionA();
    const actionB = this.inputManager.consumeActionB();
    const menuPressed = this.inputManager.consumeMenu();
    const escapePressed = Boolean(this.escapeKey && Phaser.Input.Keyboard.JustDown(this.escapeKey));

    if (this.affinityTutorialLayer) {
      for (const npc of this.npcs) if (!this.worldScriptNpcs.has(npc.placement.id)) this.stopNpc(npc);
      this.player.body.setVelocity(0, 0);
      this.updatePlayerVisual('none');
      this.handleAffinityTutorialInput(actionA, actionB || escapePressed);
      return;
    }

    if (this.dialogueLayer) {
      for (const npc of this.npcs) if (!this.worldScriptNpcs.has(npc.placement.id)) this.stopNpc(npc);
      this.player.body.setVelocity(0, 0);
      this.updatePlayerVisual('none');
      this.handleDialogueInput(actionA, actionB || escapePressed);
      return;
    }

    if (this.npcEventLock) {
      for (const npc of this.npcs) if (npc.placement.id !== this.departingNpcId) this.stopNpc(npc);
      this.player.body.setVelocity(0, 0);
      this.updatePlayerVisual('none');
      return;
    }

    if ((this.menuKey && Phaser.Input.Keyboard.JustDown(this.menuKey)) || escapePressed || menuPressed) {
      this.openMenu();
      return;
    }

    if (actionA && this.nearbyTiledInteraction) {
      this.handleTiledInteraction(this.nearbyTiledInteraction);
      return;
    }

    if (actionA && this.nearbyNpc) {
      this.beginNpcInteraction(this.nearbyNpc);
      return;
    }

    if (this.maybeTriggerBandleFirstEcho()) return;

    this.player.body.setVelocity(0, 0);
    const direction = this.inputManager.direction;
    if (direction !== 'none' && this.tryStartLedgeJump(direction)) return;
    const movementSpeed = this.sprintController.update(delta, direction);
    if (direction === 'left') { this.player.body.setVelocityX(-movementSpeed); this.lastFacing = 'left'; }
    else if (direction === 'right') { this.player.body.setVelocityX(movementSpeed); this.lastFacing = 'right'; }
    else if (direction === 'up') { this.player.body.setVelocityY(-movementSpeed); this.lastFacing = 'up'; }
    else if (direction === 'down') { this.player.body.setVelocityY(movementSpeed); this.lastFacing = 'down'; }

    this.updatePlayerVisual(direction);
    this.playerVisual.anims.timeScale = direction === 'none' ? 1 : movementSpeed / this.moveSpeed;
    this.recordPlayerTrail();
    this.updateNpcs();
    this.updateNpcDuelSight();
    if (this.npcEventLock || this.dialogueLayer) return;
    this.updateNpcAutoTalk();
    if (this.dialogueLayer || this.npcEventLock) return;
    this.updateNpcGuides();
    if (this.dialogueLayer || this.npcEventLock) return;
    this.updateFollowerCompletions();
    if (this.transitioning || this.dialogueLayer) return;
    this.updateNearbyNpc();
    const pendingReleases = this.pendingEchoReleasesHere();
    if (pendingReleases.length) { this.playEchoReleaseSequence(pendingReleases); return; }
    this.updateNearbyTiledInteraction();
    this.updateTiledZones();
    if (this.dialogueLayer) return;
    this.veigarSecrets.update(delta);
    if (!this.veigarSecrets.chasingFlame) this.updateEncounterState(delta);
    this.save.playerPosition.x = Math.round(this.player.x);
    this.save.playerPosition.y = Math.round(this.player.y);
  }

  private handleDialogueInput(actionA: boolean, actionB: boolean): void {
    if (actionB && !this.portArrival) {
      this.closeDialogue();
      return;
    }

    const node = this.dialogueNode;
    if (!node) return;
    const atEnd = this.dialogueLineIndex >= node.lines.length - 1;
    const hasChoices = atEnd && Boolean(node.choices?.length);
    const direction = this.inputManager.direction;

    if (hasChoices && direction !== 'none' && this.dialogueNavDirection === 'none') {
      const choices = node.choices ?? [];
      const delta = direction === 'up' || direction === 'left' ? -1 : 1;
      this.dialogueChoiceIndex = Phaser.Math.Wrap(this.dialogueChoiceIndex + delta, 0, choices.length);
      this.renderDialogue();
    }
    this.dialogueNavDirection = direction;

    if (!actionA) return;
    if (hasChoices) {
      const choice = node.choices?.[this.dialogueChoiceIndex];
      if (choice) this.chooseDialogue(choice.nextNodeId);
      return;
    }
    this.advanceDialogue();
  }

  private createMapBackground(map: MapDefinition): void {
    if (map.tiled) {
      this.createTiledMap(map);
      return;
    }

    const { id: mapId, width, height } = map;
    if (mapId === 'bandle_village') {
      this.add.image(0, 0, 'bandle-village-bg').setOrigin(0).setDisplaySize(width, height).setDepth(0);
      return;
    }
    this.add.image(0, 0, 'bandle-bg').setOrigin(0).setDisplaySize(width, height).setDepth(0);
  }

  private createTiledMap(map: MapDefinition): void {
    const definition = map.tiled;
    if (!definition) return;

    const tilemap = this.make.tilemap({ key: definition.key });
    const tilesets = definition.tilesets.map((entry) => {
      const tileset = tilemap.addTilesetImage(entry.name, entry.key);
      if (!tileset) throw new Error(`No se pudo vincular el tileset "${entry.name}" en "${map.id}".`);
      return tileset;
    });

    const layerDepths: Array<[string, number]> = [
      ['Ground', 0],
      ['Agua', 1],
      ['Paths', 6.5],
      ['GroundDetails', 2],
      ['VillageDetails', 2],
      ['SanctuaryFloor', 3],
      ['HealingLanterns', 4],
      ['HealingSites', 4],
      ['Decoration', 4],
      ['Decorations', 4],
      ['Structures', 5],
      ['Obstacles', 6],
      ['Vallas', 6],
      ['TallGrass', 7],
      ['Ledges_down', 8],
      ['Ledges_left', 8],
      ['Ledges_right', 8],
      ['AbovePlayer', Math.max(2850, tilemap.height * tilemap.tileHeight + 1000)],
      ['Nuevo Portal', 452]
    ];

    const depths = new Map(layerDepths);
    const layerOccurrences = new Map<string, number>();
    for (const [index, data] of tilemap.layers.entries()) {
      const name = data.name;
      const properties = data.properties as Array<{ name: string; value: unknown }> | undefined;
      const visibleFlag = properties?.find(property => property.name === 'visibleFlag')?.value;
      const hiddenFlag = properties?.find(property => property.name === 'hiddenFlag')?.value;
      const depth = depths.get(name) ?? (visibleFlag || hiddenFlag ? depths.get('Structures') : undefined);
      if (depth === undefined) continue;
      // Names need not be unique in Tiled. Use the layer index so both
      // AbovePlayer layers in Dark Forest are rendered in their map order.
      const layer = tilemap.createLayer(index, tilesets, 0, 0);
      if (!layer) continue;
      const occurrence = layerOccurrences.get(name) ?? 0;
      layerOccurrences.set(name, occurrence + 1);
      const renderDepth = definition.layerOrder === 'authored' && name !== 'AbovePlayer' && name !== 'Nuevo Portal' ? index : depth;
      const lanternBaseY = properties?.find(property => property.name === 'baseY')?.value;
      if (typeof visibleFlag === 'string' || typeof hiddenFlag === 'string') {
        const flags = this.save.worldProgress.flags;
        layer.setVisible((typeof visibleFlag !== 'string' || flags.includes(visibleFlag))
          && (typeof hiddenFlag !== 'string' || !flags.includes(hiddenFlag)));
      }
      layer.setDepth(['HealingLanterns', 'HealingSites'].includes(name) ? 100 + Number(lanternBaseY) : renderDepth + occurrence * 0.01);
      if (name === 'Nuevo Portal') {
        layer.setVisible(this.save.worldProgress.flags.includes('story:kennen-portal-activated'));
      }
      if (!this.tiledLayers.has(name)) this.tiledLayers.set(name, layer);
      if (name === 'TallGrass') this.tiledTallGrassLayer = layer;
    }

    this.tiledMap = tilemap;
    if (map.id === 'jo11_omikayalan') {
      const awake = this.save.worldProgress.flags.includes('story:forest-daisy-awake');
      const sprite = this.add.sprite(0, 7, 'ivern-summon-daisy-overworld', awake ? 1 : 4)
        .setOrigin(0.5, 1).setScale(64 / 76);
      const visual = this.add.container(awake ? 1824 : 1728, awake ? 912 : 816, [sprite]);
      visual.setDepth(visual.y + 100);
      this.daisyActor = { visual, sprite, setPosition: (x,y) => { visual.setPosition(x,y).setDepth(y+100); } };
    }
  }

  private configureTiledMapGameplay(): void {
    // Interior templates keep furniture collisions at their feet, independent of artwork.
    for (const object of this.tiledMap?.getObjectLayer('Collisions')?.objects ?? []) {
      const activeFrom = this.tiledObjectStringProperty(object, 'activeFromFlag');
      if (activeFrom && !this.save.worldProgress.flags.includes(activeFrom)) continue;
      const blockedUntil = this.tiledObjectStringProperty(object, 'blockedUntilFlag');
      if (blockedUntil && this.save.worldProgress.flags.includes(blockedUntil)) continue;
      const rect = this.tiledObjectRect(object);
      if (object.name.endsWith('-soraka-base')) rect.height -= this.tiledMap!.tileHeight;
      this.createCollision(rect);
    }
    const pathLayer = this.tiledLayers.get('Paths');
    const sanctuaryTiles = this.tiledMap?.tilesets.find(tileset => tileset.name === 'santuario_soraka');
    for (const [name, layer] of this.tiledLayers) {
      if (name !== 'Obstacles' && name !== 'Vallas' && name !== 'Agua' && !this.tiledLayerBooleanProperty(layer, 'collides')) continue;
      layer.forEachTile((tile) => {
        if (tile.index < 0) return;
        const pathTile = name === 'Obstacles' || name === 'Agua' ? pathLayer?.getTileAt(tile.x, tile.y) : null;
        if (pathTile && pathTile.index >= 0) return;
        if (sanctuaryTiles) {
          // The two central tiles immediately beyond the shrine's entrance path.
          const localIndex = tile.index - sanctuaryTiles.firstgid;
          if (localIndex === 27 || localIndex === 28) return;
        }
        this.createCollision({ x: tile.pixelX, y: tile.pixelY, width: tile.width, height: tile.height });
      });
    }

    // A Path tile can make a bridge deck walkable over an obstacle, but it
    // cannot describe which side of the bridge is a drop. Tiled BridgeRails
    // mark only those edges; the ends stay open for entering and leaving.
    for (const rail of this.tiledMap?.getObjectLayer('BridgeRails')?.objects ?? []) {
      if (rail.width && rail.height) {
        this.createCollision({ x: rail.x ?? 0, y: rail.y ?? 0, width: rail.width, height: rail.height });
      }
    }

    this.createOneWayLedgeColliders('Ledges_down', 'down');
    this.createOneWayLedgeColliders('Ledges_left', 'left');
    this.createOneWayLedgeColliders('Ledges_right', 'right');
    this.createTiledPortals();
    this.createTiledInteractions();
    this.createTiledZones();
  }

  private recoverBlockedExteriorPosition(): void {
    const { x, y } = this.player;
    const halfWidth = this.player.body.halfWidth;
    const halfHeight = this.player.body.halfHeight;
    const bounds = this.worldColliders.map(collider => collider.getBounds());
    const blocked = (px: number, py: number): boolean =>
      px < halfWidth || py < halfHeight
      || px + halfWidth > this.physics.world.bounds.width
      || py + halfHeight > this.physics.world.bounds.height
      || bounds.some(rect => px + halfWidth > rect.x && px - halfWidth < rect.right
        && py + halfHeight > rect.y && py - halfHeight < rect.bottom);
    if (!blocked(x, y)) return;

    let arrival: { x: number; y: number; distance: number } | undefined;
    for (let dy = -64; dy <= 64; dy += 4) {
      for (let dx = -64; dx <= 64; dx += 4) {
        const distance = Math.hypot(dx, dy);
        if (distance >= (arrival?.distance ?? Infinity) || blocked(x + dx, y + dy)) continue;
        arrival = { x: x + dx, y: y + dy, distance };
      }
    }
    const position = arrival ?? DataRegistry.map(this.save.currentMapId).spawn;
    this.player.body.reset(position.x, position.y);
    this.save.playerPosition = { x: position.x, y: position.y };
    this.resetPlayerTrail();
  }

  /** One-time recovery after replacing JO10 terraces; checkpoints inside new trunks also recover. */
  private recoverGardenPosition(): void {
    const garden = this.save.currentMapId === 'jo10_oblivion_garden';
    if (!garden && this.save.currentMapId !== 'jo13_vastaya_refuge') return;
    const flag = garden ? 'world:jo10-forest-layout-v2' : 'world:jo13-refuge-lake-v1';
    const paths = this.tiledLayers.get('Paths');
    if (!paths) return;
    const blocked = (x: number, y: number): boolean => this.worldColliders.some(collider => {
      const rect = collider.getBounds();
      return x + 11 > rect.x && x - 11 < rect.right && y + 8 > rect.y && y - 8 < rect.bottom;
    });
    const alreadyMigrated = this.save.worldProgress.flags.includes(flag);
    const onPath = (paths.getTileAtWorldXY(this.player.x, this.player.y)?.index ?? -1) >= 0;
    if (!alreadyMigrated) this.save.worldProgress.flags.push(flag);
    if (!blocked(this.player.x, this.player.y) && (alreadyMigrated || onPath || !garden)) return;
    let nearest: { x: number; y: number; distance: number } | undefined;
    paths.forEachTile(tile => {
      if (tile.index < 0) return;
      const x = tile.pixelX + tile.width / 2, y = tile.pixelY + tile.height / 2;
      if (y < 96 || y > this.tiledMap!.heightInPixels - 96 || blocked(x, y)) return;
      if (DataRegistry.npcs(this.save.currentMapId).some(npc => Math.hypot(npc.x - x, npc.y - y) < 35)) return;
      const distance = Math.hypot(x - this.player.x, y - this.player.y);
      if (!nearest || distance < nearest.distance) nearest = { x, y, distance };
    });
    if (!nearest) return;
    this.player.body.reset(nearest.x, nearest.y);
    this.save.playerPosition = { x: nearest.x, y: nearest.y };
    this.resetPlayerTrail();
    SaveService.save(this.save);
  }

  private tiledLayerBooleanProperty(layer: Phaser.Tilemaps.TilemapLayerBase, name: string): boolean {
    const properties = (layer.layer as { properties?: unknown }).properties;
    if (Array.isArray(properties)) {
      const entry = properties.find((property) =>
        typeof property === 'object' && property !== null && (property as { name?: unknown }).name === name
      ) as { value?: unknown } | undefined;
      return entry?.value === true;
    }
    if (properties && typeof properties === 'object') {
      return (properties as Record<string, unknown>)[name] === true;
    }
    return false;
  }

  private createOneWayLedgeColliders(layerName: string, direction: Facing): void {
    const layer = this.tiledLayers.get(layerName);
    if (!layer) return;

    layer.forEachTile((tile) => {
      if (tile.index < 0) return;
      const collider = this.add.rectangle(
        tile.pixelX + tile.width / 2,
        tile.pixelY + tile.height / 2,
        tile.width,
        tile.height,
        0x000000,
        0
      );
      this.physics.add.existing(collider, true);
      this.physics.add.collider(
        this.player,
        collider,
        undefined,
        () => !this.isMovingInDirection(direction),
        this
      );
    });
  }

  private isMovingInDirection(direction: Facing): boolean {
    const velocity = this.player.body.velocity;
    if (direction === 'down') return velocity.y > 0;
    if (direction === 'up') return velocity.y < 0;
    if (direction === 'left') return velocity.x < 0;
    return velocity.x > 0;
  }

  private tryStartLedgeJump(direction: Facing): boolean {
    if (this.time.now < this.ledgeJumpCooldownUntil || direction === 'up') return false;

    const layerName = direction === 'down'
      ? 'Ledges_down'
      : direction === 'left'
        ? 'Ledges_left'
        : 'Ledges_right';
    const layer = this.tiledLayers.get(layerName);
    if (!layer) return false;

    const halfWidth = this.player.body.halfWidth;
    const halfHeight = this.player.body.halfHeight;
    const probeOffsetX = direction === 'left' ? -(halfWidth + 4) : direction === 'right' ? halfWidth + 4 : 0;
    const probeOffsetY = direction === 'down' ? halfHeight + 4 : 0;
    const tile = layer.getTileAtWorldXY(this.player.x + probeOffsetX, this.player.y + probeOffsetY);
    if (!tile || tile.index < 0) return false;

    let targetX = this.player.x;
    let targetY = this.player.y;
    if (direction === 'down') targetY = tile.pixelY + tile.height + halfHeight + 3;
    else if (direction === 'left') targetX = tile.pixelX - halfWidth - 3;
    else targetX = tile.pixelX + tile.width + halfWidth + 3;

    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, targetX, targetY);
    const durationMs = Phaser.Math.Clamp(Math.round((distance / 185) * 1000), 220, 300);

    this.ledgeJump = {
      direction,
      startX: this.player.x,
      startY: this.player.y,
      targetX,
      targetY,
      startedAt: this.time.now,
      durationMs
    };
    this.ledgeJumpCooldownUntil = this.time.now + durationMs + 140;
    this.encounterDistanceAccumulator = 0;
    this.encounterCooldownUntil = Math.max(this.encounterCooldownUntil, this.time.now + durationMs + 180);
    this.lastFacing = direction;
    this.playerVisual.anims.stop();
    this.playerVisual.setFrame(PLAYER_IDLE_FRAME[direction]);

    const velocityScale = 1000 / durationMs;
    this.player.body.setVelocity(
      (targetX - this.player.x) * velocityScale,
      (targetY - this.player.y) * velocityScale
    );
    return true;
  }

  private updateLedgeJump(): void {
    const jump = this.ledgeJump;
    if (!jump) return;

    const progress = Phaser.Math.Clamp((this.time.now - jump.startedAt) / jump.durationMs, 0, 1);
    const arcHeight = Math.sin(progress * Math.PI) * 12;
    this.playerVisual
      .setPosition(Math.round(this.player.x), Math.round(this.player.y + 6 - arcHeight))
      .setDisplaySize(PLAYER_VISUAL_SIZE, PLAYER_VISUAL_SIZE)
      .setDepth(100 + Math.round(this.player.y));

    if (progress < 1) return;

    this.player.body.reset(jump.targetX, jump.targetY);
    this.player.body.setVelocity(0, 0);
    this.ledgeJump = undefined;
    this.save.playerPosition.x = Math.round(this.player.x);
    this.save.playerPosition.y = Math.round(this.player.y);
    this.updatePlayerVisual('none');
  }

  private createTiledPortals(): void {
    const objectLayer = this.tiledMap?.getObjectLayer('Portals');
    for (const object of objectLayer?.objects ?? []) {
      const targetMapId = this.tiledObjectStringProperty(object, 'targetMap');
      if (!targetMapId) continue;
      const targetSpawnId = this.tiledObjectStringProperty(object, 'targetSpawn');
      const requiredFlag = this.tiledObjectStringProperty(object, 'requiredFlag');
      const blockedMessage = this.tiledObjectStringProperty(object, 'blockedMessage');
      const target = this.resolveMapSpawn(targetMapId, targetSpawnId);
      if (this.tiledObjectStringProperty(object, 'trigger') === 'interact') continue;
      this.createTransition({
        id: object.name || `portal-${object.id}`,
        targetMapId,
        ...this.tiledObjectRect(object),
        targetX: target.x,
        targetY: target.y,
        conditions: requiredFlag ? [{ type: 'flag', id: requiredFlag }] : undefined,
        blockedMessage,
        blockedDialogueId: this.tiledObjectStringProperty(object, 'blockedDialogueId')
      });
    }
  }

  private tiledObjectStringProperty(
    object: { properties?: Array<{ name: string; value: unknown }> },
    name: string
  ): string | undefined {
    const value = object.properties?.find((entry) => entry.name === name)?.value;
    return typeof value === 'string' ? value : undefined;
  }

  private tiledObjectBooleanProperty(
    object: { properties?: Array<{ name: string; value: unknown }> },
    name: string
  ): boolean {
    return object.properties?.find((entry) => entry.name === name)?.value === true;
  }

  private tiledObjectNumberProperty(
    object: { properties?: Array<{ name: string; value: unknown }> },
    name: string
  ): number | undefined {
    const value = object.properties?.find((entry) => entry.name === name)?.value;
    return typeof value === 'number' ? value : undefined;
  }

  private tiledObjectRect(object: TiledObjectGeometry): { x: number; y: number; width: number; height: number } {
    return tiledObjectBounds(object);
  }

  private createTiledInteractions(): void {
    const objectLayer = this.tiledMap?.getObjectLayer('Interactions');
    this.tiledInteractions = [];

    for (const object of objectLayer?.objects ?? []) {
      const action = this.tiledObjectStringProperty(object, 'action');
      if (!action) continue;

      const visibleFlag = this.tiledObjectStringProperty(object, 'visibleFlag');
      if (visibleFlag && !this.save.worldProgress.flags.includes(visibleFlag)) continue;
      const hiddenFlag = this.tiledObjectStringProperty(object, 'hiddenFlag');
      if (hiddenFlag && this.save.worldProgress.flags.includes(hiddenFlag)) continue;
      const resolvedFlag = this.tiledObjectStringProperty(object, 'resolvedFlag');
      const resolved = resolvedFlag && this.save.worldProgress.flags.includes(resolvedFlag);
      if (resolved && this.tiledObjectBooleanProperty(object, 'hideWhenResolved')) continue;
      const id = object.name || `interaction-${object.id}`;
      const pickupFlag = this.pickupFlagId(id);
      if (['pickup_item', 'pickup_gold', 'pickup_recipe'].includes(action) && this.save.worldProgress.flags.includes(pickupFlag)) {
        continue;
      }
      if (this.veigarSecrets.shouldSkipInteraction(action)) continue;

      const rect = this.tiledObjectRect(object as {
        x?: number;
        y?: number;
        width?: number;
        height?: number;
        gid?: number;
      });
      const interaction: TiledInteractionRuntime = {
        id,
        name: this.tiledObjectStringProperty(object, 'displayName') ?? object.name ?? 'Interacción',
        action,
        ...rect,
        requiresInteract: ['pickup_item', 'pickup_gold', 'pickup_recipe'].includes(action) || this.tiledObjectBooleanProperty(object, 'requiresInteract'),
        itemId: this.tiledObjectStringProperty(object, 'itemId'),
        recipeId: this.tiledObjectStringProperty(object, 'recipeId'),
        quantity: this.tiledObjectNumberProperty(object, 'quantity'),
        gold: this.tiledObjectNumberProperty(object, 'gold'),
        dialogueId: this.tiledObjectStringProperty(object, 'dialogueId'),
        sanctuaryId: this.tiledObjectStringProperty(object, 'sanctuaryId'),
        requiredFlag: this.tiledObjectStringProperty(object, 'requiredFlag'),
        lockedDialogueId: this.tiledObjectStringProperty(object, 'lockedDialogueId'),
        storyMarker: this.tiledObjectStringProperty(object, 'storyMarker'),
        completeFlag: this.tiledObjectStringProperty(object, 'completeFlag'),
        resolvedFlag,
        resolvedDialogueId: this.tiledObjectStringProperty(object, 'resolvedDialogueId')
      };

      if (action === 'pickup_item' || action === 'pickup_gold') {
        interaction.visual = this.createPickupMarker(interaction);
        interaction.body = this.createPickupCollider(interaction);
      }
      if (!resolved && interaction.storyMarker && !this.save.worldProgress.flags.includes(interaction.completeFlag ?? '')) {
        if (interaction.storyMarker === 'spirit-rune') {
          interaction.visual = this.createPickupMarker(interaction, 22, worldRuneTexture(WORLD_RUNES[0]));
          interaction.body = this.createPickupCollider(interaction);
        } else {
          interaction.visual = this.createStoryMarker(interaction);
        }
      }
      this.veigarSecrets.decorate(interaction);
      this.tiledInteractions.push(interaction);
    }
    for (const object of this.tiledMap?.getObjectLayer('Portals')?.objects ?? []) {
      if (this.tiledObjectStringProperty(object, 'trigger') !== 'interact' || this.tiledObjectBooleanProperty(object, 'npcOnly')) continue;
      const targetMapId = this.tiledObjectStringProperty(object, 'targetMap');
      if (!targetMapId) continue;
      const target = this.resolveMapSpawn(targetMapId, this.tiledObjectStringProperty(object, 'targetSpawn'));
      const rect = this.tiledObjectRect(object);
      const requiredFlag = this.tiledObjectStringProperty(object, 'requiredFlag');
      this.tiledInteractions.push({
        id: object.name || `door-${object.id}`, name: this.tiledObjectStringProperty(object, 'displayName') ?? 'Entrar', action: 'enter_door',
        ...rect, requiresInteract: true,
        entranceOnly: this.tiledObjectBooleanProperty(object, 'entranceOnly'),
        transition: { id: object.name || `door-${object.id}`, ...rect, targetMapId,
          targetX: target.x, targetY: target.y,
          conditions: requiredFlag ? [{ type: 'flag', id: requiredFlag }] : undefined,
          blockedMessage: this.tiledObjectStringProperty(object, 'blockedMessage'),
          blockedDialogueId: this.tiledObjectStringProperty(object, 'blockedDialogueId') }
      });
    }
  }

  private createTiledZones(): void {
    const objectLayer = this.tiledMap?.getObjectLayer('Zones');
    this.tiledZones = [];
    this.activeTiledZoneIds.clear();

    for (const object of objectLayer?.objects ?? []) {
      const action = this.tiledObjectStringProperty(object, 'action');
      if (!action) continue;
      const rect = this.tiledObjectRect(object as {
        x?: number;
        y?: number;
        width?: number;
        height?: number;
        gid?: number;
      });
      this.tiledZones.push({
        id: object.name || `zone-${object.id}`,
        action,
        ...rect,
        ellipse: Boolean((object as { ellipse?: boolean }).ellipse),
        trigger: this.tiledObjectStringProperty(object, 'trigger'),
        sanctuaryId: this.tiledObjectStringProperty(object, 'sanctuaryId'),
        healEchos: this.tiledObjectBooleanProperty(object, 'healEchos'),
        enableEchoReserve: this.tiledObjectBooleanProperty(object, 'enableEchoReserve'),
        setCheckpoint: this.tiledObjectBooleanProperty(object, 'setCheckpoint')
      });
    }
  }

  private isInsideTiledZone(zone: TiledZoneRuntime): boolean {
    if (!zone.ellipse) {
      return this.player.x >= zone.x && this.player.x <= zone.x + zone.width
        && this.player.y >= zone.y && this.player.y <= zone.y + zone.height;
    }

    const rx = zone.width / 2;
    const ry = zone.height / 2;
    if (rx <= 0 || ry <= 0) return false;
    const cx = zone.x + rx;
    const cy = zone.y + ry;
    const dx = (this.player.x - cx) / rx;
    const dy = (this.player.y - cy) / ry;
    return dx * dx + dy * dy <= 1;
  }

  private updateTiledZones(): void {
    const inside = this.tiledZones.filter((zone) => this.isInsideTiledZone(zone));
    const nextIds = new Set(inside.map((zone) => zone.id));

    for (const zone of inside) {
      if (!this.activeTiledZoneIds.has(zone.id)) this.enterTiledZone(zone);
    }

    const reserveZone = inside.find((zone) => zone.action === 'sanctuary' && zone.enableEchoReserve);
    if (reserveZone) {
      this.registry.set('world.echoReserveAvailable', true);
      this.registry.set('world.activeSanctuaryId', reserveZone.sanctuaryId ?? reserveZone.id);
    } else {
      this.registry.remove('world.echoReserveAvailable');
      this.registry.remove('world.activeSanctuaryId');
    }

    this.activeTiledZoneIds = nextIds;
  }

  private enterTiledZone(zone: TiledZoneRuntime): void {
    if (zone.action !== 'sanctuary') return;

    const checkpointX = Math.round(this.player.x);
    const checkpointY = Math.round(this.player.y);
    const sanctuaryId = zone.sanctuaryId ?? zone.id;

    if (zone.setCheckpoint) {
      this.save.checkpoint = {
        sanctuaryId,
        name: `Santuario · ${DataRegistry.map(this.save.currentMapId).name}`,
        mapId: this.save.currentMapId,
        x: checkpointX,
        y: checkpointY
      };
    }
    if (zone.healEchos) {
      SanctuaryService.healParty(this.save);
      RoamingEchoService.recoverDefeated(this.save);
    }

    this.save.playerPosition = { x: checkpointX, y: checkpointY };
    SaveService.save(this.save);

    if (zone.trigger === 'enter') {
      const reserveLine = zone.enableEchoReserve
        ? 'La Reserva de Ecos está disponible mientras permanezcas en el santuario.'
        : 'La energía del santuario permanece a tu alrededor.';
      this.beginWorldDialogue({
        id: `sanctuary-enter-${zone.id}`,
        startNodeId: 'inicio',
        nodes: [{
          id: 'inicio',
          speaker: 'SANTUARIO',
          lines: ['La energía del santuario restaura a tus Ecos.', reserveLine]
        }]
      });
    }
  }

  private createPickupMarker(
    interaction: TiledInteractionRuntime,
    visualSize = 25,
    textureOverride?: string
  ): Phaser.GameObjects.Container {
    const centerX = interaction.x + interaction.width / 2;
    const centerY = interaction.y + interaction.height / 2;
    const depth = (interaction.storyMarker === 'spirit-rune' ? 100 : 120) + Math.round(centerY);
    const shadow = this.add.ellipse(0, 7, Math.max(14, visualSize * 0.78), 6, 0x07131e, 0.28);

    const textureKey = textureOverride ?? (interaction.action === 'pickup_gold'
      ? 'world-gold-bag'
      : interaction.itemId
        ? `item-${interaction.itemId}`
        : undefined);

    if (textureKey && this.textures.exists(textureKey)) {
      const image = this.add.image(0, 7, textureKey)
        .setOrigin(0.5, 1)
        .setDisplaySize(visualSize, visualSize);
      const container = this.add.container(centerX, centerY, [shadow, image])
        .setDepth(depth);
      this.tweens.add({
        targets: image,
        y: 3,
        duration: 720,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      return container;
    }

    const marker = interaction.action === 'pickup_gold'
      ? this.add.ellipse(0, -3, 18, 18, 0xc89532, 1).setStrokeStyle(2, 0x5f431d)
      : this.add.rectangle(0, -3, 13, 13, 0xc94d57, 1).setAngle(45).setStrokeStyle(2, 0x6c2630);
    return this.add.container(centerX, centerY, [shadow, marker]).setDepth(depth);
  }

  private createPickupCollider(interaction: TiledInteractionRuntime): PhysicsRectangle {
    const centerX = interaction.x + interaction.width / 2;
    const centerY = interaction.y + interaction.height / 2;
    const bodyWidth = Math.min(interaction.width, 24);
    const bodyHeight = Math.min(interaction.height, 20);
    const body = this.add.rectangle(centerX, centerY + 3, bodyWidth, bodyHeight, 0x000000, 0);
    this.worldCollisionGroup.add(body);
    this.worldColliders.push(body);
    return body as PhysicsRectangle;
  }

  private pickupFlagId(interactionId: string): string {
    return `pickup:${this.save.currentMapId}:${interactionId}`;
  }

  private updateNearbyTiledInteraction(): void {
    let best: TiledInteractionRuntime | undefined;
    let bestDistance = 80;

    for (const interaction of this.tiledInteractions) {
      if (!interaction.requiresInteract) continue;
      if (interaction.id === 'ionia-ferry' && this.nearbyNpc?.placement.id === 'wehle-captain'
        && this.nearbyNpc.placement.dialogueVariants?.some(variant =>
          variant.dialogueId === 'ionia-crafting-belt-0-dialogue'
          && ConditionService.matchesAll(this.save, variant.conditions))) continue;
      if (interaction.entranceOnly && (this.player.x < interaction.x || this.player.x > interaction.x + interaction.width
        || this.player.y < interaction.y - 16)) continue;
      const nearestX = Phaser.Math.Clamp(this.player.x, interaction.x, interaction.x + interaction.width);
      const nearestY = Phaser.Math.Clamp(this.player.y, interaction.y, interaction.y + interaction.height);
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, nearestX, nearestY);
      if (interaction.action === 'enter_door' && distance > 48) continue;
      if (interaction.storyMarker === 'spirit-rune') {
        if (distance <= 32 && this.player.y >= interaction.y && this.npcs.some(npc => npc.placement.id === 'orders-rune-custody')) {
          best = interaction;
          break;
        }
        continue;
      }
      if ((interaction.action === 'enter_door' || interaction.action === 'dialogue' || interaction.action === 'open_crafting') && this.nearbyNpc) {
        const npcDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.nearbyNpc.body.x, this.nearbyNpc.body.y);
        if (npcDistance < distance) continue;
      }
      if (distance < bestDistance) {
        best = interaction;
        bestDistance = distance;
      }
    }

    this.nearbyTiledInteraction = best;
    this.updateDoorPrompt(best);
  }

  private updateDoorPrompt(interaction?: TiledInteractionRuntime): void {
    const ferry = interaction?.id === 'ionia-ferry' || interaction?.id === 'noxus-ferry';
    if ((!ferry && interaction?.action !== 'enter_door') || this.dialogueLayer || this.npcEventLock || this.transitioning) {
      this.doorPrompt?.setVisible(false);
      return;
    }
    if (!this.doorPrompt) {
      this.doorPrompt = this.add.text(0, 0, 'Pulsa A para entrar', {
        fontFamily: UI.font.family, fontSize: '14px', color: '#fff2ce',
        backgroundColor: '#172026', padding: { x: 10, y: 6 },
        stroke: '#172026', strokeThickness: 2
      }).setOrigin(1, 1).setScrollFactor(0).setDepth(9600);
    }
    this.doorPrompt.setText(ferry ? 'Pulsa A para embarcar' : 'Pulsa A para entrar');
    const camera = this.cameras.main, zoom = Math.max(0.01, camera.zoom);
    this.doorPrompt.setScale(1 / zoom).setPosition(
      camera.width / 2 * (1 - 1 / zoom) + (camera.width - 18) / zoom,
      camera.height / 2 * (1 - 1 / zoom) + (camera.height - 18) / zoom
    ).setVisible(true);
  }

  private handleTiledInteraction(interaction: TiledInteractionRuntime): void {
    if (interaction.action === 'enter_door' && interaction.transition) {
      void this.handleTransition(interaction.transition);
      return;
    }
    if (interaction.action === 'dialogue' && interaction.dialogueId) {
      const locked = interaction.requiredFlag && !this.save.worldProgress.flags.includes(interaction.requiredFlag);
      const resolved = interaction.resolvedFlag && this.save.worldProgress.flags.includes(interaction.resolvedFlag);
      const dialogueId = resolved ? interaction.resolvedDialogueId ?? interaction.dialogueId : locked ? interaction.lockedDialogueId : interaction.dialogueId;
      if (!locked) {
        QuestService.recordEvent(this.save, { type: 'interact', targetId: interaction.id });
        SaveService.save(this.save);
      }
      if (dialogueId) this.beginWorldDialogue(DataRegistry.dialogue(dialogueId));
      return;
    }
    if (interaction.action === 'open_crafting') {
      if (!this.save.worldProgress.flags.includes('story:crafting-unlocked')) return;
      const vendor = this.npcs.find(npc => npc.placement.service?.type === 'shop');
      if (vendor?.placement.service?.type === 'shop') {
        this.registry.set('shop.activeId', vendor.placement.service.shopId);
        this.registry.set('shop.vendorName', vendor.placement.name);
      }
      this.player.body.setVelocity(0, 0);
      this.playerVisual.anims.stop();
      this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
      SaveService.save(this.save);
      this.registry.set('shop.returnScene', 'WorldScene');
      this.scene.start('CraftingScene');
      return;
    }
    if (interaction.action === 'heal_ecos') {
      this.useTiledSanctuary(interaction);
      return;
    }
    if (interaction.action === 'pickup_item') {
      this.collectItemPickup(interaction);
      return;
    }
    if (interaction.action === 'pickup_recipe' && interaction.recipeId) {
      const recipe = DataRegistry.recipe(interaction.recipeId);
      CraftingService.unlock(this.save, recipe.id);
      this.finishPickup(interaction, `Has descubierto la receta: ${recipe.name}. Puedes fabricarla en el taller del mercader.`);
      return;
    }
    if (interaction.action === 'pickup_gold') {
      this.collectGoldPickup(interaction);
      return;
    }
    const secretResult = this.veigarSecrets.handle(interaction);
    if (secretResult.handled) {
      if (secretResult.consume) {
        this.tiledInteractions = this.tiledInteractions.filter((entry) => entry !== interaction);
        this.nearbyTiledInteraction = undefined;
      }
      return;
    }
    console.warn(`Interacción Tiled no soportada: "${interaction.action}" (${interaction.id}).`);
  }

  private useTiledSanctuary(interaction: TiledInteractionRuntime): void {
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    const checkpointX = Math.round(this.player.x);
    const checkpointY = Math.round(this.player.y);
    this.save.playerPosition = { x: checkpointX, y: checkpointY };

    SanctuaryService.activate(this.save, {
      sanctuaryId: interaction.sanctuaryId ?? (interaction.id || 'bandle-soraka-shrine'),
      name: `${interaction.sanctuaryId ? interaction.name : 'Santuario'} · ${DataRegistry.map(this.save.currentMapId).name}`,
      mapId: this.save.currentMapId,
      x: checkpointX,
      y: checkpointY
    });
    SaveService.save(this.save);
    this.beginWorldDialogue(DataRegistry.dialogue(interaction.dialogueId ?? 'soraka-sanctuary-prayer'));
  }

  private createStoryMarker(interaction: TiledInteractionRuntime): Phaser.GameObjects.Container {
    const x = interaction.x + interaction.width / 2, y = interaction.y + interaction.height / 2;
    const shadow = this.add.ellipse(0, 6, 24, 7, 0x06141e, 0.3);
    const art = this.add.graphics();
    const kind = interaction.storyMarker;
    if (kind === 'root-chime') {
      const chime = this.add.image(0, -5, 'item-root-chime').setDisplaySize(32, 32);
      const glint = this.add.star(11, -14, 4, 1, 4, 0xffedbc, 0.75);
      this.tweens.add({ targets: glint, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });
      return this.add.container(x, y, [shadow, chime, glint]).setDepth(120 + Math.round(y));
    }
    if (kind === 'dock-repair') {
      const furniture = this.textures.get('world-ionia-interior-furniture');
      if (!furniture.has('fishing-net')) furniture.add('fishing-net', 0, 288, 480, 64, 32);
      const net = this.add.image(18, -19, 'world-ionia-interior-furniture', 'fishing-net').setDisplaySize(48, 24);
      for (const [offset, color] of [[-4, 0xa66b3b], [0, 0xce9457], [4, 0xe0aa6f]]) {
        art.fillStyle(0x513621).fillRoundedRect(-28, offset - 12, 35, 6, 1);
        art.fillStyle(color).fillRect(-27, offset - 11, 32, 4);
      }
      art.fillStyle(0x9b7950).fillRect(-21, -17, 4, 16).fillRect(-3, -17, 4, 16);
      art.fillStyle(0xe7c98b).fillRect(-20, -17, 2, 15).fillRect(-2, -17, 2, 15);
      return this.add.container(x, y, [net, art]).setDepth(120 + Math.round(y));
    }
    if (kind === 'syndra-orb') {
      const aura = this.add.circle(0, -7, 18, 0xa957ec, 0.3);
      art.fillStyle(0x23113b).fillCircle(0, -7, 12);
      art.lineStyle(2, 0xc184ef).strokeCircle(0, -7, 12);
      art.fillStyle(0x62318b).fillCircle(-2, -9, 8);
      art.fillStyle(0xe5b1ff).fillEllipse(-4, -12, 7, 4);
      art.fillStyle(0xc184ef).fillRect(14, -15, 3, 3).fillRect(-16, -3, 2, 2);
      const orb = this.add.container(x, y, [shadow, aura, art]).setDepth(120 + Math.round(y));
      this.tweens.add({ targets: aura, alpha: { from: 0.25, to: 0.50 }, scale: { from: 0.9, to: 1.2 },
        duration: 850, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return orb;
    }
    if (kind === 'memorial') {
      art.fillStyle(0x81968f).fillRect(-12, -16, 24, 24);
      art.lineStyle(1, 0xd5d9c8).lineBetween(-8, -11, 8, -11).lineBetween(-8, -7, 8, -7);
      for (const x of [-9, 0, 9]) {
        art.fillStyle(0xece0dd).fillRect(x-2, 4, 5, 5);
        art.fillStyle(0x929661).fillRect(x, 9, 2, 4);
      }
    } else if (kind === 'letter' || kind === 'scroll') {
      art.fillStyle(0xf0dcad).fillRect(-10, -10, 20, 16);
      art.lineStyle(1, 0x957958).strokeRect(-10, -10, 20, 16).lineBetween(-7,-5,7,-5).lineBetween(-7,-1,5,-1);
      art.fillStyle(0xb95764).fillCircle(4, 2, 3);
    } else if (kind === 'cloth') {
      art.fillStyle(0xa586ad).fillTriangle(-12,6,-5,-14,12,4);
      art.lineStyle(2,0xd7bb90).lineBetween(-5,-12,9,3);
    } else if (kind === 'cartridge') {
      art.fillStyle(0xcaa374).fillRoundedRect(-4,-13,8,21,2);
      art.fillStyle(0xf7d5a2).fillRect(-5,5,10,4);
      art.lineStyle(1,0x6a4946).lineBetween(-2,-8,2,-8).lineBetween(-2,-3,2,-3);
    } else if (kind === 'mask') {
      art.fillStyle(0xe7dcd0).fillEllipse(0,-4,18,24);
      art.fillStyle(0x443047).fillRect(-6,-7,4,3).fillRect(2,-7,4,3);
      art.lineStyle(1,0xa77183).lineBetween(0,-14,-2,2).lineBetween(-2,2,3,5);
    } else {
      art.fillStyle(0x86c9bd).fillCircle(0,-4,10);
      art.lineStyle(2,0xe6d3a4).strokeCircle(0,-4,10).lineBetween(-4,-4,4,-4).lineBetween(0,-8,0,0);
    }
    const glint = this.add.star(13,-15,4,2,5,0xffedbc,0.8);
    const marker = this.add.container(x,y,[shadow,art,glint]).setDepth(120+Math.round(y));
    if (kind === 'memorial') {
      glint.setVisible(false);
      marker.add(this.add.text(0, -24, 'REN', { fontSize: '9px', color: '#eee4ce' }).setOrigin(0.5, 1));
    }
    this.tweens.add({targets:glint,alpha:0.3,duration:950,yoyo:true,repeat:-1});
    return marker;
  }

  private collectItemPickup(interaction: TiledInteractionRuntime): void {
    if (!interaction.itemId) {
      console.warn(`Pickup "${interaction.id}" no tiene itemId.`);
      return;
    }

    const quantity = Math.max(1, Math.round(interaction.quantity ?? 1));
    const item = DataRegistry.item(interaction.itemId);
    WorldActionService.apply(this.save, { type: 'add-item', itemId: interaction.itemId, quantity });
    const name = quantity > 1 ? `${item.name} ×${quantity}` : item.name;
    this.showReward('OBJETO OBTENIDO', name, item.id);
    this.finishPickup(interaction, `Has encontrado: ${name}.`);
  }

  private collectGoldPickup(interaction: TiledInteractionRuntime): void {
    const amount = Math.max(1, Math.round(interaction.gold ?? interaction.quantity ?? 0));
    if (amount <= 0) {
      console.warn(`Pickup "${interaction.id}" no tiene una cantidad de oro válida.`);
      return;
    }

    WorldActionService.apply(this.save, { type: 'add-gold', amount });
    this.finishPickup(interaction, `Has encontrado ${amount} de oro.`);
  }

  private finishPickup(interaction: TiledInteractionRuntime, message: string): void {
    const flagId = this.pickupFlagId(interaction.id);
    WorldActionService.apply(this.save, { type: 'set-flag', id: flagId, value: true });
    QuestService.recordEvent(this.save, { type: 'interact', targetId: interaction.id });
    SaveService.save(this.save);

    interaction.visual?.destroy(true);
    if (interaction.body) {
      this.worldColliders = this.worldColliders.filter((collider) => collider !== interaction.body);
      interaction.body.destroy();
    }
    this.tiledInteractions = this.tiledInteractions.filter((entry) => entry !== interaction);
    this.nearbyTiledInteraction = undefined;

    const dialogue: DialogueDefinition = {
      id: `pickup-dialogue-${interaction.id}`,
      startNodeId: 'inicio',
      nodes: [{ id: 'inicio', speaker: 'Hallazgo', lines: [message] }]
    };
    this.beginWorldDialogue(dialogue);
  }

  private beginWorldDialogue(dialogue: DialogueDefinition): void {
    dialogue = FerryService.menu(dialogue, this.save.currentMapId, this.save.worldProgress.flags);
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.sprintController?.reset();
    this.questHud?.setVisible(false);
    this.dialogueDefinition = dialogue;
    this.dialogueNode = dialogue.nodes.find((entry) => entry.id === dialogue.startNodeId);
    this.dialogueLineIndex = 0;
    this.dialogueChoiceIndex = 0;
    this.dialogueNavDirection = 'none';
    this.renderDialogue();
  }

  private resolveMapSpawn(mapId: string, spawnId?: string): { x: number; y: number } {
    const targetMap = DataRegistry.map(mapId);
    if (spawnId && targetMap.tiled) {
      const cached = this.cache.tilemap.get(targetMap.tiled.key) as unknown;
      const source = (cached as { data?: unknown } | undefined)?.data ?? cached;
      const tiledJson = source as {
        layers?: Array<{
          name?: string;
          type?: string;
          objects?: Array<TiledObjectGeometry & { name?: string }>;
        }>;
      };
      const spawnLayer = tiledJson?.layers?.find((layer) => layer.type === 'objectgroup' && layer.name === 'Spawns');
      const spawnObject = spawnLayer?.objects?.find((object) => object.name === spawnId);
      if (spawnObject) {
        const rect = tiledObjectBounds(spawnObject, 0);
        return {
          x: Math.round(rect.x + rect.width / 2),
          y: Math.round(rect.y + rect.height / 2)
        };
      }
    }

    if (spawnId && targetMap.spawns?.[spawnId]) {
      return { x: targetMap.spawns[spawnId].x, y: targetMap.spawns[spawnId].y };
    }
    if (spawnId) console.warn(`Spawn "${spawnId}" no existe en "${mapId}". Usando spawn por defecto.`);
    return { ...targetMap.spawn };
  }

  private resolveNpcPosition(placement: NpcDefinition): { x: number; y: number } {
    if (placement.spawnId && this.tiledMap) {
      const object = this.tiledMap.getObjectLayer('NpcSpawns')?.objects.find((entry) => entry.name === placement.spawnId);
      if (object) {
        return {
          x: Math.round((object.x ?? 0) + (object.width ?? 0) / 2),
          y: Math.round((object.y ?? 0) + (object.height ?? 0) / 2)
        };
      }
      console.warn(`NpcSpawn "${placement.spawnId}" no existe en "${placement.mapId}". Usando coordenadas de respaldo.`);
    }
    return { x: placement.x, y: placement.y };
  }

  private createNpcs(mapId: string): void {
    const localPlacements = DataRegistry.npcs(mapId).filter((npc) => ConditionService.matchesAll(this.save, npc.conditions));
    const activeFollowers = DataRegistry.npcs()
      .filter((npc) => npc.follower && this.isFollowerActive(npc))
      .filter((npc) => ConditionService.matchesAll(this.save, npc.conditions));
    const placements = [...localPlacements, ...activeFollowers]
      .filter((npc, index, entries) => entries.findIndex((entry) => entry.id === npc.id) === index);

    for (const authoredPlacement of placements) {
      // Keep the same NPC identity and position when her chosen outfit changes.
      let placement = authoredPlacement.id === 'forest-syndra-sanctuary' && this.save.worldProgress.flags.includes('story:syndra-attire')
        ? { ...authoredPlacement, actorId: undefined, championId: 'syndra', overworldScale: 0.5 }
        : authoredPlacement;
      if (placement.id === 'mel-port' && this.save.worldProgress.flags.includes('story:mel-noxus-arrived')) {
        placement = { ...placement, x: 1872, y: 368, behavior: { type: 'patrol', points: [
          { x: 1872, y: 368 }, { x: 1904, y: 368 }
        ], speed: 18, pauseMs: 900 } };
      }
      if (placement.guide?.completionFlag && this.save.worldProgress.flags.includes(placement.guide.completionFlag)) {
        const end = placement.guide.points.at(-1);
        if (end) placement = { ...placement, x: end.x, y: end.y, behavior: { type: 'random', radius: 18, speed: 16, pauseMs: 1600 } };
      }
      if (placement.id.startsWith('riven-tracker')
        && this.save.worldProgress.flags.includes('story:riven-path-cleared')
        && !this.save.worldProgress.flags.includes('story:riven-patrol-retreat-pending')) {
        const x = placement.x + 64;
        placement = { ...placement, x, service: undefined, dialogueId: 'riven-patrol-retired',
          behavior: { type: 'patrol', points: [{ x, y: placement.y }, { x, y: placement.y + 12 }],
            speed: 18, pauseMs: 950 } };
      }
      const following = this.isFollowerActive(placement);
      const previous = this.npcResume?.entries[placement.id]
        ?? (placement.id === 'ionia-jhin-trial' ? this.npcResume?.entries['ionia-jhin-intro'] : undefined);
      const position = previous ?? (following ? this.followerSpawnPosition(placement) : this.resolveNpcPosition(placement));
      const config = placement.championId ? DataRegistry.visualOverworld(placement.championId, placement.formId) : undefined;
      const actorPreset = placement.actorId ? DataRegistry.worldActor(placement.actorId) : undefined;
      const bodyWidth = config?.hitboxWidth ?? actorPreset?.hitboxWidth ?? 18;
      const bodyHeight = config?.hitboxHeight ?? actorPreset?.hitboxHeight ?? 14;
      const body = this.add.rectangle(position.x, position.y, bodyWidth, bodyHeight, 0xffffff, 0);
      this.physics.add.existing(body);
      const physicsBody = body as PhysicsRectangle;
      physicsBody.body.setSize(bodyWidth, bodyHeight);
      physicsBody.body.setCollideWorldBounds(true);
      physicsBody.body.setImmovable(!following);

      const isSolid = actorPreset?.solid !== false;
      const playerCollider = isSolid && !following ? this.physics.add.collider(this.player, physicsBody) : undefined;
      if (placement.behavior.type !== 'static') this.physics.add.collider(physicsBody, this.worldCollisionGroup);
      if (isSolid) {
        for (const other of this.npcs) this.physics.add.collider(physicsBody, other.body);
      }

      const championTextureKey = placement.championId
        ? (placement.formId
          ? placement.championId + '-form-' + placement.formId + '-overworld'
          : placement.championId + '-overworld')
        : null;
      const actorTextureKey = placement.actorId ? `world-actor-${placement.actorId}` : null;
      const textureKey = championTextureKey ?? actorTextureKey;

      let visual: Phaser.GameObjects.Container;
      let sprite: Phaser.GameObjects.Sprite | undefined;

      if (textureKey && this.textures.exists(textureKey)) {
        const scale = placement.overworldScale ?? config?.overworldScale ?? actorPreset?.overworldScale ?? 0.52;
        const offsetY = config?.offsetY ?? actorPreset?.offsetY ?? 0;
        const rotated = Math.abs(placement.visualRotation ?? 0) > 0.01;
        sprite = this.add.sprite(0, rotated ? -6 + offsetY : 7 + offsetY, textureKey, PLAYER_IDLE_FRAME[placement.actorId === 'yordle-messenger' ? (placement.facing === 'left' ? 'right' : placement.facing === 'right' ? 'left' : placement.facing) : placement.facing])
          .setOrigin(0.5, rotated ? 0.5 : 1)
          .setScale(scale)
          .setAngle(placement.visualRotation ?? 0);

        if (placement.echoAppearance) {
          sprite.setTint(0x79e2f2).setAlpha(0.78);
          const echoAura = this.add.ellipse(0, 5, 34, 11, 0x55d8ff, 0.17)
            .setStrokeStyle(1, 0xbef6ff, 0.46);
          visual = this.add.container(position.x, position.y, [echoAura, sprite]);
          this.tweens.add({
            targets: echoAura,
            alpha: { from: 0.10, to: 0.26 },
            scaleX: { from: 0.88, to: 1.16 },
            scaleY: { from: 0.88, to: 1.08 },
            duration: 720,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        } else {
          visual = this.add.container(position.x, position.y, [sprite]);
        }
      } else if (placement.visualType === 'merchant') {
        const bodyShape = this.add.ellipse(0, -5, 30, 29, 0x725744, 1).setStrokeStyle(2, 0x3f3029);
        const scarf = this.add.rectangle(0, -12, 25, 6, UI.colors.goldDark, 1).setStrokeStyle(1, UI.colors.gold);
        const head = this.add.circle(0, -25, 12, 0x8a6a52, 1).setStrokeStyle(2, 0x3f3029);
        const muzzle = this.add.ellipse(0, -21, 18, 10, 0xc4a37f, 1).setStrokeStyle(1, 0x60483a);
        const nose = this.add.circle(0, -24, 2.5, 0x251b17, 1);
        const earLeft = this.add.circle(-9, -31, 4, 0x725744, 1).setStrokeStyle(1, 0x3f3029);
        const earRight = this.add.circle(9, -31, 4, 0x725744, 1).setStrokeStyle(1, 0x3f3029);
        const satchel = this.add.rectangle(13, 0, 10, 14, 0x6d4d22, 1).setStrokeStyle(1, UI.colors.goldDark);
        visual = this.add.container(position.x, position.y, [bodyShape, scarf, earLeft, earRight, head, muzzle, nose, satchel]);
      } else if (placement.visualType === 'sanctuary') {
        const base = this.add.ellipse(0, 2, 42, 17, 0x49647a, 1).setStrokeStyle(2, 0xd7c7ff);
        const lower = this.add.rectangle(0, -8, 27, 22, 0x647f96, 1).setStrokeStyle(2, 0x2d4558);
        const pillar = this.add.rectangle(0, -27, 13, 28, 0x7892aa, 1).setStrokeStyle(2, 0x334d61);
        const halo = this.add.circle(0, -43, 15, 0x7a66c8, 0.22).setStrokeStyle(2, 0xcbbcff, 0.9);
        const star = this.add.star(0, -43, 8, 4, 10, 0xf2e6ff, 1).setStrokeStyle(1, 0x9b7ee8);
        const gem = this.add.circle(0, -21, 4, 0xc6a9ff, 1).setStrokeStyle(1, 0xf3eaff);
        visual = this.add.container(position.x, position.y, [base, lower, pillar, halo, star, gem]);
      } else if (actorPreset?.kind === 'creature') {
        const color = actorPreset.color;
        const bodyShape = this.add.ellipse(0, -5, 24, 17, color, 1).setStrokeStyle(2, 0x24313a);
        const head = this.add.circle(8, -10, 7, color, 1).setStrokeStyle(2, 0x24313a);
        const eye = this.add.circle(10, -12, 1.5, 0xf5f2dc, 1);
        visual = this.add.container(position.x, position.y, [bodyShape, head, eye]);
      } else {
        const color = actorPreset?.color ?? placement.color;
        const torso = this.add.rectangle(0, -5, 18, 22, color, 1).setStrokeStyle(2, 0x132630);
        const head = this.add.circle(0, -20, 10, 0xe9c68d, 1).setStrokeStyle(2, 0x4a3229);
        const earLeft = this.add.ellipse(-10, -21, 7, 12, color, 1).setStrokeStyle(1, 0x4a3229);
        const earRight = this.add.ellipse(10, -21, 7, 12, color, 1).setStrokeStyle(1, 0x4a3229);
        visual = this.add.container(position.x, position.y, [torso, earLeft, earRight, head]);
      }

      visual.setDepth(100 + position.y);
      const runtime: NpcRuntime = {
        placement,
        body: physicsBody,
        visual,
        sprite,
        facing: placement.facing,
        homeX: position.x,
        homeY: position.y,
        patrolIndex: 0,
        pauseUntil: this.time.now + Phaser.Math.Between(250, 900),
        playerCollider
      };
      this.npcs.push(runtime);
      if (previous) {
        runtime.homeX = previous.homeX;
        runtime.homeY = previous.homeY;
        runtime.autoTalkTriggered = previous.autoTalkTriggered;
        runtime.guideArrivalTriggered = previous.guideArrivalTriggered;
        runtime.alerted = previous.alerted;
        runtime.facing = previous.facing;
        runtime.patrolIndex = previous.patrolIndex;
        runtime.target = previous.target;
        runtime.pauseUntil = this.time.now + previous.pauseMs;
        this.syncNpcVisual(runtime, false);
      }

      if (sprite && placement.ambientMotion?.type === 'bounce') {
        const baseY = sprite.y;
        this.tweens.add({
          targets: sprite,
          y: baseY - (placement.ambientMotion.amount ?? 5),
          duration: placement.ambientMotion.durationMs ?? 520,
          yoyo: true,
          repeat: -1,
          hold: 120,
          ease: 'Sine.easeInOut'
        });
      }
    }
  }


  private isFollowerActive(placement: NpcDefinition): boolean {
    return Boolean(placement.follower && this.save.worldProgress.flags.includes(placement.follower.activeFlag));
  }

  private followerSpawnPosition(placement: NpcDefinition): { x: number; y: number } {
    const distance = placement.follower?.followDistance ?? 46;
    const offset: Record<Facing, { x: number; y: number }> = {
      up: { x: 0, y: distance },
      down: { x: 0, y: -distance },
      left: { x: distance, y: 0 },
      right: { x: -distance, y: 0 }
    };
    const delta = offset[this.lastFacing];
    return { x: this.player.x + delta.x, y: this.player.y + delta.y };
  }

  private resetPlayerTrail(): void {
    const forward: Record<Facing, { x: number; y: number }> = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };
    const direction = forward[this.lastFacing];
    this.playerTrail = [];
    for (let distance = 72; distance >= 0; distance -= 8) {
      this.playerTrail.push({
        x: this.player.x - direction.x * distance,
        y: this.player.y - direction.y * distance
      });
    }
  }

  private recordPlayerTrail(): void {
    const last = this.playerTrail[this.playerTrail.length - 1];
    if (!last) {
      this.resetPlayerTrail();
      return;
    }
    if (Phaser.Math.Distance.Between(last.x, last.y, this.player.x, this.player.y) < 6) return;
    this.playerTrail.push({ x: this.player.x, y: this.player.y });
    if (this.playerTrail.length > 120) this.playerTrail.shift();
  }

  private followerTrailTarget(distanceBehind: number): { x: number; y: number } {
    if (this.playerTrail.length === 0) return { x: this.player.x, y: this.player.y };
    let remaining = distanceBehind;
    for (let i = this.playerTrail.length - 1; i > 0; i -= 1) {
      const newer = this.playerTrail[i];
      const older = this.playerTrail[i - 1];
      const segment = Phaser.Math.Distance.Between(newer.x, newer.y, older.x, older.y);
      if (segment <= 0.01) continue;
      if (remaining <= segment) {
        const ratio = remaining / segment;
        return {
          x: Phaser.Math.Linear(newer.x, older.x, ratio),
          y: Phaser.Math.Linear(newer.y, older.y, ratio)
        };
      }
      remaining -= segment;
    }
    return { ...this.playerTrail[0] };
  }

  private updateFollowerNpc(npc: NpcRuntime): void {
    const follower = npc.placement.follower;
    if (!follower || !this.isFollowerActive(npc.placement)) return;

    npc.playerCollider?.destroy();
    npc.playerCollider = undefined;
    npc.body.body.setImmovable(false);

    const target = this.followerTrailTarget(follower.followDistance ?? 46);
    const dx = target.x - npc.body.x;
    const dy = target.y - npc.body.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 170) {
      npc.body.body.reset(target.x, target.y);
      npc.facing = this.lastFacing;
      this.syncNpcVisual(npc, false);
      return;
    }
    if (distance < 3) {
      this.stopNpc(npc);
      return;
    }

    const speed = follower.speed ?? 126;
    npc.body.body.setVelocity((dx / distance) * speed, (dy / distance) * speed);
    npc.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    this.syncNpcVisual(npc, true);
  }

  private completeFollowersForMap(mapId: string): void {
    for (const npc of DataRegistry.npcs()) {
      const follower = npc.follower;
      if (!follower || follower.completeOnMapId !== mapId || !this.isFollowerActive(npc)) continue;
      if (follower.completeAtX !== undefined && follower.completeAtY !== undefined) continue;
      WorldActionService.applyAll(this.save, [
        { type: 'set-flag', id: follower.activeFlag, value: false },
        ...(follower.completionFlag ? [{ type: 'set-flag' as const, id: follower.completionFlag, value: true }] : []),
        ...(follower.completionActions ?? [])
      ]);
      if (follower.completionDialogueId) {
        this.registry.set('world.pendingDialogueId', follower.completionDialogueId);
      }
    }
  }

  private isGuideActive(placement: NpcDefinition): boolean {
    return Boolean(placement.guide && this.save.worldProgress.flags.includes(placement.guide.activeFlag));
  }

  private updateGuideNpc(npc: NpcRuntime): void {
    const guide = npc.placement.guide;
    if (!guide || !this.isGuideActive(npc.placement)) return;
    const points = guide.points;
    if (points.length === 0 || npc.patrolIndex >= points.length) {
      this.stopNpc(npc);
      return;
    }

    const playerDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.body.x, npc.body.y);
    if (playerDistance > (guide.maxLeadDistance ?? 130)) {
      this.stopNpc(npc);
      return;
    }

    const target = points[npc.patrolIndex];
    const dx = target.x - npc.body.x;
    const dy = target.y - npc.body.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 4) {
      npc.body.body.reset(target.x, target.y);
      npc.patrolIndex += 1;
      this.stopNpc(npc);
      return;
    }

    const speed = guide.speed ?? 76;
    npc.body.body.setVelocity((dx / distance) * speed, (dy / distance) * speed);
    npc.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    this.syncNpcVisual(npc, true);
  }

  private updateNpcGuides(): void {
    if (this.dialogueLayer || this.npcEventLock || this.transitioning) return;
    for (const npc of this.npcs) {
      const guide = npc.placement.guide;
      if (!guide || !this.isGuideActive(npc.placement) || npc.guideArrivalTriggered) continue;
      if (npc.patrolIndex < guide.points.length) continue;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.body.x, npc.body.y);
      if (!guide.departOnArrival && distance > (guide.arrivalRadius ?? 88)) continue;

      npc.guideArrivalTriggered = true;
      npc.homeX = npc.body.x; npc.homeY = npc.body.y; npc.target = undefined;
      npc.placement = { ...npc.placement, behavior: { type: 'random', radius: 18, speed: 16, pauseMs: 1600 } };
      WorldActionService.applyAll(this.save, [
        { type: 'set-flag', id: guide.activeFlag, value: false },
        ...(guide.completionFlag ? [{ type: 'set-flag' as const, id: guide.completionFlag, value: true }] : [])
      ]);
      SaveService.save(this.save);
      if (guide.departOnArrival) {
        this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
        SaveService.save(this.save);
        this.scene.restart();
      } else if (guide.arrivalDialogueId) {
        this.beginDialogueDefinition(npc, DataRegistry.dialogue(guide.arrivalDialogueId));
      }
      return;
    }
  }

  private updateFollowerCompletions(): void {
    for (const npc of this.npcs) {
      const follower = npc.placement.follower;
      if (!follower || !this.isFollowerActive(npc.placement)) continue;
      if (follower.completeOnMapId !== this.save.currentMapId) continue;
      if (follower.completeAtX === undefined || follower.completeAtY === undefined) continue;
      const completionRadius = follower.completionRadius ?? 72;
      const playerDistance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        follower.completeAtX,
        follower.completeAtY
      );
      const followerDistance = Phaser.Math.Distance.Between(
        npc.body.x,
        npc.body.y,
        follower.completeAtX,
        follower.completeAtY
      );
      if (playerDistance > completionRadius || followerDistance > completionRadius + 58) continue;

      WorldActionService.applyAll(this.save, [
        { type: 'set-flag', id: follower.activeFlag, value: false },
        ...(follower.completionFlag ? [{ type: 'set-flag' as const, id: follower.completionFlag, value: true }] : []),
        ...(follower.completionActions ?? [])
      ]);
      if (follower.completionDialogueId) {
        this.registry.set('world.pendingDialogueId', follower.completionDialogueId);
      }
      this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
      SaveService.save(this.save);
      this.transitioning = true;
      this.player.body.setVelocity(0, 0);
      this.time.delayedCall(120, () => this.scene.restart());
      return;
    }
  }

  private beginAutoTalkApproach(npc: NpcRuntime): void {
    const config = npc.placement.autoTalk;
    if (!config) return;
    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.updatePlayerVisual('none');
    for (const entry of this.npcs) this.stopNpc(entry);

    const beginMove = (): void => {
      const startX = npc.body.x;
      const startY = npc.body.y;
      const dx = this.player.x - startX;
      const dy = this.player.y - startY;
      const distance = Math.max(0.001, Math.hypot(dx, dy));
      const travel = Math.max(0, distance - (config.approachDistance ?? 42));
      const targetX = startX + (dx / distance) * travel;
      const targetY = startY + (dy / distance) * travel;
      const state = { progress: 0 };

      if (travel < 4) {
        this.npcEventLock = false;
        this.beginNpcInteraction(npc);
        return;
      }

      this.tweens.add({
        targets: state,
        progress: 1,
        duration: Phaser.Math.Clamp((travel / (config.speed ?? 150)) * 1000, 180, 1050),
        ease: 'Quad.easeOut',
        onUpdate: () => {
          const x = Phaser.Math.Linear(startX, targetX, state.progress);
          const y = Phaser.Math.Linear(startY, targetY, state.progress);
          npc.body.body.reset(x, y);
          const stepDx = targetX - x;
          const stepDy = targetY - y;
          npc.facing = Math.abs(stepDx) > Math.abs(stepDy)
            ? (dx < 0 ? 'left' : 'right')
            : (dy < 0 ? 'up' : 'down');
          this.syncNpcVisual(npc, true);
        },
        onComplete: () => {
          npc.body.body.reset(targetX, targetY);
          this.stopNpc(npc);
          this.npcEventLock = false;
          this.beginNpcInteraction(npc);
        }
      });
    };

    if (!config.showAlert) {
      beginMove();
      return;
    }

    const marker = this.add.text(npc.body.x, npc.body.y - 54, '!', {
      fontFamily: UI.font.family,
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#fff4b5',
      stroke: '#3a2b19',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(2600);
    this.tweens.add({
      targets: marker,
      y: marker.y - 10,
      duration: 140,
      yoyo: true,
      ease: 'Quad.easeOut'
    });
    this.time.delayedCall(320, () => {
      marker.destroy();
      beginMove();
    });
  }

  private startNpcDuelSequence(npc: NpcRuntime, duelId: string): void {
    const duel = DataRegistry.duel(duelId);
    const transform = duel.preBattleTransformation;
    if (!transform || !npc.sprite || !npc.placement.championId) {
      this.startNpcDuel(npc, duelId);
      return;
    }

    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.updatePlayerVisual('none');
    for (const entry of this.npcs) this.stopNpc(entry);

    const sprite = npc.sprite;
    const championId = npc.placement.championId;
    const duration = transform.durationMs ?? 1100;
    const targetTexture = championId + '-form-' + transform.formId + '-overworld';
    const targetVisual = DataRegistry.visualOverworld(championId, transform.formId);
    const targetScale = targetVisual?.overworldScale ?? sprite.scaleX * 1.35;
    this.tweens.killTweensOf(sprite);

    this.cameras.main.shake(Math.round(duration * 0.72), 0.005);
    this.tweens.add({
      targets: sprite,
      x: { from: -3, to: 3 },
      duration: 65,
      yoyo: true,
      repeat: 5,
      ease: 'Sine.easeInOut'
    });
    this.tweens.add({
      targets: npc.visual,
      y: npc.visual.y - 9,
      duration: 150,
      yoyo: true,
      repeat: 1,
      ease: 'Quad.easeOut'
    });

    this.time.delayedCall(Math.round(duration * 0.38), () => {
      this.cameras.main.flash(180, 255, 142, 70);
      this.cameras.main.shake(320, 0.012);
      sprite.x = 0;
      if (this.textures.exists(targetTexture)) sprite.setTexture(targetTexture);
      sprite.setFrame(PLAYER_IDLE_FRAME.down);
      sprite.setScale(targetScale * 0.62);
      this.tweens.add({
        targets: sprite,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: Math.round(duration * 0.42),
        ease: 'Back.easeOut'
      });
    });

    this.time.delayedCall(duration, () => {
      npc.facing = 'down';
      this.syncNpcVisual(npc, false);
      this.npcEventLock = false;
      this.startNpcDuel(npc, duelId);
    });
  }

  private playKennenPortalAwakening(npc: NpcRuntime, onComplete: () => void): void {
    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.updatePlayerVisual('none');
    this.facePlayerToward(npc.body.x, npc.body.y);
    for (const entry of this.npcs) this.stopNpc(entry);

    const portalLayer = this.tiledLayers.get('Nuevo Portal');
    if (portalLayer) {
      portalLayer.setVisible(true);
      portalLayer.setAlpha(0);
    }

    const kennX = npc.body.x;
    const kennY = npc.body.y - 18;
    // Portal Mountains is deliberately authored around a centered 4×3 portal at this point.
    // Keep the cinematic target stable even if decorative layer ordering changes.
    const portalX = 672;
    const portalY = 304;

    const stormObjects: Phaser.GameObjects.GameObject[] = [];

    for (let i = 0; i < 3; i += 1) {
      const ring = this.add.circle(kennX, kennY, 22 + i * 8, 0x3dcfff, 0.03)
        .setStrokeStyle(3 - i * 0.5, i === 2 ? 0xdffbff : 0x62dfff, 0.92 - i * 0.16)
        .setDepth(2840)
        .setScale(0.55);
      stormObjects.push(ring);
      this.tweens.add({
        targets: ring,
        scale: 1.65 + i * 0.22,
        alpha: 0,
        duration: 900 + i * 180,
        delay: i * 180,
        repeat: 1,
        ease: 'Sine.easeOut'
      });
    }

    const sparkBurst = (delay: number, count: number, radius: number): void => {
      this.time.delayedCall(delay, () => {
        for (let i = 0; i < count; i += 1) {
          const angle = Phaser.Math.DegToRad((360 / count) * i + Phaser.Math.Between(-12, 12));
          const spark = this.add.circle(kennX, kennY, i % 3 === 0 ? 3 : 2, 0x9aefff, 0.95)
            .setDepth(2842);
          stormObjects.push(spark);
          this.tweens.add({
            targets: spark,
            x: kennX + Math.cos(angle) * (radius + Phaser.Math.Between(-10, 14)),
            y: kennY + Math.sin(angle) * (radius + Phaser.Math.Between(-8, 12)),
            alpha: 0,
            duration: 520 + i * 18,
            ease: 'Quad.easeOut',
            onComplete: () => spark.destroy()
          });
        }
      });
    };

    const lightningArc = (delay: number, jitter: number): void => {
      this.time.delayedCall(delay, () => {
        const graphics = this.add.graphics().setDepth(2844);
        graphics.lineStyle(4, 0xb8f6ff, 0.95);
        let lastX = kennX;
        let lastY = kennY - 10;
        const segments = 7;
        for (let i = 1; i <= segments; i += 1) {
          const t = i / segments;
          const nextX = Phaser.Math.Linear(kennX, portalX, t) + (i === segments ? 0 : Phaser.Math.Between(-jitter, jitter));
          const nextY = Phaser.Math.Linear(kennY - 10, portalY + 18, t) + (i === segments ? 0 : Phaser.Math.Between(-jitter, jitter));
          graphics.lineBetween(lastX, lastY, nextX, nextY);
          lastX = nextX;
          lastY = nextY;
        }
        this.tweens.add({
          targets: graphics,
          alpha: 0,
          duration: 260,
          ease: 'Quad.easeOut',
          onComplete: () => graphics.destroy()
        });
      });
    };

    this.cameras.main.shake(1250, 0.007);
    sparkBurst(180, 12, 62);
    lightningArc(520, 18);
    lightningArc(820, 12);

    this.time.delayedCall(930, () => {
      this.cameras.main.flash(220, 160, 235, 255);
      this.cameras.main.shake(420, 0.015);
      WorldActionService.applyAll(this.save, [
        { type: 'set-flag', id: 'story:kennen-portal-activated', value: true }
      ]);
      SaveService.save(this.save);

      if (portalLayer) {
        portalLayer.setVisible(true);
        this.tweens.add({
          targets: portalLayer,
          alpha: 1,
          duration: 820,
          ease: 'Sine.easeOut'
        });
      }

      const portalRing = this.add.circle(portalX, portalY + 12, 28, 0x65dcff, 0.08)
        .setStrokeStyle(4, 0xbff7ff, 0.95)
        .setDepth(2841)
        .setScale(0.5);
      stormObjects.push(portalRing);
      this.tweens.add({
        targets: portalRing,
        scale: 2.7,
        alpha: 0,
        duration: 900,
        ease: 'Quad.easeOut'
      });
      sparkBurst(1040, 14, 78);
    });

    this.time.delayedCall(2450, () => {
      for (const object of stormObjects) {
        if (object.active) object.destroy();
      }
      if (portalLayer) portalLayer.setAlpha(1).setVisible(true);
      this.npcEventLock = false;
      onComplete();
    });
  }

  private updateNpcDuelSight(): void {
    if (this.dialogueLayer || this.npcEventLock || this.transitioning || this.ledgeJump) return;
    for (const npc of this.npcs) {
      const sight = npc.placement.duelSight;
      const service = npc.placement.service;
      if (!sight || service?.type !== 'duel' || npc.alerted) continue;
      if (this.save.worldProgress.flags.includes(this.duelVictoryFlag(service.duelId))) continue;
      if (!this.save.party.some((champion) => champion.currentHp > 0)) continue;
      if (!this.npcCanSeePlayer(npc, sight.rangeTiles * 32, sight.laneWidth ?? 22)) continue;
      this.beginTrainerAlert(npc);
      return;
    }
  }

  private npcCanSeePlayer(npc: NpcRuntime, range: number, laneWidth: number): boolean {
    const dx = this.player.x - npc.body.x;
    const dy = this.player.y - npc.body.y;
    const halfLane = laneWidth / 2;
    const facing = npc.placement.duelSight?.fixedFacing ? npc.placement.facing : npc.facing;
    const inLane =
      (facing === 'right' && dx > 0 && dx <= range && Math.abs(dy) <= halfLane) ||
      (facing === 'left' && dx < 0 && -dx <= range && Math.abs(dy) <= halfLane) ||
      (facing === 'down' && dy > 0 && dy <= range && Math.abs(dx) <= halfLane) ||
      (facing === 'up' && dy < 0 && -dy <= range && Math.abs(dx) <= halfLane);
    if (!inLane) return false;

    const sightLine = new Phaser.Geom.Line(npc.body.x, npc.body.y, this.player.x, this.player.y);
    for (const collider of this.worldColliders) {
      if (Phaser.Geom.Intersects.LineToRectangle(sightLine, collider.getBounds())) return false;
    }
    return true;
  }

  private beginTrainerAlert(npc: NpcRuntime): void {
    if (npc.placement.duelSight?.fixedFacing) npc.facing = npc.placement.facing;
    npc.alerted = true;
    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.updatePlayerVisual('none');
    for (const entry of this.npcs) this.stopNpc(entry);

    const marker = this.add.text(npc.body.x, npc.body.y - 54, '!', {
      fontFamily: UI.font.family,
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#fff4b5',
      stroke: '#3a2b19',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(Math.max(npc.visual.depth + 1000, this.playerVisual.depth + 1000));

    this.tweens.add({
      targets: marker,
      y: marker.y - 10,
      duration: 150,
      yoyo: true,
      ease: 'Quad.easeOut'
    });

    this.time.delayedCall(360, () => {
      marker.destroy();
      this.approachTrainerForDuel(npc, () => {
        this.npcEventLock = false;
        if (!this.dialogueLayer && !this.transitioning) this.beginNpcInteraction(npc);
      });
    });
  }

  private approachTrainerForDuel(npc: NpcRuntime, onComplete: () => void): void {
    const startX = npc.body.x;
    const startY = npc.body.y;
    const dx = this.player.x - startX;
    const dy = this.player.y - startY;
    const axisDistance = npc.facing === 'left' || npc.facing === 'right' ? Math.abs(dx) : Math.abs(dy);
    const travel = Math.max(0, axisDistance - 42);
    if (travel < 4) {
      onComplete();
      return;
    }

    const directionX = npc.facing === 'right' ? 1 : npc.facing === 'left' ? -1 : 0;
    const directionY = npc.facing === 'down' ? 1 : npc.facing === 'up' ? -1 : 0;
    const targetX = startX + directionX * travel;
    const targetY = startY + directionY * travel;
    const state = { progress: 0 };

    this.tweens.add({
      targets: state,
      progress: 1,
      duration: Math.max(140, (travel / 112) * 1000),
      ease: 'Linear',
      onUpdate: () => {
        const x = startX + (targetX - startX) * state.progress;
        const y = startY + (targetY - startY) * state.progress;
        npc.body.body.reset(x, y);
        this.syncNpcVisual(npc, true);
      },
      onComplete: () => {
        npc.body.body.reset(targetX, targetY);
        this.stopNpc(npc);
        onComplete();
      }
    });
  }

  private updateNpcAutoTalk(): void {
    if (this.dialogueLayer || this.npcEventLock || this.transitioning || this.ledgeJump) return;
    for (const npc of this.npcs) {
      const autoTalk = npc.placement.autoTalk;
      if (!autoTalk || npc.autoTalkTriggered) continue;
      if (autoTalk.activeFlag && !this.save.worldProgress.flags.includes(autoTalk.activeFlag)) continue;
      if (autoTalk.onceFlag && this.save.worldProgress.flags.includes(autoTalk.onceFlag)) continue;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.body.x, npc.body.y);
      if (distance > autoTalk.radius) continue;

      npc.autoTalkTriggered = true;
      if (autoTalk.onceFlag) {
        WorldActionService.applyAll(this.save, [{ type: 'set-flag', id: autoTalk.onceFlag, value: true }]);
        SaveService.save(this.save);
      }
      if (autoTalk.approach) {
        this.beginAutoTalkApproach(npc);
      } else {
        this.beginNpcInteraction(npc);
      }
      return;
    }
  }

  private updateNpcs(): void {
    const now = this.time.now;
    const stoppedFormations = new Set();
    for (const { body, placement } of this.npcs) {
      const behavior = placement.behavior;
      if (behavior.type === 'patrol' && behavior.formationId
        && Phaser.Math.Distance.Between(this.player.x, this.player.y, body.x, body.y) < 46) {
        stoppedFormations.add(behavior.formationId);
      }
    }
    for (const npc of this.npcs) {
      if (this.isFollowerActive(npc.placement)) {
        this.updateFollowerNpc(npc);
        continue;
      }
      if (this.isGuideActive(npc.placement)) {
        this.updateGuideNpc(npc);
        continue;
      }
      const behavior = npc.placement.behavior;
      if (behavior.type === 'static') { this.stopNpc(npc); continue; }
      const playerDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.body.x, npc.body.y);
      if (playerDistance < 46 || now < npc.pauseUntil
        || (behavior.type === 'patrol' && behavior.formationId && stoppedFormations.has(behavior.formationId))) {
        this.stopNpc(npc);
        continue;
      }

      if (!npc.target) {
        if (behavior.type === 'patrol') {
          if (behavior.points.length === 0) { this.stopNpc(npc); continue; }
          npc.target = behavior.points[npc.patrolIndex % behavior.points.length];
        } else {
          npc.target = this.pickRandomNpcTarget(npc, behavior.radius);
          if (!npc.target) { npc.pauseUntil = now + (behavior.pauseMs ?? 1000); this.stopNpc(npc); continue; }
        }
      }

      const dx = npc.target.x - npc.body.x;
      const dy = npc.target.y - npc.body.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 3) {
        npc.body.setPosition(npc.target.x, npc.target.y);
        npc.target = undefined;
        if (behavior.type === 'patrol') npc.patrolIndex = (npc.patrolIndex + 1) % Math.max(1, behavior.points.length);
        npc.pauseUntil = now + (behavior.pauseMs ?? 900);
        this.stopNpc(npc);
        continue;
      }

      const speed = behavior.speed ?? 24;
      npc.body.body.setVelocity((dx / distance) * speed, (dy / distance) * speed);
      npc.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      this.syncNpcVisual(npc, true);
    }
  }

  private stopNpc(npc: NpcRuntime): void {
    npc.body.body.setVelocity(0, 0);
    if (npc.placement.duelSight?.fixedFacing && !npc.alerted) npc.facing = npc.placement.facing;
    this.syncNpcVisual(npc, false);
  }

  private syncNpcVisual(npc: NpcRuntime, moving: boolean): void {
    npc.visual.setPosition(npc.body.x, npc.body.y).setDepth(100 + Math.round(npc.body.y));
    if (!npc.sprite) return;
    // This atlas authors the horizontal rows in right/left order.
    const facing = npc.placement.actorId === 'yordle-messenger'
      ? (npc.facing === 'left' ? 'right' : npc.facing === 'right' ? 'left' : npc.facing)
      : npc.facing;
    if (!moving) { npc.sprite.setFrame(PLAYER_IDLE_FRAME[facing]); return; }
    const rowStart = PLAYER_IDLE_FRAME[facing] - 1;
    const sequence = [0, 1, 2, 1];
    const phase = sequence[Math.floor(this.time.now / 150) % sequence.length];
    npc.sprite.setFrame(rowStart + phase);
  }

  private pickRandomNpcTarget(npc: NpcRuntime, radius: number): { x: number; y: number } | undefined {
    const map = DataRegistry.map(this.save.currentMapId);
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Phaser.Math.FloatBetween(radius * 0.35, radius);
      const x = Phaser.Math.Clamp(npc.homeX + Math.cos(angle) * distance, 24, map.width - 24);
      const y = Phaser.Math.Clamp(npc.homeY + Math.sin(angle) * distance, 24, map.height - 24);
      const blockedByLegacyMap = map.collisions.some((rect) =>
        x >= rect.x - 12 && x <= rect.x + rect.width + 12 && y >= rect.y - 12 && y <= rect.y + rect.height + 12
      );
      const blockedByTiledMap = [...this.tiledLayers].some(([name, layer]) => {
        if (name !== 'Obstacles' && name !== 'Agua' && name !== 'Vallas' && !this.tiledLayerBooleanProperty(layer, 'collides')) return false;
        const tile = layer.getTileAtWorldXY(x, y);
        if (!tile || tile.index < 0) return false;
        if (name === 'Obstacles' || name === 'Agua') {
          const pathTile = this.tiledLayers.get('Paths')?.getTileAtWorldXY(x, y);
          if (pathTile && pathTile.index >= 0) return false;
        }
        return true;
      });
      const blockedByObject = this.worldColliders.some(collider => {
        const bounds = collider.getBounds();
        return x >= bounds.x - 12 && x <= bounds.right + 12 && y >= bounds.y - 9 && y <= bounds.bottom + 9;
      });
      if (!blockedByLegacyMap && !blockedByTiledMap && !blockedByObject) return { x, y };
    }
    return undefined;
  }

  private updateNearbyNpc(): void {
    let best: NpcRuntime | undefined;
    let bestDistance = 54;
    for (const npc of this.npcs) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.body.x, npc.body.y);
      if (distance < bestDistance) { best = npc; bestDistance = distance; }
    }
    this.nearbyNpc = best;
  }

  private beginNpcInteraction(npc: NpcRuntime): void {
    this.stopNpc(npc);
    npc.pauseUntil = this.time.now + 450;
    QuestService.recordEvent(this.save, { type: 'talk', targetId: npc.placement.id });
    WorldActionService.applyAll(this.save, npc.placement.onTalkActions);
    SaveService.save(this.save);
    const service = npc.placement.service;
    if (service?.type === 'shop') {
      this.openNpcShop(npc, service.shopId);
      return;
    }
    if (service?.type === 'sanctuary') {
      this.useSanctuary(npc, service.sanctuaryId);
      return;
    }
    if (service?.type === 'quest') {
      this.useQuestNpc(npc, service.questId);
      return;
    }
    if (service?.type === 'duel') {
      this.useDuelNpc(npc, service.duelId);
      return;
    }
    this.beginNpcDialogue(npc);
  }

  private useDuelNpc(npc: NpcRuntime, duelId: string): void {
    if (duelId === 'orders-siege-final' && !this.save.worldProgress.flags.includes('story:irelia-at-summit')) {
      this.beginWorldDialogue(DataRegistry.dialogue('siege-wait-irelia'));
      return;
    }
    const duel = DataRegistry.duel(duelId);
    const victoryFlag = this.duelVictoryFlag(duel.id);

    if (this.save.worldProgress.flags.includes(victoryFlag)) {
      const dialogue = duel.victoryDialogueId
        ? DataRegistry.dialogue(duel.victoryDialogueId)
        : (npc.placement.dialogueId ? DataRegistry.dialogue(npc.placement.dialogueId) : undefined);
      if (dialogue) this.beginDialogueDefinition(npc, dialogue);
      return;
    }

    if (duel.introDialogueId) {
      this.pendingDuelStart = { npc, duelId };
      this.beginDialogueDefinition(npc, DataRegistry.dialogue(duel.introDialogueId));
      return;
    }

    this.startNpcDuel(npc, duelId);
  }

  private duelVictoryFlag(duelId: string): string {
    return `duel:${duelId}:won`;
  }

  private startNpcDuel(npc: NpcRuntime, duelId: string): void {
    if (this.transitioning || this.ledgeJump || this.dialogueLayer) return;
    const duel = DataRegistry.duel(duelId);
    const healthyParty = this.save.party.filter((champion) => champion.currentHp > 0);
    if (healthyParty.length === 0 || duel.team.length === 0) return;

    const enemyTeam = DuelTeamService.resolve(this.save, duel.team).map((entry) => this.createDuelChampion(entry));
    this.transitioning = true;
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.facePlayerToward(npc.body.x, npc.body.y);
    this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
    SaveService.save(this.save);

    if (duel.format === 'double') {
      if (healthyParty.length < (duel.ally ? 1 : 2) || enemyTeam.length < 2) {
        this.transitioning = false;
        this.beginWorldDialogue({
          id: `duel-double-unavailable-${duel.id}`,
          startNodeId: 'inicio',
          nodes: [{
            id: 'inicio',
            speaker: duel.trainerName,
            lines: ['Para un combate doble necesitas al menos dos Ecos disponibles.']
          }]
        });
        return;
      }

      this.registry.set('battle.doubleSession', {
        id: `duel:${duel.id}`,
        format: 'double',
        kind: 'duel',
        playerTeam: healthyParty,
        aiAlly: duel.ally ? this.createDuelChampion(duel.ally) : undefined,
        enemyTeam,
        trainerName: duel.trainerName,
        rewardGold: duel.rewardGold,
        victoryFlag: this.duelVictoryFlag(duel.id),
        allowFlee: false,
        allowLink: false,
        persistPlayerState: true,
        returnScene: 'WorldScene'
      });
      this.cameras.main.flash(220, 255, 240, 175);
      this.cameras.main.shake(160, 0.0024);
      this.time.delayedCall(320, () => this.scene.start('DoubleBattleScene'));
      return;
    }

    const firstAvailable = healthyParty[0];
    this.registry.remove('battle.activeInstanceId');
    this.registry.remove('battle.participants');
    this.registry.set('battle.activeInstanceId', firstAvailable.instanceId);
    this.registry.set('battle.participants', [firstAvailable.instanceId]);
    this.registry.set('pendingDuel', {
      duelId: duel.id,
      trainerName: duel.trainerName,
      rewardGold: duel.rewardGold,
      victoryFlag: this.duelVictoryFlag(duel.id),
      enemyIndex: 0,
      team: enemyTeam
    });
    this.registry.set('pendingEncounter', {
      zoneId: `duel:${duel.id}`,
      wildChampion: enemyTeam[0]
    });

    this.cameras.main.flash(220, 255, 240, 175);
    this.cameras.main.shake(160, 0.0024);
    this.time.delayedCall(320, () => this.scene.start('BattleScene'));
  }

  private maybeLaunchDoubleBattleSandbox(): void {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const legacyFlag = url.searchParams.get('doubleBattle') === '1';
    const sandboxFlag = url.searchParams.get('sandbox') === '1';
    if (!legacyFlag && !sandboxFlag) return;

    url.searchParams.delete('doubleBattle');
    url.searchParams.delete('sandbox');
    window.history.replaceState({}, '', url.toString());

    this.transitioning = true;
    this.player.body.setVelocity(0, 0);
    this.time.delayedCall(180, () => this.scene.start('BattleSandboxScene'));
  }

  private createDuelChampion(entry: DuelEchoDefinition): ChampionInstance {
    const mastery = Math.max(1, Math.round(entry.mastery));
    const champion: ChampionInstance = {
      instanceId: crypto.randomUUID(),
      championId: entry.championId,
      mastery,
      masteryExperience: 0,
      skillRanks: { ...ProgressionService.defaultSkillRanks(mastery), ...entry.skillRanks },
      unspentSkillPoints: ProgressionService.earnedManualSkillPoints(mastery),
      currentHp: 1,
      runeTraits: [],
      equippedItems: [...(entry.equippedItems ?? [])]
    };
    BattleEngine.initializeCombatant(champion);
    champion.currentHp = BattleEngine.statsFor(champion, entry.formId).hp;
    return champion;
  }

  private openNpcShop(npc: NpcRuntime, shopId: string): void {
    this.captureNpcContinuity();
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.facePlayerToward(npc.body.x, npc.body.y);
    this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
    SaveService.save(this.save);
    this.registry.set('shop.activeId', shopId);
    this.registry.set('shop.vendorName', npc.placement.name);
    this.registry.set('shop.returnScene', 'WorldScene');
    this.scene.start('ShopScene');
  }

  private useSanctuary(npc: NpcRuntime, sanctuaryId: string): void {
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.facePlayerToward(npc.body.x, npc.body.y);
    const checkpointX = Math.round(this.player.x);
    const checkpointY = Math.round(this.player.y);
    this.save.playerPosition = { x: checkpointX, y: checkpointY };
    SanctuaryService.activate(this.save, {
      sanctuaryId,
      name: `${npc.placement.name} · ${DataRegistry.map(this.save.currentMapId).name}`,
      mapId: this.save.currentMapId,
      x: checkpointX,
      y: checkpointY
    });
    SaveService.save(this.save);
    this.beginNpcDialogue(npc);
  }

  private useQuestNpc(npc: NpcRuntime, questId: string): void {
    const quest = DataRegistry.quest(questId);
    let progress = QuestService.progress(this.save, questId);
    let dialogueId: string | undefined;

    if (!progress) {
      QuestService.start(this.save, questId);
      progress = QuestService.progress(this.save, questId);
      dialogueId = quest.dialogues?.start;
    } else if (progress.status === 'ready') {
      dialogueId = quest.dialogues?.ready;
      QuestService.complete(this.save, questId);
      progress = QuestService.progress(this.save, questId);
    } else if (progress.status === 'completed') {
      dialogueId = quest.dialogues?.completed;
    } else {
      dialogueId = quest.dialogues?.active;
    }

    SaveService.save(this.save);
    const dialogue = dialogueId ? DataRegistry.dialogue(dialogueId) : this.fallbackQuestDialogue(npc, quest.title, progress?.status ?? 'active');
    this.beginDialogueDefinition(npc, dialogue);
  }

  private fallbackQuestDialogue(npc: NpcRuntime, questTitle: string, status: 'active' | 'ready' | 'completed'): DialogueDefinition {
    const line = status === 'completed'
      ? `Misión completada: ${questTitle}.`
      : status === 'ready'
        ? 'Has completado los objetivos. Vuelve para cerrar la misión.'
        : 'Sigue los objetivos del diario y vuelve cuando hayas terminado.';
    return {
      id: `fallback-${npc.placement.id}`,
      startNodeId: 'inicio',
      nodes: [{ id: 'inicio', speaker: npc.placement.name, lines: [line] }]
    };
  }

  private beginNpcDialogue(npc: NpcRuntime): void {
    let dialogueId = this.isFollowerActive(npc.placement)
      ? (npc.placement.follower?.travelDialogueId ?? npc.placement.dialogueId)
      : npc.placement.dialogueId;
    if (npc.placement.id === 'rumble-treehouse-first' && this.save.worldProgress.flags.includes('ability:sprint-unlocked')) {
      dialogueId = 'rumble-treehouse-after';
    }
    if (npc.placement.id === 'veigar-house-reveal' && this.save.worldProgress.flags.includes('secret:veigar-echo-awakened')) {
      dialogueId = 'veigar-house-after';
    }
    const variant = npc.placement.dialogueVariants?.find(v => ConditionService.matchesAll(this.save, v.conditions));
    dialogueId = variant?.dialogueId ?? dialogueId;
    if (!dialogueId) return;
    if (dialogueId === 'mel-bastion-entry') dialogueId = MelDiplomacyService.bastionEntryDialogue(this.save.worldProgress.flags);
    this.beginDialogueDefinition(npc, DataRegistry.dialogue(dialogueId));
  }

  private beginDialogueDefinition(npc: NpcRuntime, dialogue: DialogueDefinition): void {
    dialogue = FerryService.menu(dialogue, this.save.currentMapId, this.save.worldProgress.flags);
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.facePlayerToward(npc.body.x, npc.body.y);
    this.sprintController?.reset();
    this.questHud?.setVisible(false);
    this.dialogueDefinition = dialogue;
    this.dialogueNode = dialogue.nodes.find((entry) => entry.id === dialogue.startNodeId);
    this.dialogueLineIndex = 0;
    this.dialogueChoiceIndex = 0;
    this.dialogueNavDirection = 'none';
    this.renderDialogue();
  }

  private facePlayerToward(x: number, y: number): void {
    const dx = x - this.player.x;
    const dy = y - this.player.y;
    this.lastFacing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    this.updatePlayerVisual('none');
  }

  private renderDialogue(): void {
    this.dialogueLayer?.destroy(true);
    const node = this.dialogueNode;
    if (!node) return;
    if (this.worldPlayback && this.dialogueDefinition?.id.startsWith('world-story:')) this.worldPlayback.enter(Number(node.id));
    const atEnd = this.dialogueLineIndex >= node.lines.length - 1;
    const choices = atEnd ? node.choices ?? [] : [];
    const x = 20, width = 920, textWidth = 860;
    const mode = inferNarrativeMode(node.speaker, node.mode);
    const line = node.lines[this.dialogueLineIndex] ?? '';
    const measure = this.add.text(0, 0, line, {
      fontFamily: UI.font.family, fontSize: '18px', wordWrap: { width: textWidth }, lineSpacing: 6
    });
    const bodyHeight = measure.height;
    measure.destroy();
    const choiceHeights = choices.map(choice => {
      const label = this.add.text(0, 0, choice.label, {
        fontFamily: UI.font.family, fontSize: '16px', fontStyle: 'bold', wordWrap: { width: textWidth - 52 }, lineSpacing: 3
      });
      const height = Math.max(48, label.height + 22);
      label.destroy();
      return height;
    });
    const headerHeight = mode === 'speech' ? 64 : 38;
    const controlsHeight = choices.length ? choiceHeights.reduce((a, b) => a + b + 8, 0) : 50;
    const height = Math.max(170, headerHeight + bodyHeight + 18 + controlsHeight + 18);
    const y = 520 - height;
    this.dialoguePanelTop = y;
    const frame = createNarrativeFrame(this, x, y, width, height, node.speaker, line, mode, node.portraitChampionId, true);
    frame.bodyText.setPosition(x + 30, y + headerHeight).setWordWrapWidth(textWidth);
    const objects = frame.objects;
    if (choices.length) {
      let top = y + headerHeight + bodyHeight + 18;
      choices.forEach((choice, index) => {
        const selected = index === this.dialogueChoiceIndex;
        const choiceY = top + choiceHeights[index] / 2;
        const box = this.add.rectangle(x + width / 2, choiceY, textWidth, choiceHeights[index], selected ? UI.colors.goldDark : UI.colors.panelRaised, 0.98)
          .setStrokeStyle(selected ? 3 : 2, selected ? UI.colors.gold : UI.colors.borderSoft)
          .setInteractive({ useHandCursor: true });
        const text = this.add.text(x + 50, choiceY, choice.label, {
          fontFamily: UI.font.family, fontSize: '16px', fontStyle: 'bold',
          color: selected ? UI.text.gold : UI.text.primary,
          wordWrap: { width: textWidth - 52 }, lineSpacing: 3
        }).setOrigin(0, 0.5);
        const cursor = this.add.text(x + 36, choiceY, selected ? '◆' : '', {
          fontFamily: UI.font.family, fontSize: '12px', color: UI.text.gold
        }).setOrigin(0, 0.5);
        box.on(Phaser.Input.Events.POINTER_DOWN, (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
          event.stopPropagation();
          this.dialogueChoiceIndex = index;
          this.chooseDialogue(choice.nextNodeId);
        });
        objects.push(box, text, cursor);
        top += choiceHeights[index] + 8;
      });
    } else {
      const box = this.add.rectangle(x + 810, y + height - 30, 180, 36, UI.colors.panelRaised, 0.98)
        .setStrokeStyle(2, atEnd ? UI.colors.gold : UI.colors.border)
        .setInteractive({ useHandCursor: true });
      const continuesToBattle = Boolean(this.pendingDuelStart || this.worldPlayback?.story.followUpDuelId || this.dialogueDefinition?.id === 'forest-refuge-ready');
      const text = this.add.text(x + 810, y + height - 30, atEnd && !node.nextNodeId && !continuesToBattle ? 'CERRAR' : 'SIGUIENTE', {
        fontFamily: UI.font.family, fontSize: '16px', fontStyle: 'bold', color: atEnd ? UI.text.gold : UI.text.primary
      }).setOrigin(0.5);
      box.on(Phaser.Input.Events.POINTER_DOWN, (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation();
        this.advanceDialogue();
      });
      objects.push(box, text);
    }
    const camera = this.cameras.main, zoom = camera.zoom;
    this.dialogueLayer = this.add.container(camera.width / 2 * (1 - 1 / zoom), camera.height / 2 * (1 - 1 / zoom), objects)
      .setScrollFactor(0).setScale(1 / zoom).setDepth(10000);
  }

  private updateQuestHud(): void {
    const entries = QuestTrackingService.entries(this.save);
    const quest = entries.find(q => q.id === this.trackedQuestId) ?? entries[0];
    this.trackedQuestId = quest?.id;
    const text = quest ? QuestTrackingService.next(this.save, quest.id) : '';
    const step = quest ? (this.save.quests[quest.id]?.currentStepIndex ?? 0) + 1 : 0;
    const key = `${quest?.id}:${step}:${text}:${entries.length}`;
    const progress = JSON.stringify(this.save.quests);
    const blocked = Boolean(this.dialogueLayer || this.npcEventLock || this.affinityTutorialLayer);
    const visible = QuestNoticeService.update(this.questNotice, `${progress}:${key}`, this.game.loop.time, blocked);
    if (key !== this.questHudKey) {
      this.questHud?.destroy(true);
      this.questHud = undefined;
      this.questHudKey = key;
      if (quest) {
        const title = this.add.text(14, 10, `${quest.title} · ${step}/${quest.steps?.length ?? 1}`, {
          fontFamily: UI.font.family, fontSize: '12px', fontStyle: 'bold', color: UI.text.gold,
          wordWrap: { width: 292 }
        });
        const body = this.add.text(14, title.y + title.height + 6, text, {
          fontFamily: UI.font.family, fontSize: '13px', color: UI.text.primary,
          wordWrap: { width: 292 }, lineSpacing: 3
        });
        const footer = entries.length > 1 ? this.add.text(14, body.y + body.height + 7, 'Cambiar misión ›', {
          fontFamily: UI.font.family, fontSize: '11px', color: UI.text.secondary
        }) : undefined;
        const height = (footer ? footer.y + footer.height : body.y + body.height) + 12;
        const panel = this.add.rectangle(0, 0, 320, height, UI.colors.panel, 0.9).setOrigin(0)
          .setStrokeStyle(1, UI.colors.borderSoft).setInteractive({ useHandCursor: entries.length > 1 });
        panel.on(Phaser.Input.Events.POINTER_DOWN, () => {
          this.trackedQuestId = entries[(entries.findIndex(q => q.id === this.trackedQuestId) + 1) % entries.length]?.id;
          this.questHudKey = '';
        });
        this.questHud = this.add.container(0, 0, [panel, title, body, ...(footer ? [footer] : [])])
          .setScrollFactor(0).setDepth(9500);
      }
    }
    const camera = this.cameras.main, zoom = camera.zoom;
    this.questHud?.setScale(1 / zoom)
      .setPosition(camera.width / 2 * (1 - 1 / zoom) + 548 / zoom, camera.height / 2 * (1 - 1 / zoom) + 18 / zoom)
      .setVisible(visible);
  }

  private advanceDialogue(): void {
    if (this.worldPlayback?.busy) return;
    const node = this.dialogueNode;
    if (!node) return;
    if (this.dialogueLineIndex < node.lines.length - 1) {
      this.dialogueLineIndex += 1;
      this.dialogueChoiceIndex = 0;
      this.renderDialogue();
      return;
    }
    if (node.choices?.length || (this.dialogueDefinition?.id === 'mel-port-arrival' && this.approachingPort)) return;
    if (node.nextNodeId) {
      this.chooseDialogue(node.nextNodeId);
      return;
    }
    this.applyDialogueActions(node.actions);
    this.closeDialogue();
  }

  private chooseDialogue(nodeId: string): void {
    const current = this.dialogueNode;
    if (current) {
      const choice = current.choices?.find((entry) => entry.nextNodeId === nodeId);
      this.applyDialogueActions(current.actions);
      this.applyDialogueActions(choice?.actions);
    }

    const next = this.dialogueDefinition?.nodes.find((entry) => entry.id === nodeId);
    if (!next) {
      this.closeDialogue();
      return;
    }
    this.dialogueNode = next;
    this.dialogueLineIndex = 0;
    this.dialogueChoiceIndex = 0;
    this.dialogueNavDirection = 'none';
    this.renderDialogue();
  }

  private applyDialogueActions(actions: readonly import('../data/types').WorldActionDefinition[] | undefined): void {
    if (!actions?.length) return;
    const story = actions.find(action => action.type === 'play-story');
    if (story?.type === 'play-story') this.pendingStoryId = story.storyId;

    const newlyReleased = actions.flatMap((action) => {
      if (action.type !== 'set-flag' || action.value === false) return [];
      const match = /^echo:(.+)-resonance$/.exec(action.id);
      if (!match || this.save.worldProgress.flags.includes(action.id)) return [];
      return [match[1]];
    });

    const priorRecipes = new Set(this.save.unlockedRecipes);
    const priorInventory = { ...this.save.inventory };
    if (WorldActionService.applyAll(this.save, actions)) SaveService.save(this.save);
    for (const recipeId of this.save.unlockedRecipes) {
      if (priorRecipes.has(recipeId)) continue;
      const recipe = DataRegistry.recipe(recipeId);
      this.showReward('RECETA OBTENIDA', recipe.name, recipe.resultItemId);
    }
    for (const [itemId, count] of Object.entries(this.save.inventory)) {
      const gained = count - (priorInventory[itemId] ?? 0);
      if (gained <= 0) continue;
      const item = DataRegistry.item(itemId);
      this.showReward('OBJETO OBTENIDO', gained > 1 ? `${item.name} ×${gained}` : item.name, itemId);
    }
    const startedQuest = actions.find(a => a.type === 'start-quest');
    if (startedQuest?.type === 'start-quest') this.trackedQuestId = startedQuest.questId;
    if (actions.some(a => a.type === 'set-flag' && a.id === 'story:karma-departing' && a.value !== false)) {
      const karma = this.npcs.find(n => n.placement.id === 'ionia-karma-intro');
      if (karma) { karma.patrolIndex = 0; karma.target = undefined; }
    }
    for (const championId of newlyReleased) {
      if (!this.pendingEchoReleaseChampionIds.includes(championId)) {
        this.pendingEchoReleaseChampionIds.push(championId);
      }
    }
  }

  private rewardQueue: Array<{ title: string; name: string; itemId: string }> = [];
  private rewardCard?: Phaser.GameObjects.Container;
  private rewardSave?: SaveGame;

  private showReward(title: string, name: string, itemId: string): void {
    this.rewardQueue.push({ title, name, itemId });
    this.displayNextReward();
  }

  private displayNextReward(): void {
    if (this.rewardCard) return;
    const reward = this.rewardQueue[0];
    if (!reward) return;

    const camera = this.cameras.main;
    const zoom = camera.zoom;
    const panel = this.add.rectangle(0, 0, 420, 112, UI.colors.panel, 0.98)
      .setStrokeStyle(2, UI.colors.gold);
    const icon = drawItemIcon(this, DataRegistry.item(reward.itemId), -150, 0, 72);
    const title = this.add.text(-100, -34, reward.title, {
      fontFamily: UI.font.family, fontSize: '15px', fontStyle: 'bold', color: UI.text.gold
    });
    const label = this.add.text(-100, -6, reward.name, {
      fontFamily: UI.font.family, fontSize: '21px', color: UI.text.primary, wordWrap: { width: 290 }
    });
    const card = this.add.container(camera.width / 2, camera.height / 2 + (88 - camera.height / 2) / zoom,
      [panel, icon, title, label]).setScale(1 / zoom).setScrollFactor(0).setDepth(10010);
    this.rewardCard = card;
    this.time.delayedCall(3600, () => {
      card.destroy(true);
      this.rewardQueue.shift();
      this.rewardCard = undefined;
      this.displayNextReward();
    });
  }

  private maybePlayVeigarEntrance(): void {
    if (this.save.currentMapId !== 'dark_forest') return;
    if (!this.save.worldProgress.flags.includes('secret:veigar-door-open')) return;
    if (this.save.worldProgress.flags.includes('secret:veigar-echo-awakened')) return;
    if (this.save.worldProgress.flags.includes('story:veigar-entrance-seen')) return;

    const npc = this.npcs.find((entry) => entry.placement.id === 'veigar-house-reveal');
    if (!npc) return;

    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.updatePlayerVisual('none');
    for (const entry of this.npcs) this.stopNpc(entry);

    npc.visual.setAlpha(0);
    const burstX = npc.body.x;
    const burstY = npc.body.y - 8;
    const outerRing = this.add.circle(burstX, burstY, 12, 0x7d39bd, 0.18)
      .setStrokeStyle(3, 0xd5a3ff, 0.95)
      .setDepth(2700);
    const innerRing = this.add.circle(burstX, burstY, 7, 0xc568ff, 0.42)
      .setStrokeStyle(2, 0xffffff, 0.82)
      .setDepth(2701);

    this.cameras.main.flash(150, 118, 58, 170);
    this.cameras.main.shake(260, 0.008);
    this.tweens.add({
      targets: outerRing,
      scale: 4.2,
      alpha: 0,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => outerRing.destroy()
    });
    this.tweens.add({
      targets: innerRing,
      scale: 2.7,
      alpha: 0,
      duration: 260,
      ease: 'Quad.easeOut',
      onComplete: () => innerRing.destroy()
    });

    for (let i = 0; i < 9; i += 1) {
      const angle = Phaser.Math.DegToRad(205 + i * 17);
      const spark = this.add.circle(burstX, burstY, i % 3 === 0 ? 3 : 2, 0xc978ff, 0.9)
        .setDepth(2702);
      const distance = 30 + (i % 4) * 11;
      this.tweens.add({
        targets: spark,
        x: burstX + Math.cos(angle) * distance,
        y: burstY + Math.sin(angle) * distance + 18,
        alpha: 0,
        duration: 300 + i * 24,
        ease: 'Sine.easeOut',
        onComplete: () => spark.destroy()
      });
    }

    const playerStartY = this.player.y;
    const playerTargetY = playerStartY + 64;
    const push = { progress: 0 };
    this.tweens.add({
      targets: push,
      progress: 1,
      duration: 280,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        this.player.body.reset(this.player.x, Phaser.Math.Linear(playerStartY, playerTargetY, push.progress));
        this.updatePlayerVisual('none');
      }
    });

    this.time.delayedCall(150, () => {
      npc.visual.setAlpha(1);
      npc.facing = 'down';
      this.syncNpcVisual(npc, false);

      const startX = npc.body.x;
      const startY = npc.body.y;
      const targetX = 736;
      const targetY = 528;
      const exit = { progress: 0 };

      this.tweens.add({
        targets: exit,
        progress: 1,
        duration: 720,
        ease: 'Sine.easeInOut',
        onUpdate: () => {
          const x = Phaser.Math.Linear(startX, targetX, exit.progress);
          const y = Phaser.Math.Linear(startY, targetY, exit.progress);
          npc.body.body.reset(x, y);
          npc.facing = 'down';
          this.syncNpcVisual(npc, true);
        },
        onComplete: () => {
          npc.body.body.reset(targetX, targetY);
          npc.homeX = targetX;
          npc.homeY = targetY;
          npc.facing = 'down';
          this.syncNpcVisual(npc, false);

          WorldActionService.applyAll(this.save, [
            { type: 'set-flag', id: 'story:veigar-entrance-seen', value: true }
          ]);
          this.save.playerPosition = {
            x: Math.round(this.player.x),
            y: Math.round(this.player.y)
          };
          SaveService.save(this.save);

          this.npcEventLock = false;
          this.beginNpcDialogue(npc);
        }
      });
    });
  }

  private playEchoReleaseFromNpc(championId: string, onComplete?: () => void): void {
    const npc = this.npcs.find((entry) => (entry.placement.resonanceChampionId ?? entry.placement.championId) === championId);
    const source = DataRegistry.npcs(this.save.currentMapId).find(entry => (entry.resonanceChampionId ?? entry.championId) === championId);
    const previous = source && this.npcResume?.entries[source.id];
    const config = DataRegistry.visualOverworld(championId, npc?.placement.formId);
    const scale = npc?.placement.overworldScale ?? config?.overworldScale ?? 0.52;
    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.updatePlayerVisual('none');
    const started = EchoReleaseEffect.play(
      this,
      championId,
      {
        x: npc?.body.x ?? previous?.x ?? this.player.x + 22,
        y: npc?.body.y ?? previous?.y ?? this.player.y - 12,
        facingFrame: PLAYER_IDLE_FRAME[npc?.facing ?? previous?.facing ?? 'down'],
        scale
      },
      () => {
        EchoReleaseService.complete(this.save, championId);
        SaveService.save(this.save);
        this.npcEventLock = false;
        onComplete?.();
      }
    );
    if (!started) {
      this.npcEventLock = false;
      onComplete?.();
    }
  }

  private playEchoReleaseSequence(championIds: string[], onComplete?: () => void): void {
    const queue = [...championIds];
    const next = (): void => {
      const championId = queue.shift();
      if (!championId) {
        onComplete?.();
        return;
      }
      if (this.save.worldProgress.flags.includes(`echo:${championId}-release-seen`)) { next(); return; }
      this.playEchoReleaseFromNpc(championId, next);
    };
    next();
  }

  private closeDialogue(): void {
    const closedDialogueId = this.dialogueDefinition?.id;
    const closedStory = closedDialogueId?.startsWith('world-story:') ? storyById(closedDialogueId.slice('world-story:'.length)) : undefined;
    const followUpDuelId = closedStory && this.save.worldProgress.flags.includes(closedStory.completionFlag)
      ? closedStory.followUpDuelId
      : closedDialogueId === 'forest-refuge-ready' && this.save.worldProgress.flags.includes('story:forest-refuge-ready') ? 'ionia-forest-refuge' : undefined;
    const followUpNpc = followUpDuelId ? this.npcs.find(n => n.placement.championId === (followUpDuelId === 'ionia-forest-ivern' ? 'ivern' : 'xayah')) : undefined;
    const ferry = (closedDialogueId === 'noxus-ferry-port' || closedDialogueId?.startsWith('ionia-ferry-') || ['wehle-captain', 'forest-ferryman'].includes(closedDialogueId ?? ''))
      ? FerryService.destination(this.save.currentMapId, this.dialogueNode?.id ?? '', this.save.worldProgress.flags) : undefined;
    this.worldPlayback?.destroy();
    this.worldPlayback = undefined;
    this.worldScriptNpcs.clear();
    const refreshWorld = this.dialogueDefinition?.refreshWorldOnClose;
    const pendingDuel = this.pendingDuelStart ?? (followUpDuelId && followUpNpc && !this.save.worldProgress.flags.includes(this.duelVictoryFlag(followUpDuelId))
      ? { npc: followUpNpc, duelId: followUpDuelId } : undefined);
    const duelStart = (pendingDuel?.duelId === 'ionia-lee-trial' || pendingDuel?.duelId === 'ionia-riven-patrol' || pendingDuel?.duelId.startsWith('ionia-orders-training-')) && this.dialogueNode?.id !== 'entrenar' ? undefined : pendingDuel;
    this.pendingDuelStart = undefined;
    if (this.storyEchoVisual) {
      const echoVisual = this.storyEchoVisual;
      this.storyEchoVisual = undefined;
      this.tweens.add({
        targets: echoVisual,
        alpha: 0,
        scale: 0.82,
        duration: 220,
        ease: 'Sine.easeIn',
        onComplete: () => echoVisual.destroy(true)
      });
    }
    this.dialogueLayer?.destroy(true);
    this.dialogueLayer = undefined;
    this.dialogueDefinition = undefined;
    this.dialogueNode = undefined;
    this.dialogueLineIndex = 0;
    this.dialogueChoiceIndex = 0;
    this.dialogueNavDirection = 'none';
    this.updateNearbyNpc();
    this.updateNearbyTiledInteraction();

    if (this.pendingStoryId) {
      this.captureNpcContinuity();
      const storyId = this.pendingStoryId;
      this.pendingStoryId = undefined;
      this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
      SaveService.save(this.save);
      const story = storyById(storyId);
      if (story && playsInWorld(story)) {
        this.playWorldStory(storyId);
      } else {
        this.registry.set('story.activeId', storyId);
        this.scene.start('StoryScene');
      }
      return;
    }

    if (ferry) { this.sailWithCrew(ferry); return; }

    if (closedDialogueId === 'mel-port-arrival' && this.portArrival) {
      this.portArrival();
      return;
    }

    if (duelStart) {
      if (
        duelStart.duelId === 'kennen-portal-boss'
        && !this.save.worldProgress.flags.includes('story:kennen-portal-activated')
      ) {
        this.playKennenPortalAwakening(duelStart.npc, () => {
          this.startNpcDuelSequence(duelStart.npc, duelStart.duelId);
        });
      } else {
        this.startNpcDuelSequence(duelStart.npc, duelStart.duelId);
      }
      return;
    }

    const releasedChampionIds = [...new Set([...this.pendingEchoReleaseChampionIds, ...this.pendingEchoReleasesHere()])];
    this.pendingEchoReleaseChampionIds = [];

    if (closedDialogueId === 'rumble-treehouse-intro') {
      this.sprintController.refreshUi();
    }
    this.veigarSecrets.onDialogueClosed(closedDialogueId);

    const afterRelease = (): void => {
      if (['forest-yasuo-intro', 'forest-yasuo-after'].includes(closedDialogueId ?? '')
        && this.save.worldProgress.flags.includes('story:yasuo-met')
        && !this.save.worldProgress.flags.includes('story:yasuo-departed')) {
        this.playYasuoDeparture();
        return;
      }
      if (closedDialogueId === 'riven-patrol-won' && this.save.worldProgress.flags.includes('story:riven-patrol-retreat-pending')) {
        WorldActionService.applyAll(this.save, [{ type: 'set-flag', id: 'story:riven-patrol-retreat-pending', value: false }]);
        SaveService.save(this.save);
        this.transitioning = true;
        this.player.body.setVelocity(0, 0);
        const soldiers = this.npcs.filter(npc => ['riven-tracker', 'riven-tracker-second'].includes(npc.placement.id));
        for (const npc of soldiers) {
          this.stopNpc(npc);
          npc.facing = 'right';
          this.syncNpcVisual(npc, true);
          this.tweens.add({ targets: npc.visual, x: npc.placement.x + 64, duration: 900 });
        }
        this.time.delayedCall(920, () => this.scene.restart());
        return;
      }
      if (refreshWorld) {
        this.captureNpcContinuity();
        this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
        SaveService.save(this.save);
        this.scene.restart();
        return;
      }
      if (closedDialogueId === 'tristana-bandle-greeting') {
        this.maybeOpenAffinityTutorial();
      }
    };

    if (releasedChampionIds.length > 0) {
      this.playEchoReleaseSequence(releasedChampionIds, afterRelease);
    } else {
      afterRelease();
    }
  }

  private playWorldStory(id: string): void {
    const story = storyById(id);
    if (!story) return;
    for (const npc of this.npcs) this.stopNpc(npc);
    this.worldPlayback = new OverworldStoryPlayer(this, story, (npcId, championId, actorId) => {
      if (npcId === 'forest-daisy') return this.daisyActor;
      const npc = this.npcs.find(n => n.placement.id === npcId)
        ?? this.npcs.find(n => championId && n.placement.championId === championId)
        ?? this.npcs.find(n => actorId && n.placement.actorId === actorId);
      if (!npc) return undefined;
      this.worldScriptNpcs.add(npc.placement.id);
      return { visual: npc.visual, sprite: npc.sprite,
        setPosition: (x, y) => { npc.body.body.reset(x, y); npc.visual.setPosition(x,y).setDepth(100+y); }
      } satisfies WorldStoryActor;
    });
    this.beginWorldDialogue({id: `world-story:${id}`, startNodeId: '0', refreshWorldOnClose: true,
      nodes: story.beats.map((beat,index) => ({id: String(index),speaker:beat.speaker,mode:beat.speaker?'speech':'narration',
        lines:[beat.text],nextNodeId:index+1<story.beats.length?String(index+1):undefined,
        actions:index===story.beats.length-1?story.completionActions:undefined}))});
  }

  private playNoxusPortArrival(cameraTarget: Phaser.GameObjects.Zone): void {
    const mel = this.npcs.find(npc => npc.placement.id === 'mel-port');
    if (!mel) return;
    const camera = this.cameras.main;
    const dockY = 528;
    const boat = HarborWorld.createBoat(this, { x: 2240, y: 1068 }, -90).setDepth(8000);
    const passenger = this.add.sprite(-5, 23, this.playerVisual.texture.key, PLAYER_IDLE_FRAME.up).setOrigin(0.5, 1)
      .setDisplaySize(PLAYER_VISUAL_SIZE, PLAYER_VISUAL_SIZE);
    const melPassenger = this.add.sprite(8, -12, 'mel-overworld', PLAYER_IDLE_FRAME.down).setOrigin(0.5, 1).setScale(0.54);
    boat.add([passenger, melPassenger]);
    this.playerVisual.setVisible(false);
    mel.visual.setVisible(false);
    this.npcEventLock = true;
    this.player.body.setVelocity(0, 0);
    this.stopNpc(mel);
    camera.stopFollow();
    this.approachingPort = true;
    camera.setZoom(0.46).centerOn(1410, 720);
    this.tweens.add({
      targets: boat, y: dockY, duration: 14500, ease: 'Linear',
      onComplete: () => { this.approachingPort = false; }
    });
    this.time.delayedCall(2100, () => {
      camera.pan(2130, 950, 2400, 'Sine.easeInOut');
      camera.zoomTo(0.92, 2400, 'Sine.easeInOut');
    });
    this.time.delayedCall(4550, () => {
      camera.pan(2130, 590, 9950, 'Linear');
      this.beginWorldDialogue(DataRegistry.dialogue('mel-port-arrival'));
    });
    this.portArrival = () => {
      this.portArrival = undefined;
      camera.zoomTo(1.25, 750, 'Sine.easeInOut');
      camera.pan(2020, 475, 750, 'Sine.easeInOut');
      this.tweens.add({ targets: melPassenger, x: mel.body.x - boat.x, y: mel.body.y - dockY, duration: 750, ease: 'Linear' });
      this.tweens.add({
        targets: passenger, x: this.player.x - boat.x, y: 6, duration: 750, ease: 'Linear',
        onComplete: () => {
          passenger.destroy();
          melPassenger.destroy();
          boat.setDepth(100 + dockY);
          this.playerVisual.setVisible(true);
          mel.visual.setVisible(true);
          mel.facing = 'left';
          this.syncNpcVisual(mel, true);
          this.tweens.add({
            targets: mel.visual, x: 1872, duration: 1800,
            onComplete: () => {
              mel.body.body.reset(1872, mel.body.y);
              mel.facing = 'up';
              this.syncNpcVisual(mel, true);
              this.tweens.add({
                targets: mel.visual, y: 368, duration: 1050,
                onComplete: () => {
                  mel.body.body.reset(1872, 368);
                  mel.homeX = 1872;
                  mel.homeY = 368;
                  mel.placement = { ...mel.placement, behavior: { type: 'patrol', points: [
                    { x: 1872, y: 368 }, { x: 1904, y: 368 }
                  ], speed: 18, pauseMs: 900 } };
                  this.syncNpcVisual(mel, false);
                  camera.pan(this.player.x, this.player.y, 650, 'Sine.easeInOut');
                  camera.zoomTo(WORLD_PIXEL_ZOOM, 650, 'Sine.easeInOut');
                  this.time.delayedCall(650, () => {
                    camera.startFollow(cameraTarget, true, 1, 1);
                    this.npcEventLock = false;
                  });
                }
              });
            }
          });
        }
      });
    };
  }

  private sailWithCrew(destination: { mapId: string; spawn: string }): void {
    const target = this.resolveMapSpawn(destination.mapId, destination.spawn);
    // Talking to the crew is itself the boarding point; preserve the always-open return route.
    this.transitionCooldownUntil = 0;
    void this.handleTransition({ id: 'crew-ferry', x: this.player.x, y: this.player.y, width: 32, height: 32,
      targetMapId: destination.mapId, targetX: target.x, targetY: target.y });
  }

  private drawJhinAftermath(): void {
    if (this.save.currentMapId !== 'jo07_wehle' || !this.save.worldProgress.flags.includes('story:ionia-jhin-third')
      || this.save.worldProgress.flags.includes('story:ionia-jhin-location-known')) return;
    this.add.sprite(656,1222,'world-actor-ionia-pescador',1).setOrigin(.5,.5).setScale(.54).setAngle(90).setDepth(1332);
  }

  private playYasuoDeparture(): void {
    const npc = this.npcs.find(n => n.placement.id === 'forest-yasuo');
    if (!npc) return;
    this.npcEventLock = true;
    this.questHud?.setVisible(false);
    this.player.body.setVelocity(0, 0);
    for (const entry of this.npcs) this.stopNpc(entry);
    npc.facing = 'right';
    this.departingNpcId = npc.placement.id;
    this.syncNpcVisual(npc, false);
    WindDepartureEffect.play(this, npc.visual, () => {
      WorldActionService.apply(this.save, { type: 'set-flag', id: 'story:yasuo-departed' });
      this.captureNpcContinuity();
      this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
      SaveService.save(this.save);
      this.scene.restart();
    });
  }

  private captureNpcContinuity(): void {
    this.registry.set('world.npcResume', { mapId: this.save.currentMapId, save: this.save,
      entries: Object.fromEntries(this.npcs.map(npc => [npc.placement.id, { x: npc.body.x, y: npc.body.y,
        homeX: npc.homeX, homeY: npc.homeY, autoTalkTriggered: npc.autoTalkTriggered,
        guideArrivalTriggered: npc.guideArrivalTriggered, alerted: npc.alerted,
        facing: npc.facing, patrolIndex: npc.patrolIndex, target: npc.target ? { ...npc.target } : undefined,
        pauseMs: Math.max(0, npc.pauseUntil - this.time.now) }])) } satisfies NpcResume);
  }

  private pendingEchoReleasesHere(): string[] {
    if (this.registry.get('world.pendingDialogueId') || this.pendingStoryId) return [];
    return EchoReleaseService.pending(this.save).filter(id => {
      const source = DataRegistry.npcs(this.save.currentMapId).find(npc => (npc.resonanceChampionId ?? npc.championId) === id);
      if (!source) return false;
      const npc = this.npcs.find(npc => (npc.placement.resonanceChampionId ?? npc.placement.championId) === id);
      const origin = npc?.body ?? this.npcResume?.entries[source.id];
      if (origin && !this.cameras.main.worldView.contains(origin.x, origin.y - 30)) return false;
      return !origin || Math.hypot(origin.x - this.player.x, origin.y - this.player.y) <= (id === 'gnar' || id === 'kennen' ? 80 : 190);
    });
  }

  private maybeOpenAffinityTutorial(): void {
    if (!this.save.worldProgress.flags.includes('story:type-tutorial-pending')) return;
    if (this.save.worldProgress.flags.includes('story:type-tutorial-seen')) {
      WorldActionService.applyAll(this.save, [{ type: 'set-flag', id: 'story:type-tutorial-pending', value: false }]);
      SaveService.save(this.save);
      return;
    }
    this.affinityTutorialStep = 0;
    this.renderAffinityTutorial();
  }

  private handleAffinityTutorialInput(actionA: boolean, actionB: boolean): void {
    if (actionB) {
      this.closeAffinityTutorial();
      return;
    }
    if (!actionA) return;
    if (this.affinityTutorialStep >= 2) {
      this.closeAffinityTutorial();
      return;
    }
    this.affinityTutorialStep += 1;
    this.renderAffinityTutorial();
  }

  private renderAffinityTutorial(): void {
    this.affinityTutorialLayer?.destroy(true);
    const objects: Phaser.GameObjects.GameObject[] = [];
    const panel = this.add.rectangle(480, 270, 820, 420, UI.colors.panel, 0.99)
      .setStrokeStyle(3, UI.colors.gold);
    objects.push(panel);
    objects.push(this.add.text(480, 92, 'TRISTANA · TIPOS Y AFINIDADES', {
      fontFamily: UI.font.family,
      fontSize: '22px',
      fontStyle: 'bold',
      color: UI.text.gold
    }).setOrigin(0.5));

    const texture = this.textures.exists('tristana-overworld') ? 'tristana-overworld' : PLAYER_TEXTURE_KEY;
    const tristana = this.add.sprite(675, 300, texture, PLAYER_IDLE_FRAME.left)
      .setOrigin(0.5, 1)
      .setScale(texture === 'tristana-overworld' ? 0.95 : 0.72);
    objects.push(tristana);

    const step = this.affinityTutorialStep;
    const title = step === 0
      ? '1 · CADA ECO TIENE UNO O DOS TIPOS'
      : step === 1
        ? '2 · LOS TIPOS CREAN VENTAJAS Y DEBILIDADES'
        : '3 · LEE EL COMBATE ANTES DE ATACAR';
    objects.push(this.add.text(120, 138, title, {
      fontFamily: UI.font.family,
      fontSize: '16px',
      fontStyle: 'bold',
      color: UI.text.primary
    }));

    if (step === 0) {
      objects.push(this.add.text(120, 185,
        'Tristana es MARCIAL. Las habilidades ofensivas también pueden tener un tipo.\nNo basta con mirar el daño: importa contra qué tipo estás atacando.',
        { fontFamily: UI.font.family, fontSize: '17px', color: UI.text.primary, wordWrap: { width: 470 } }
      ));
      const badge = this.add.rectangle(300, 310, 190, 48, 0x17384a, 1).setStrokeStyle(2, UI.colors.borderSoft);
      const label = this.add.text(300, 310, 'MARCIAL', {
        fontFamily: UI.font.family, fontSize: '18px', fontStyle: 'bold', color: UI.text.accent
      }).setOrigin(0.5);
      objects.push(badge, label);
    } else if (step === 1) {
      const result = TypeEffectivenessService.multiplier('espiritual', ['marcial']);
      objects.push(this.add.text(120, 184,
        'Un ataque ESPIRITUAL golpea con ventaja a un objetivo MARCIAL.',
        { fontFamily: UI.font.family, fontSize: '17px', color: UI.text.primary, wordWrap: { width: 480 } }
      ));
      const attacker = this.add.rectangle(230, 300, 190, 48, 0x17384a, 1).setStrokeStyle(2, UI.colors.borderSoft);
      const attackerLabel = this.add.text(230, 300, 'ESPIRITUAL', {
        fontFamily: UI.font.family, fontSize: '16px', fontStyle: 'bold', color: UI.text.accent
      }).setOrigin(0.5);
      const resultLabel = this.add.text(420, 300, '▲  EFICAZ ×' + result.multiplier.toFixed(2).replace('.', ','), {
        fontFamily: UI.font.family, fontSize: '17px', fontStyle: 'bold', color: UI.text.gold
      }).setOrigin(0.5);
      objects.push(attacker, attackerLabel, resultLabel);
      this.tweens.add({ targets: [attacker, attackerLabel], x: '+=42', duration: 360, yoyo: true, ease: 'Quad.easeInOut' });
      this.tweens.add({ targets: tristana, alpha: { from: 1, to: 0.45 }, duration: 120, delay: 330, yoyo: true, repeat: 1 });
    } else {
      const result = TypeEffectivenessService.multiplier('marcial', ['runico']);
      objects.push(this.add.text(120, 178,
        'MARCIAL también es eficaz contra RÚNICO. En combate, ▲ indica ventaja y ▼ que el rival resiste.\nUsa esos avisos para cambiar de habilidad o de Eco antes de malgastar un turno.',
        { fontFamily: UI.font.family, fontSize: '17px', color: UI.text.primary, wordWrap: { width: 500 } }
      ));
      objects.push(this.add.text(300, 316, 'MARCIAL  →  RÚNICO', {
        fontFamily: UI.font.family, fontSize: '19px', fontStyle: 'bold', color: UI.text.accent
      }).setOrigin(0.5));
      objects.push(this.add.text(300, 354, '▲  EFICAZ ×' + result.multiplier.toFixed(2).replace('.', ','), {
        fontFamily: UI.font.family, fontSize: '17px', fontStyle: 'bold', color: UI.text.gold
      }).setOrigin(0.5));
    }

    objects.push(this.add.text(480, 447, step >= 2 ? 'A · CERRAR' : 'A · SIGUIENTE    B · CERRAR', {
      fontFamily: UI.font.family, fontSize: '14px', fontStyle: 'bold', color: UI.text.secondary
    }).setOrigin(0.5));

    const zoom = this.cameras.main.zoom;
    const hudX = (this.cameras.main.width / 2) * (1 - 1 / zoom);
    const hudY = (this.cameras.main.height / 2) * (1 - 1 / zoom);
    this.affinityTutorialLayer = this.add.container(hudX, hudY, objects)
      .setScrollFactor(0)
      .setScale(1 / zoom)
      .setDepth(12000);
  }

  private closeAffinityTutorial(): void {
    this.affinityTutorialLayer?.destroy(true);
    this.affinityTutorialLayer = undefined;
    WorldActionService.applyAll(this.save, [
      { type: 'set-flag', id: 'story:type-tutorial-pending', value: false },
      { type: 'set-flag', id: 'story:type-tutorial-seen', value: true }
    ]);
    SaveService.save(this.save);
  }

  private createMenuButton(): void {
    const button = this.add.circle(708, 150, 18, UI.colors.panel, 0.62)
      .setStrokeStyle(2, UI.colors.border, 0.62)
      .setScrollFactor(0)
      .setDepth(4000)
      .setInteractive({ useHandCursor: true });
    this.add.text(708, 150, '☰', {
      fontFamily: UI.font.family, fontSize: '16px', fontStyle: 'bold', color: UI.text.primary
    }).setOrigin(0.5).setScrollFactor(0).setDepth(4001).setAlpha(0.9);
    button.on(Phaser.Input.Events.POINTER_DOWN, () => this.openMenu());
  }

  private openMenu(): void {
    if (this.transitioning || this.ledgeJump || this.dialogueLayer) return;
    this.save.playerPosition = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
    this.player.body.setVelocity(0, 0);
    this.questHud?.setVisible(false);
    this.scene.launch('MenuScene');
    this.scene.pause();
  }

  private ensurePlayerAnimations(): void {
    const create = (key: string, start: number, end: number): void => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(PLAYER_TEXTURE_KEY, { start, end }),
        frameRate: 5,
        repeat: -1
      });
    };
    create(PLAYER_ANIMATIONS.down, 0, 2);
    create(PLAYER_ANIMATIONS.up, 3, 5);
    create(PLAYER_ANIMATIONS.left, 6, 8);
    create(PLAYER_ANIMATIONS.right, 9, 11);
  }

  private syncPlayerRender(): void {
    // Arcade applies its final body position during POST_UPDATE. Render and follow
    // the same rounded position so the player cannot lag behind the camera.
    const jump = this.ledgeJump;
    const arc = jump ? Math.sin(Phaser.Math.Clamp((this.time.now - jump.startedAt) / jump.durationMs, 0, 1) * Math.PI) * 12 : 0;
    this.playerVisual.setPosition(Math.round(this.player.x), Math.round(this.player.y + 6 - arc));
    this.playerVisual.setDepth(100 + Math.round(this.player.y));
  }

  private updatePlayerVisual(direction: MoveDirection): void {
    this.playerVisual.setPosition(Math.round(this.player.x), Math.round(this.player.y) + 6);
    this.playerVisual.setDisplaySize(PLAYER_VISUAL_SIZE, PLAYER_VISUAL_SIZE);
    this.playerVisual.setDepth(100 + Math.round(this.player.y));
    if (direction === 'none') {
      this.playerVisual.anims.stop();
      this.playerVisual.setFrame(PLAYER_IDLE_FRAME[this.lastFacing]);
      return;
    }
    this.playerVisual.anims.play(PLAYER_ANIMATIONS[direction], true);
  }

  private createPlayer(x: number, y: number): void {
    const body = this.add.rectangle(x, y, 16, 10, 0xffffff, 0);
    this.physics.add.existing(body);
    this.player = body as PhysicsRectangle;
    this.player.body.setSize(16, 10);
    this.player.body.setCollideWorldBounds(true);
    this.playerVisual = this.add.sprite(Math.round(x), Math.round(y) + 6, PLAYER_TEXTURE_KEY, PLAYER_IDLE_FRAME.down)
      .setOrigin(0.5, 1)
      .setDisplaySize(PLAYER_VISUAL_SIZE, PLAYER_VISUAL_SIZE)
      .setDepth(100 + Math.round(y));
  }

  private createCollision(rect: RectDefinition): void {
    const collider = this.add.rectangle(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
      rect.width,
      rect.height,
      0x000000,
      0
    );
    this.worldCollisionGroup.add(collider);
    this.worldColliders.push(collider);
  }

  private createEncounterZone(zone: EncounterZoneDefinition): void {
    this.add.zone(zone.x + zone.width / 2, zone.y + zone.height / 2, zone.width, zone.height);
  }

  private createTransition(transition: TransitionDefinition): void {
    const zone = this.add.zone(
      transition.x + transition.width / 2,
      transition.y + transition.height / 2,
      transition.width,
      transition.height
    );
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player, zone as PhysicsZone, () => {
      void this.handleTransition(transition);
    });
  }

  private async handleTransition(transition: TransitionDefinition): Promise<void> {
    if (this.transitioning || this.ledgeJump || this.time.now < this.transitionCooldownUntil || this.dialogueLayer) return;

    if (this.save.currentMapId === 'bandle_village' && transition.targetMapId === 'three-house'
      && !this.save.worldProgress.flags.includes('story:treehouse-open')) {
      this.player.body.setVelocity(0, 0);
      this.transitionCooldownUntil = this.time.now + 700;
      this.beginWorldDialogue(DataRegistry.dialogue('bandle-treehouse-closed'));
      return;
    }

    const guardDialogue = MelDiplomacyService.cityCheckpoint(
      this.save.currentMapId, transition.targetMapId, this.save.worldProgress.flags, this.save.worldProgress.unlockedZones);
    if (guardDialogue) {
      this.transitionCooldownUntil = this.time.now + 700;
      this.beginWorldDialogue(DataRegistry.dialogue(guardDialogue));
      return;
    }

    const diplomacyDialogue = MelDiplomacyService.beforeTransition(
      this.save.currentMapId, transition.targetMapId, this.save.worldProgress.flags);
    if (diplomacyDialogue) {
      this.transitionCooldownUntil = this.time.now + 700;
      this.beginWorldDialogue(DataRegistry.dialogue(diplomacyDialogue));
      return;
    }

    if (!ConditionService.matchesAll(this.save, transition.conditions ?? [])) {
      this.transitionCooldownUntil = this.time.now + 700;
      this.player.body.setVelocity(0, 0);
      this.playerVisual.anims.stop();
      if (this.save.currentMapId === 'bandle_village' && transition.targetMapId === 'portal_mountains') {
        this.beginWorldDialogue(DataRegistry.dialogue('bandle-north-guard-closed'));
      } else if (transition.blockedDialogueId) {
        this.beginWorldDialogue(DataRegistry.dialogue(transition.blockedDialogueId));
      } else if (transition.blockedMessage) {
        this.beginWorldDialogue({
          id: `transition-blocked-${transition.id}`,
          startNodeId: 'blocked',
          nodes: [{
            id: 'blocked',
            speaker: '',
            lines: [transition.blockedMessage]
          }]
        });
      }
      return;
    }

    this.transitioning = true;
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.encounterDistanceAccumulator = 0;
    this.cameras.main.fadeOut(160, 20, 15, 28);
    await new Promise<void>((resolve) => {
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => resolve());
    });

    const previousMapId = this.save.currentMapId;
    if (this.save.currentMapId === 'jo05_placidium_pagoda_upper' && this.save.worldProgress.flags.includes('story:karma-departing')) {
      WorldActionService.applyAll(this.save, [
        { type: 'set-flag', id: 'story:karma-departing', value: false },
        { type: 'set-flag', id: 'story:karma-departed' }
      ]);
    }
    this.save.currentMapId = transition.targetMapId;
    this.save.playerPosition = { x: transition.targetX, y: transition.targetY };
    this.syncWorldProgress(transition.targetMapId);
    this.completeFollowersForMap(transition.targetMapId);
    SaveService.save(this.save);

    if (transition.targetMapId === previousMapId) {
      this.player.setPosition(transition.targetX, transition.targetY);
      this.playerVisual.setPosition(Math.round(transition.targetX), Math.round(transition.targetY) + 6);
      this.resetPlayerTrail();
      for (const npc of this.npcs) {
        if (!this.isFollowerActive(npc.placement)) continue;
        const position = this.followerSpawnPosition(npc.placement);
        npc.body.body.reset(position.x, position.y);
        this.syncNpcVisual(npc, false);
      }
      this.cameras.main.fadeIn(160, 20, 15, 28);
      this.transitionCooldownUntil = this.time.now + 500;
      this.encounterCooldownUntil = this.time.now + 700;
      this.transitioning = false;
      return;
    }
    this.scene.restart();
  }

  private syncWorldProgress(mapId: string): void {
    const map = DataRegistry.map(mapId);
    if (map.regionId && map.zoneId) {
      this.save.worldProgress.currentRegionId = map.regionId;
      this.save.worldProgress.currentZoneId = map.zoneId;
      if (!this.save.worldProgress.unlockedRegions.includes(map.regionId)) this.save.worldProgress.unlockedRegions.push(map.regionId);
      if (!this.save.worldProgress.unlockedZones.includes(map.zoneId)) this.save.worldProgress.unlockedZones.push(map.zoneId);
      QuestService.recordEvent(this.save, { type: 'visit', targetId: map.zoneId });
      return;
    }
    this.save.worldProgress.currentRegionId = 'bandle-city';
    if (mapId === 'clearing') this.save.worldProgress.currentZoneId = 'portal-clearing';
    const routeZoneId: Record<string, string> = { dark_forest: 'dark-forest', gnar_valley: 'gnar-valley', gnar_cave: 'gnar-cave', angar_corki: 'corki-hangar', portal_mountains: 'portal-mountains' };
    if (routeZoneId[mapId]) {
      this.save.worldProgress.currentZoneId = routeZoneId[mapId];
      if (!this.save.worldProgress.unlockedZones.includes(routeZoneId[mapId])) {
        this.save.worldProgress.unlockedZones.push(routeZoneId[mapId]);
      }
    }
    if (mapId === 'bandle_village' || mapId === 'three-house' || mapId.startsWith('bandle_house_')) {
      this.save.worldProgress.currentZoneId = 'bandle-village';
      if (!this.save.worldProgress.unlockedZones.includes('bandle-village')) {
        this.save.worldProgress.unlockedZones.push('bandle-village');
      }
    }
    QuestService.recordEvent(this.save, { type: 'visit', targetId: this.save.worldProgress.currentZoneId });
  }

  private maybeOpenPendingWorldDialogue(): void {
    if (this.dialogueLayer || this.transitioning) return;
    const dialogueId = this.registry.get('world.pendingDialogueId') as string | undefined;
    if (!dialogueId) return;
    this.registry.remove('world.pendingDialogueId');
    this.beginWorldDialogue(DataRegistry.dialogue(dialogueId));
  }

  private maybeTriggerBandleFirstEcho(): boolean {
    if (this.save.worldProgress.currentRegionId !== 'bandle-city') return false;
    if (this.save.worldProgress.currentZoneId !== 'portal-clearing') return false;
    if (!this.save.worldProgress.flags.includes('story:first-echo-pending')) return false;
    if (!this.save.worldProgress.flags.includes('story:lulu-helped-teemo')) return false;

    // El Eco se manifiesta en la zona central-baja del claro. Esperamos a que
    // Raze esté cerca para que toda la aparición entre ya dentro de cámara.
    const echoCenterX = 512;
    const echoCenterY = 455;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, echoCenterX, echoCenterY) > 110) return false;

    const alreadyOwnsTeemo = [...this.save.party, ...this.save.storage].some((echo) => echo.championId === 'teemo');
    if (alreadyOwnsTeemo) {
      WorldActionService.applyAll(this.save, [
        { type: 'set-flag', id: 'story:first-echo-pending', value: false },
        { type: 'set-flag', id: 'story:first-echo-linked', value: true }
      ]);
      SaveService.save(this.save);
      return false;
    }

    const changed = WorldActionService.applyAll(this.save, [
      { type: 'grant-echo', championId: 'teemo', mastery: 2 },
      { type: 'set-flag', id: 'story:first-echo-pending', value: false },
      { type: 'set-flag', id: 'story:first-echo-linked', value: true }
    ]);
    if (!changed) return false;

    SaveService.save(this.save);
    this.player.body.setVelocity(0, 0);
    this.playerVisual.anims.stop();
    this.cameras.main.flash(220, 120, 220, 255);
    this.cameras.main.shake(180, 0.004);
    this.showTeemoEchoManifestation();
    this.beginWorldDialogue({
      id: 'story-first-echo-teemo',
      startNodeId: 'inicio',
      nodes: [{
        id: 'inicio',
        speaker: 'RESONANCIA',
        mode: 'event',
        lines: [
          'La hierba se agita aunque no sopla viento.',
          'Una figura azulada toma la forma de Teemo frente a ti. No parece del todo física.',
          'La resonancia no huye ni ataca. Se aferra al mismo instante que compartiste con Teemo.',
          'El Eco de Teemo se ha vinculado contigo.'
        ]
      }]
    });
    return true;
  }

  private showTeemoEchoManifestation(): void {
    this.storyEchoVisual?.destroy(true);

    const texture = this.textures.exists('teemo-overworld') ? 'teemo-overworld' : PLAYER_TEXTURE_KEY;
    const echoX = 472;
    const echoY = 455;
    this.lastFacing = echoX >= this.player.x ? 'right' : 'left';
    this.playerVisual.anims.stop();
    this.playerVisual.setFrame(PLAYER_IDLE_FRAME[this.lastFacing]);

    const groundGlow = this.add.ellipse(0, 6, 34, 10, 0x55d8ff, 0.15)
      .setStrokeStyle(1, 0xbef6ff, 0.42);
    const spirit = this.add.sprite(0, 7, texture, PLAYER_IDLE_FRAME.right)
      .setOrigin(0.5, 1)
      .setScale(texture === 'teemo-overworld' ? 0.58 : 0.48)
      .setTint(0x79e2f2)
      .setAlpha(0.80);

    this.storyEchoVisual = this.add.container(echoX, echoY, [groundGlow, spirit])
      .setAlpha(0)
      .setDepth(900 + echoY);

    this.tweens.add({
      targets: this.storyEchoVisual,
      alpha: 1,
      duration: 520,
      ease: 'Sine.easeOut'
    });
    this.tweens.add({
      targets: groundGlow,
      alpha: { from: 0.08, to: 0.24 },
      scaleX: { from: 0.88, to: 1.14 },
      duration: 680,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    let previousX = echoX;
    this.tweens.add({
      targets: this.storyEchoVisual,
      x: 552,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      hold: 180,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const echo = this.storyEchoVisual;
        if (!echo?.active || !spirit.active) return;
        const movingRight = echo.x >= previousX;
        const facing: Facing = movingRight ? 'right' : 'left';
        const rowStart = PLAYER_IDLE_FRAME[facing] - 1;
        const sequence = [0, 1, 2, 1];
        const phase = sequence[Math.floor(this.time.now / 150) % sequence.length];
        spirit.setFrame(rowStart + phase);
        previousX = echo.x;
        echo.setDepth(900 + Math.round(echo.y));
      }
    });
    this.tweens.add({
      targets: this.storyEchoVisual,
      y: echoY - 4,
      duration: 720,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  private updateEncounterState(delta: number): void {
    // Story games begin before the player has linked a first Eco.
    // Wild encounters stay dormant until there is at least one usable party member.
    if (!this.save.party.some((champion) => champion.currentHp > 0)) return;

    const zone = this.findActiveEncounterZone();
    const moving = this.player.body.velocity.x !== 0 || this.player.body.velocity.y !== 0;
    if (!zone || !moving || this.time.now < this.encounterCooldownUntil) return;

    this.encounterDistanceAccumulator += (this.moveSpeed * delta) / 1000;
    while (this.encounterDistanceAccumulator >= this.encounterStepDistance) {
      this.encounterDistanceAccumulator -= this.encounterStepDistance;
      if (Math.random() <= this.encounterChancePerStep) {
        this.startEncounter(zone);
        return;
      }
    }
  }

  private findActiveEncounterZone(): EncounterZoneDefinition | null {
    const map = DataRegistry.map(this.save.currentMapId);
    if (map.tiled?.disableWildEncounters) return null;
    const x = this.player.x;
    const y = this.player.y;

    if (map.tiled && this.tiledTallGrassLayer) {
      const tile = this.tiledTallGrassLayer.getTileAtWorldXY(x, y);
      if (tile && tile.index >= 0) {
        const encounterTableId = map.tiled.encounterTableId ?? 'bandle-meadow';
        const { regionId, zoneId } = encounterLocation(map);
        if (EchoAppearanceService.entriesForEncounter(this.save, encounterTableId, regionId, zoneId).length === 0) return null;
        return {
          id: `${map.id}-tall-grass`,
          encounterTableId,
          x: tile.pixelX,
          y: tile.pixelY,
          width: tile.width,
          height: tile.height
        };
      }
      return null;
    }

    return map.encounterZones.find((zone) =>
      x >= zone.x && x <= zone.x + zone.width && y >= zone.y && y <= zone.y + zone.height
    ) ?? null;
  }

  private startEncounter(zone: EncounterZoneDefinition): void {
    if (this.transitioning || this.ledgeJump || this.dialogueLayer) return;
    const firstAvailable = this.save.party.find((champion) => champion.currentHp > 0);
    if (!firstAvailable) {
      this.transitioning = true;
      const recovery = SanctuaryService.recoverAfterDefeat(this.save);
      SaveService.save(this.save);
      this.registry.set('lastDefeat', recovery);
      this.scene.start('DefeatScene');
      return;
    }

    const wildChampion = this.createWildChampion(zone.encounterTableId);
    if (!wildChampion) {
      this.encounterCooldownUntil = this.time.now + 900;
      this.encounterDistanceAccumulator = 0;
      return;
    }
    this.transitioning = true;
    this.player.body.setVelocity(0, 0);
    this.encounterDistanceAccumulator = 0;
    this.registry.remove('battle.activeInstanceId');
    this.registry.remove('battle.participants');
    this.registry.set('battle.activeInstanceId', firstAvailable.instanceId);
    this.registry.set('battle.participants', [firstAvailable.instanceId]);
    this.registry.set('pendingEncounter', { zoneId: zone.id, wildChampion });
    SaveService.save(this.save);
    this.cameras.main.flash(220, 255, 255, 255);
    this.cameras.main.shake(160, 0.0024);
    this.time.delayedCall(320, () => this.scene.start('BattleScene'));
  }

  private createWildChampion(encounterTableId: string): ChampionInstance | null {
    const { regionId, zoneId } = encounterLocation(DataRegistry.map(this.save.currentMapId));
    const roaming = RoamingEchoService.encounter(this.save, zoneId);
    if (roaming) return roaming;
    const entries = EchoAppearanceService.entriesForEncounter(
      this.save,
      encounterTableId,
      regionId,
      zoneId
    );
    if (entries.length === 0) return null;
    const entry = this.pickWeightedEntry(entries);
    const definition = DataRegistry.champion(entry.championId);
    const mastery = Phaser.Math.Between(entry.minMastery, entry.maxMastery);
    return {
      instanceId: crypto.randomUUID(),
      championId: entry.championId,
      mastery,
      masteryExperience: 0,
      skillRanks: ProgressionService.defaultSkillRanks(mastery),
      unspentSkillPoints: ProgressionService.earnedManualSkillPoints(mastery),
      currentHp: Math.round(definition.baseStats.hp + definition.growthStats.hp * Math.max(0, mastery - 1)),
      runeTraits: [],
      equippedItems: []
    };
  }

  private pickWeightedEntry(entries: EncounterEntry[]): EncounterEntry {
    const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
    let roll = Math.random() * totalWeight;
    for (const entry of entries) {
      roll -= entry.weight;
      if (roll <= 0) return entry;
    }
    return entries[entries.length - 1];
  }
}
