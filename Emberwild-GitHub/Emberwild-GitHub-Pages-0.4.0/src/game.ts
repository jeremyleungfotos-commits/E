import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PCFSoftShadowMap,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { AudioEngine } from "./audio";
import {
  BIOMES,
  BLOCKS,
  ITEMS,
  QUESTS,
  RECIPES,
  TRADES,
  BlockId,
  type CraftingStation,
} from "./content";
import { CREATURE_DEFINITIONS, CreatureManager } from "./entities";
import { Inventory } from "./inventory";
import { PlayerController } from "./player";
import { experienceForNextLevel, grantExperience } from "./progression";
import { QuestTracker } from "./quest";
import { createBlockMaterials, disposeBlockMaterials } from "./textures";
import type { Settings, SoundEvent, WorldSave } from "./types";
import { VoxelWorld } from "./voxelWorld";
import { SEA_LEVEL, WORLD_MIN_Y } from "./worldgen";

export interface HUDState {
  biome: string;
  landmark: string;
  position: string;
  timeLabel: string;
  day: number;
  isNight: boolean;
  health: number;
  hunger: number;
  stamina: number;
  armor: number;
  experience: number;
  level: number;
  nextLevel: number;
  target: string;
  miningProgress: number;
  inventory: Inventory;
  quest: { title: string; description: string; value: number; target: number; index: number; total: number } | null;
}

export interface GameCallbacks {
  onHud: (state: HUDState) => void;
  onInventory: (inventory: Inventory, station: CraftingStation) => void;
  onPanel: (panel: "pause" | "inventory" | "trade" | "death" | null) => void;
  onTrade: (inventory: Inventory, traderName: string) => void;
  onToast: (title: string, message: string) => void;
  onSubtitle: (event: SoundEvent) => void;
  onSave: (save: WorldSave) => void;
  onDeath: (hardcore: boolean) => void;
}

interface BreakParticle {
  mesh: Mesh;
  velocity: Vector3;
  life: number;
}

const SHADER_TUNING: Record<Settings["shaderPack"], {
  exposure: number;
  ambient: number;
  sun: number;
  fog: number;
  filter: string;
}> = {
  classic: { exposure: 0.94, ambient: 0.92, sun: 0.92, fog: 1.08, filter: "none" },
  soft: { exposure: 1.05, ambient: 1.08, sun: 1.05, fog: 0.9, filter: "saturate(1.06) contrast(1.02)" },
  vivid: { exposure: 1.08, ambient: 1.04, sun: 1.12, fog: 0.84, filter: "saturate(1.2) contrast(1.06)" },
  cinematic: { exposure: 0.98, ambient: 0.94, sun: 1.18, fog: 0.78, filter: "saturate(1.08) contrast(1.1)" },
};

export class EmberwildGame {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly world: VoxelWorld;
  readonly player: PlayerController;
  readonly inventory: Inventory;
  readonly quests: QuestTracker;
  readonly creatures: CreatureManager;
  readonly audio = new AudioEngine();
  private readonly callbacks: GameCallbacks;
  private readonly saveData: WorldSave;
  private readonly materials = createBlockMaterials();
  private readonly ambient = new AmbientLight(0xffffff, 0.68);
  private readonly hemisphere = new HemisphereLight(0xdaf2ff, 0x6b5140, 1.35);
  private readonly sunLight = new DirectionalLight(0xffe5bd, 2.0);
  private readonly moonLight = new DirectionalLight(0x9ec9ff, 0.35);
  private readonly sun: Mesh;
  private readonly moon: Mesh;
  private readonly stars: Points;
  private readonly starMaterial: PointsMaterial;
  private readonly clouds = new Group();
  private readonly heldItem = new Group();
  private readonly blockHighlight = new Mesh(
    new BoxGeometry(1.012, 1.012, 1.012),
    new MeshBasicMaterial({
      color: 0xffe1ad,
      transparent: true,
      opacity: 0.32,
      wireframe: true,
      depthTest: false,
      fog: false,
    }),
  );
  private readonly particles: BreakParticle[] = [];
  private readonly container: HTMLElement;
  private settings: Settings;
  private health: number;
  private hunger: number;
  private timeOfDay: number;
  private oxygen = 100;
  private running = false;
  private paused = false;
  private primaryDown = false;
  private miningKey = "";
  private miningProgress = 0;
  private attackCooldown = 0;
  private swingTime = 0;
  private hudClock = 0;
  private autoSaveClock = 0;
  private cropClock = 0;
  private playSeconds = 0;
  private lastFrame = 0;
  private stepDistance = 0;
  private hasLockedPointer = false;
  private disposing = false;
  private heldItemId: string | null = "__unbuilt";
  private craftingStation: CraftingStation = "field";
  private activeTraderName = "Wanderhändler";
  private readonly discoveredLandmarks = new Set<string>();
  private readonly localLights = new Map<string, PointLight>();

  constructor(
    container: HTMLElement,
    save: WorldSave,
    settings: Settings,
    callbacks: GameCallbacks,
  ) {
    this.container = container;
    this.saveData = structuredClone(save);
    this.settings = { ...settings };
    this.callbacks = callbacks;
    this.health = save.player.health;
    this.hunger = save.player.hunger;
    this.timeOfDay = save.timeOfDay;
    this.playSeconds = save.meta.playSeconds;

    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1 * (settings.brightness / 100);
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.domElement.id = "emberwild-canvas";
    this.renderer.domElement.setAttribute("aria-label", "Spielwelt von Emberwild");
    this.container.replaceChildren(this.renderer.domElement);

    this.scene.fog = new FogExp2(0xaecbd4, 0.009);
    this.scene.add(this.ambient, this.hemisphere, this.sunLight, this.moonLight);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.left = -36;
    this.sunLight.shadow.camera.right = 36;
    this.sunLight.shadow.camera.top = 36;
    this.sunLight.shadow.camera.bottom = -36;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 180;
    this.sunLight.shadow.bias = -0.0004;
    this.moonLight.position.set(-40, 70, -30);

    this.sun = new Mesh(
      new SphereGeometry(5, 16, 12),
      new MeshBasicMaterial({ color: 0xffc26c, fog: false }),
    );
    this.moon = new Mesh(
      new IcosahedronGeometry(3.8, 1),
      new MeshBasicMaterial({ color: 0x9fd8d2, fog: false }),
    );
    this.scene.add(this.sun, this.moon);
    this.blockHighlight.name = "targeted-block";
    this.blockHighlight.visible = false;
    this.blockHighlight.renderOrder = 20;
    this.scene.add(this.blockHighlight);
    const starGeometry = this.createStars();
    this.starMaterial = new PointsMaterial({ color: 0xd8fff7, size: 0.7, transparent: true, opacity: 0, fog: false });
    this.stars = new Points(starGeometry, this.starMaterial);
    this.scene.add(this.stars);
    this.createClouds();
    this.scene.add(this.clouds);

    this.world = new VoxelWorld(this.scene, save.meta.seed, this.materials, save.overrides);
    save.overrides.forEach(([key, id]) => {
      if (![BlockId.Campfire, BlockId.ForgeBlock, BlockId.LanternStone].includes(id)) return;
      const [x, y, z] = key.split(",").map(Number);
      if ([x, y, z].every(Number.isFinite)) this.syncLocalLight(x, y, z, id as BlockId);
    });
    this.player = new PlayerController(settings, save.meta.mode, save.player);
    this.scene.add(this.player.camera);
    this.heldItem.name = "held-item";
    this.player.camera.add(this.heldItem);
    if (!this.isSafeStandingPosition(this.player.position)) {
      const spawn = this.findSafeSpawn();
      this.player.respawn(spawn.x, spawn.y, spawn.z);
      this.saveData.player.spawn = { x: spawn.x, y: spawn.y, z: spawn.z };
      this.saveData.player.position = { x: spawn.x, y: spawn.y, z: spawn.z };
    }
    this.world.primeAround(this.player.position.x, this.player.position.z, 1);
    this.inventory = new Inventory(save.meta.mode, save.inventory);
    this.quests = new QuestTracker(save.quest);
    this.creatures = new CreatureManager(this.scene, this.world);
    this.audio.configure(settings.volume / 100, settings.subtitles);
    this.audio.onSubtitle(callbacks.onSubtitle);
    this.player.attach(this.renderer.domElement);
    this.applySettings(settings);
    this.resize();
    this.bindEvents();
    this.callbacks.onInventory(this.inventory, this.craftingStation);
  }

  start(): void {
    this.running = true;
    this.paused = false;
    this.lastFrame = performance.now();
    this.renderer.setAnimationLoop(this.frame);
  }

  pause(panel: "pause" | "inventory" | "trade" = "pause"): void {
    if (!this.running || this.paused) return;
    this.paused = true;
    this.primaryDown = false;
    this.resetMining();
    this.player.clearInput();
    if (document.pointerLockElement) document.exitPointerLock();
    this.callbacks.onPanel(panel);
    if (panel === "inventory") this.callbacks.onInventory(this.inventory, this.craftingStation);
  }

  resume(): void {
    if (!this.running) return;
    this.paused = false;
    this.lastFrame = performance.now();
    this.callbacks.onPanel(null);
    this.renderer.domElement.requestPointerLock();
  }

  toggleInventory(): void {
    if (!this.running) return;
    if (this.paused) this.resume();
    else {
      this.craftingStation = this.findNearbyStation();
      this.pause("inventory");
    }
  }

  selectSlot(index: number): void {
    this.inventory.selected = Math.max(0, Math.min(8, index));
    this.callbacks.onInventory(this.inventory, this.craftingStation);
    this.audio.play({ label: "Schnellleiste gewählt", category: "ui" });
  }

  craft(recipeId: string): boolean {
    const definition = RECIPES.find((entry) => entry.id === recipeId);
    const recipe = this.inventory.craftById(recipeId, this.craftingStation);
    if (!recipe) {
      const stationMissing = definition
        && definition.station !== "field"
        && definition.station !== this.craftingStation
        && this.inventory.mode !== "creative";
      this.callbacks.onToast(
        stationMissing ? "Falsche Arbeitsstation" : "Nicht genügend Materialien",
        stationMissing
          ? `Dieses Rezept benötigt ${this.stationName(definition.station)}. Rechtsklicke die passende Station.`
          : "Sammle zuerst die angezeigten Bestandteile.",
      );
      this.audio.play({ label: "Fertigung nicht möglich", category: "ui" });
      return false;
    }
    this.audio.play({ label: `${recipe.name} gefertigt`, category: "ui" });
    this.callbacks.onToast("Fertigung abgeschlossen", `${recipe.output.count}× ${ITEMS[recipe.output.item].name}`);
    this.recordQuest(`craft:${recipe.output.item}`, recipe.output.count);
    this.addExperience(recipe.station === "forge" ? 5 : recipe.station === "workbench" ? 3 : 2, "Fertigung");
    this.callbacks.onInventory(this.inventory, this.craftingStation);
    return true;
  }

  trade(offerId: string): boolean {
    const offer = TRADES.find((entry) => entry.id === offerId);
    if (!offer || !this.inventory.trade(offer)) {
      this.callbacks.onToast("Handel nicht möglich", "Dir fehlen die verlangten Gegenstände.");
      this.audio.play({ label: "Handel abgelehnt", category: "ui" });
      return false;
    }
    this.addExperience(offer.experience, "Handel");
    this.callbacks.onToast(
      "Handel abgeschlossen",
      `${offer.output.count}× ${ITEMS[offer.output.item].name} erhalten`,
    );
    this.audio.play({ label: "Handel abgeschlossen", category: "ui" });
    this.callbacks.onTrade(this.inventory, this.activeTraderName);
    this.callbacks.onInventory(this.inventory, this.craftingStation);
    return true;
  }

  restAtHearth(): boolean {
    if (this.craftingStation !== "hearth") return false;
    if (!this.isNight()) {
      this.callbacks.onToast("Noch ist es hell", "Du kannst am Lagerfeuer ruhen, sobald die Nacht begonnen hat.");
      return false;
    }
    if (this.timeOfDay > 0.78) this.saveData.meta.day += 1;
    this.timeOfDay = 0.3;
    this.health = Math.min(100, this.health + 28);
    this.hunger = Math.max(0, this.hunger - 8);
    this.recordQuest("survive:first-night", 1);
    this.callbacks.onToast("Ein neuer Morgen", "Du hast am Lagerfeuer geruht. Die Expedition geht weiter.");
    this.save();
    this.resume();
    return true;
  }

  equip(itemId: string): boolean {
    const slot = this.inventory.equip(itemId);
    if (!slot) return false;
    const item = ITEMS[itemId];
    const slotName = { head: "Kopf", chest: "Oberkörper", legs: "Beine", feet: "Füsse" }[slot];
    this.callbacks.onToast("Ausrüstung angelegt", `${item.name} · ${slotName}`);
    this.audio.play({ label: `${item.name} angelegt`, category: "ui" });
    this.callbacks.onInventory(this.inventory, this.craftingStation);
    return true;
  }

  save(): WorldSave {
    const now = Date.now();
    this.saveData.meta.updatedAt = now;
    this.saveData.meta.playSeconds = Math.floor(this.playSeconds);
    this.saveData.meta.day = Math.max(1, this.saveData.meta.day);
    this.saveData.player = {
      position: { x: this.player.position.x, y: this.player.position.y, z: this.player.position.z },
      rotation: { yaw: this.player.yaw, pitch: this.player.pitch },
      health: this.health,
      hunger: this.hunger,
      stamina: this.player.stamina,
      experience: this.saveData.player.experience,
      level: this.saveData.player.level,
      spawn: { ...this.saveData.player.spawn },
    };
    this.saveData.inventory = this.inventory.serialize();
    this.saveData.overrides = this.world.serializeOverrides();
    this.saveData.timeOfDay = this.timeOfDay;
    this.saveData.quest = this.quests.serialize();
    const copy = structuredClone(this.saveData);
    this.callbacks.onSave(copy);
    return copy;
  }

  respawn(): void {
    if (this.saveData.meta.mode === "hardcore") return;
    const stored = new Vector3(
      this.saveData.player.spawn.x,
      this.saveData.player.spawn.y,
      this.saveData.player.spawn.z,
    );
    const spawn = this.isSafeStandingPosition(stored) ? stored : this.findSafeSpawn();
    this.saveData.player.spawn = { x: spawn.x, y: spawn.y, z: spawn.z };
    this.player.respawn(spawn.x, spawn.y, spawn.z);
    this.health = 100;
    this.hunger = 72;
    this.oxygen = 100;
    this.paused = false;
    this.callbacks.onPanel(null);
    this.renderer.domElement.requestPointerLock();
  }

  applySettings(settings: Settings): void {
    this.settings = { ...settings };
    const shader = SHADER_TUNING[settings.shaderPack] ?? SHADER_TUNING.soft;
    this.renderer.toneMappingExposure = shader.exposure * 1.1 * (settings.brightness / 100);
    this.renderer.shadowMap.enabled = settings.shadows;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, settings.shadows ? 1.7 : 2));
    this.renderer.domElement.style.filter = shader.filter;
    this.player.setSettings(settings);
    this.audio.configure(settings.volume / 100, settings.subtitles);
    this.resize();
  }

  dispose(): void {
    if (this.disposing) return;
    this.disposing = true;
    this.running = false;
    this.renderer.setAnimationLoop(null);
    this.unbindEvents();
    this.player.detach();
    this.creatures.dispose();
    this.world.dispose();
    this.localLights.forEach((light) => this.scene.remove(light));
    this.localLights.clear();
    this.particles.forEach((particle) => {
      this.scene.remove(particle.mesh);
      particle.mesh.geometry.dispose();
      (particle.mesh.material as MeshBasicMaterial).dispose();
    });
    this.particles.length = 0;
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh) && !(object instanceof Points)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
    disposeBlockMaterials(this.materials);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private readonly frame = (time: number): void => {
    if (!this.running || this.disposing) return;
    const dt = Math.min(0.05, Math.max(0, (time - this.lastFrame) / 1000));
    this.lastFrame = time;
    const elapsed = time / 1000;

    if (!this.paused) {
      this.playSeconds += dt;
      this.timeOfDay += dt / 780;
      if (this.timeOfDay >= 1) {
        this.timeOfDay -= 1;
        this.saveData.meta.day += 1;
        this.recordQuest("survive:first-night", 1);
      }
      const verticalBefore = this.player.velocity.y;
      const wasGrounded = this.player.onGround;
      const moved = this.player.update(dt, this.world);
      this.stepDistance += moved;
      if (this.stepDistance > (this.player.stamina < 98 ? 1.6 : 2.15) && this.player.onGround) {
        this.stepDistance = 0;
        this.audio.play({ label: "Schritte auf dem Untergrund", category: "step" });
      }
      if (!wasGrounded && this.player.onGround && verticalBefore < -11 && this.saveData.meta.mode !== "creative") {
        this.damage(Math.min(34, (Math.abs(verticalBefore) - 10) * 2.25), "Harter Aufprall");
      }
      this.world.updateStreaming(this.player.position.x, this.player.position.z, this.settings.renderDistance);
      this.updateSurvival(dt);
      this.cropClock += dt;
      if (this.cropClock >= 8) {
        this.cropClock = 0;
        this.growCrops();
      }
      this.updateMining(dt);
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      const isNight = this.isNight();
      this.creatures.update(dt, elapsed, this.player.position, isNight, this.saveData.meta.difficulty, (amount, label) => this.damage(amount, label));
      const biome = BIOMES[this.world.generator.biomeAt(this.player.position.x, this.player.position.z)];
      const landmark = this.world.generator.landmarkAt(this.player.position.x, this.player.position.z);
      if (landmark) {
        const landmarkKey = `${landmark.kind}:${landmark.x}:${landmark.z}`;
        if (!this.discoveredLandmarks.has(landmarkKey)) {
          this.discoveredLandmarks.add(landmarkKey);
          this.callbacks.onToast("Bauwerk entdeckt", landmark.name);
          this.audio.play({ label: `${landmark.name} entdeckt`, category: "ambient" });
          this.recordQuest("discover:structure", 1);
        }
      }
      this.audio.updateAmbient(elapsed, biome.musicRoot, isNight);
      this.autoSaveClock += dt;
      if (this.autoSaveClock > 30) {
        this.autoSaveClock = 0;
        this.save();
      }
    }

    this.updateEnvironment(elapsed);
    this.updateBlockHighlight(elapsed);
    this.swingTime = Math.max(0, this.swingTime - dt);
    this.updateHeldItem(elapsed);
    this.updateParticles(dt);
    this.hudClock += dt;
    if (this.hudClock > 0.08) {
      this.hudClock = 0;
      this.emitHud();
    }
    this.renderer.render(this.scene, this.player.camera);
  };

  private updateSurvival(dt: number): void {
    if (this.saveData.meta.mode === "creative" || this.saveData.meta.mode === "spectator") {
      this.hunger = 100;
      this.health = 100;
      return;
    }
    const drain = this.player.stamina < 92 ? 0.09 : 0.035;
    this.hunger = Math.max(0, this.hunger - dt * drain);
    if (this.hunger > 72 && this.health < 100) {
      this.health = Math.min(100, this.health + dt * 0.8);
      this.hunger = Math.max(0, this.hunger - dt * 0.14);
    }
    if (this.hunger <= 0) this.damage(dt * 1.8, "Die Glut hungert");
    const headBlock = this.world.getBlock(this.player.position.x, this.player.position.y + 1.62, this.player.position.z);
    if (headBlock === BlockId.Water) {
      this.oxygen = Math.max(0, this.oxygen - dt * 16);
      if (this.oxygen <= 0) this.damage(dt * 4, "Keine Atemluft");
    } else {
      this.oxygen = Math.min(100, this.oxygen + dt * 32);
    }
    if (this.player.position.y < -16) {
      this.damage(100, "In die Leere gefallen");
    }
  }

  private updateMining(dt: number): void {
    if (!this.primaryDown || !this.player.isPointerLocked() || this.paused) {
      this.resetMining();
      return;
    }
    const { origin, direction } = this.player.viewRay();
    const selected = this.inventory.selectedItem();
    const selectedItem = selected ? ITEMS[selected] : null;
    const combatRange = selectedItem?.attackRange ?? 4.5;
    const aimedCreature = this.creatures.aimedCreature(origin, direction, combatRange);
    if (aimedCreature) {
      this.resetMining();
      if (this.attackCooldown <= 0) {
        const damage = selectedItem?.attackDamage ?? 2;
        const defeat = this.creatures.attack(origin, direction, combatRange, damage);
        this.swingTime = 0.32;
        this.attackCooldown = selectedItem?.cooldown ?? 0.72;
        if (selected && selectedItem?.tool) this.inventory.useDurability(selected);
        this.audio.play({ label: `${aimedCreature} getroffen`, category: "hit" });
        if (defeat) {
          this.inventory.add(defeat.drop.item, defeat.drop.count);
          const defeated = CREATURE_DEFINITIONS[defeat.type];
          this.addExperience(defeated.category === "hostile" ? 12 : defeated.category === "neutral" ? 7 : 4, "Kampf");
          if (ITEMS[defeat.drop.item]?.category === "food") {
            this.recordQuest("collect:food", defeat.drop.count);
          }
          this.callbacks.onToast(`${aimedCreature.split(" · ")[0]} bezwungen`, `${defeat.drop.count}× ${ITEMS[defeat.drop.item].name} geborgen`);
          this.recordQuest(`defeat:${defeat.type}`, 1);
          this.spawnParticles(defeat.position, "#ed6a36", 14);
          this.callbacks.onInventory(this.inventory, this.craftingStation);
        }
      }
      return;
    }

    const hit = this.world.raycast(origin, direction, 7);
    if (!hit || hit.id === BlockId.Bedstone) {
      this.resetMining();
      return;
    }
    const key = `${hit.block.x},${hit.block.y},${hit.block.z}`;
    if (key !== this.miningKey) {
      this.miningKey = key;
      this.miningProgress = 0;
    }
    const block = BLOCKS[hit.id as BlockId];
    const matching = Boolean(selectedItem?.tool && block.preferredTool === selectedItem.tool);
    const power = matching ? selectedItem?.power ?? 1 : block.preferredTool ? 0.48 : 1;
    this.miningProgress += (dt * power) / Math.max(0.12, block.hardness);
    if (this.miningProgress < 1) return;
    this.world.setBlock(hit.block.x, hit.block.y, hit.block.z, BlockId.Air);
    this.swingTime = 0.34;
    this.syncLocalLight(hit.block.x, hit.block.y, hit.block.z, BlockId.Air);
    if (block.drop) {
      this.inventory.add(block.drop, 1);
      this.recordQuest(`collect:${block.drop}`, 1);
      if (block.style === "wood") this.recordQuest("collect:wood", 1);
      if (ITEMS[block.drop]?.category === "food") this.recordQuest("collect:food", 1);
    }
    if (block.style === "ore") this.addExperience(block.id === BlockId.EmberOre || block.id === BlockId.PrismOre ? 6 : 3, "Bergbau");
    if (block.id === BlockId.SunwheatMature || block.id === BlockId.GlowrootMature) {
      this.addExperience(4, "Ernte");
      this.recordQuest("harvest:crop", 1);
    }
    if (block.bonusDrop && Math.random() < block.bonusDrop.chance) {
      const bonusCount = block.bonusDrop.count ?? 1;
      this.inventory.add(block.bonusDrop.item, bonusCount);
      this.recordQuest(`collect:${block.bonusDrop.item}`, bonusCount);
      if (ITEMS[block.bonusDrop.item]?.category === "food") {
        this.recordQuest("collect:food", bonusCount);
      }
      this.callbacks.onToast("Zusatzfund", `${bonusCount}× ${ITEMS[block.bonusDrop.item].name}`);
    }
    if (selected && selectedItem?.tool && selectedItem.tool !== "bow") this.inventory.useDurability(selected);
    this.audio.play({ label: `${block.name} zerbricht`, category: "break" });
    this.spawnParticles(new Vector3(hit.block.x + 0.5, hit.block.y + 0.5, hit.block.z + 0.5), block.accent, 11);
    this.callbacks.onInventory(this.inventory, this.craftingStation);
    this.resetMining();
  }

  private useSelected(): void {
    if (this.paused || !this.player.isPointerLocked()) return;
    const view = this.player.viewRay();
    const trader = this.creatures.aimedTrader(view.origin, view.direction);
    if (trader) {
      this.activeTraderName = trader.name;
      this.pause("trade");
      this.callbacks.onTrade(this.inventory, trader.name);
      this.callbacks.onToast(trader.name, "Wähle ein Angebot aus. Handel bringt Erfahrung.");
      return;
    }
    const aimedBlock = this.world.raycast(view.origin, view.direction, 7);
    if (aimedBlock) {
      const station = this.stationForBlock(aimedBlock.id as BlockId);
      if (station) {
        this.craftingStation = station;
        this.pause("inventory");
        this.callbacks.onToast(this.stationName(station), "Die passenden Rezepte sind jetzt freigeschaltet.");
        return;
      }
    }
    const selected = this.inventory.selectedItem();
    if (!selected) return;
    const item = ITEMS[selected];
    if (item.tool === "hoe" && aimedBlock) {
      const tillable = [
        BlockId.SunSod,
        BlockId.RichSoil,
        BlockId.VerdantSod,
        BlockId.BogMoss,
        BlockId.FrostLoam,
      ].includes(aimedBlock.id as BlockId);
      const above = this.world.getBlock(aimedBlock.block.x, aimedBlock.block.y + 1, aimedBlock.block.z);
      if (tillable && above === BlockId.Air) {
        this.world.setBlock(aimedBlock.block.x, aimedBlock.block.y, aimedBlock.block.z, BlockId.Farmland);
        this.swingTime = 0.34;
        this.inventory.useDurability(selected);
        this.addExperience(1, "Ackerbau");
        this.spawnParticles(
          new Vector3(aimedBlock.block.x + 0.5, aimedBlock.block.y + 0.9, aimedBlock.block.z + 0.5),
          BLOCKS[BlockId.Farmland].accent,
          6,
        );
        this.callbacks.onToast("Ackerland bereitet", "Pflanze nun Saat auf diesem Block.");
        this.callbacks.onInventory(this.inventory, this.craftingStation);
        return;
      }
    }
    if (item.seedFor !== undefined && aimedBlock?.id === BlockId.Farmland) {
      const target = {
        x: aimedBlock.block.x,
        y: aimedBlock.block.y + 1,
        z: aimedBlock.block.z,
      };
      if (this.world.getBlock(target.x, target.y, target.z) === BlockId.Air && this.inventory.remove(selected, 1)) {
        this.world.setBlock(target.x, target.y, target.z, item.seedFor);
        this.swingTime = 0.28;
        this.recordQuest("plant:crop", 1);
        this.audio.play({ label: `${item.name} gepflanzt`, category: "place" });
        this.callbacks.onInventory(this.inventory, this.craftingStation);
      }
      return;
    }
    if (item.equipSlot) {
      this.equip(selected);
      return;
    }
    if (item.food) {
      if (this.hunger >= 99 && this.saveData.meta.mode !== "creative") {
        this.callbacks.onToast("Noch satt", "Spare die Nahrung für später auf.");
        return;
      }
      if (this.inventory.remove(selected, 1)) {
        this.swingTime = 0.42;
        this.hunger = Math.min(100, this.hunger + item.food);
        this.health = Math.min(100, this.health + (item.heal ?? 2));
        this.audio.play({ label: `${item.name} gegessen`, category: "ui" });
        this.callbacks.onInventory(this.inventory, this.craftingStation);
      }
      return;
    }
    if (item.blockId === undefined) return;
    const hit = aimedBlock;
    if (!hit) return;
    const target = hit.adjacent;
    if (this.intersectsPlayer(target.x, target.y, target.z)) {
      this.callbacks.onToast("Platz blockiert", "Du kannst keinen Block in dir selbst platzieren.");
      return;
    }
    if (this.world.getBlock(target.x, target.y, target.z) !== BlockId.Air && this.world.getBlock(target.x, target.y, target.z) !== BlockId.Water) return;
    if (!this.inventory.remove(selected, 1)) return;
    this.world.setBlock(target.x, target.y, target.z, item.blockId);
    this.swingTime = 0.3;
    this.syncLocalLight(target.x, target.y, target.z, item.blockId);
    this.audio.play({ label: `${item.name} platziert`, category: "place" });
    this.spawnParticles(new Vector3(target.x + 0.5, target.y + 0.5, target.z + 0.5), item.color, 5);
    this.recordQuest("place:block", 1);
    this.recordQuest(`place:${item.id}`, 1);
    if (item.blockId === BlockId.Campfire) this.recordQuest("survive:first-night", 0);
    this.callbacks.onInventory(this.inventory, this.craftingStation);
  }

  private emitHud(): void {
    const { origin, direction } = this.player.viewRay();
    const selected = this.inventory.selectedItem();
    const creatureName = this.creatures.aimedCreature(origin, direction, selected ? ITEMS[selected].attackRange ?? 7 : 7);
    const blockHit = creatureName ? null : this.world.raycast(origin, direction, 7);
    const biome = this.world.generator.biomeAt(this.player.position.x, this.player.position.z);
    const landmark = this.world.generator.landmarkAt(this.player.position.x, this.player.position.z);
    const quest = this.quests.current();
    this.callbacks.onHud({
      biome: BIOMES[biome].name,
      landmark: landmark?.name ?? "",
      position: `${Math.floor(this.player.position.x)} · ${Math.floor(this.player.position.y)} · ${Math.floor(this.player.position.z)}`,
      timeLabel: this.timeLabel(),
      day: this.saveData.meta.day,
      isNight: this.isNight(),
      health: this.health,
      hunger: this.hunger,
      stamina: this.player.stamina,
      armor: this.inventory.armorValue(),
      experience: this.saveData.player.experience,
      level: this.saveData.player.level,
      nextLevel: experienceForNextLevel(this.saveData.player.level),
      target: creatureName ?? (blockHit ? BLOCKS[blockHit.id as BlockId].name : ""),
      miningProgress: this.miningProgress,
      inventory: this.inventory,
      quest: quest
        ? {
            title: quest.title,
            description: quest.description,
            value: this.quests.value(),
            target: quest.target,
            index: this.quests.index,
            total: QUESTS.length,
          }
        : null,
    });
  }

  private updateEnvironment(elapsed: number): void {
    const cycle = this.timeOfDay * Math.PI * 2 - Math.PI / 2;
    const sunHeight = Math.sin(cycle);
    const daylight = Math.max(0.24, Math.min(1, sunHeight * 0.86 + 0.48));
    const biome = BIOMES[this.world.generator.biomeAt(this.player.position.x, this.player.position.z)];
    const shader = SHADER_TUNING[this.settings.shaderPack] ?? SHADER_TUNING.soft;
    const dayColor = new Color(biome.sky);
    const nightColor = new Color("#172642");
    const duskColor = new Color("#e8875d");
    const sky = nightColor.clone().lerp(dayColor, daylight);
    if (daylight > 0.18 && daylight < 0.52) sky.lerp(duskColor, (0.52 - daylight) * 0.34);
    this.scene.background = sky;
    if (this.scene.fog instanceof FogExp2) {
      this.scene.fog.color.copy(sky).lerp(new Color(biome.fog), daylight * 0.45);
      this.scene.fog.density = (
        0.0052
        + (1 - daylight) * 0.0032
        + Math.max(0, this.settings.renderDistance - 2) * -0.00038
      ) * shader.fog;
    }
    this.ambient.intensity = (0.52 + daylight * 0.5) * shader.ambient;
    this.hemisphere.intensity = (0.72 + daylight * 0.92) * shader.ambient;
    this.sunLight.intensity = daylight * 2.55 * shader.sun;
    this.moonLight.intensity = Math.max(0.2, (1 - daylight) * 1.05);
    this.sunLight.color.set(daylight < 0.5 ? 0xffbd82 : 0xffedce);

    const center = this.player.position;
    this.sun.position.set(center.x + Math.cos(cycle) * 125, center.y + sunHeight * 105, center.z + Math.sin(cycle * 0.65) * 65);
    this.moon.position.copy(center).multiplyScalar(0).set(center.x - Math.cos(cycle) * 125, center.y - sunHeight * 105, center.z - Math.sin(cycle * 0.65) * 65);
    this.sun.visible = sunHeight > -0.18;
    this.moon.visible = sunHeight < 0.2;
    this.sunLight.position.copy(this.sun.position);
    this.sunLight.target.position.set(center.x, 0, center.z);
    this.moonLight.position.copy(this.moon.position);
    this.moonLight.target.position.set(center.x, 0, center.z);
    this.scene.add(this.sunLight.target);
    this.scene.add(this.moonLight.target);
    this.starMaterial.opacity = Math.max(0, 0.82 - daylight);
    this.stars.position.set(center.x, center.y, center.z);
    this.stars.rotation.y = elapsed * 0.003;
    this.clouds.position.set(Math.floor(center.x / 80) * 80 + (elapsed * 0.45) % 80, 0, Math.floor(center.z / 80) * 80);
  }

  private updateHeldItem(elapsed: number): void {
    const selected = this.inventory.selectedItem();
    if (selected !== this.heldItemId) {
      this.heldItemId = selected;
      this.rebuildHeldItem(selected);
    }
    this.heldItem.visible = !this.player.thirdPerson;
    const moving = Math.hypot(this.player.velocity.x, this.player.velocity.z);
    const bob = this.settings.reducedMotion ? 0 : Math.sin(elapsed * 8.5) * Math.min(0.025, moving * 0.004);
    const actionSwing = this.swingTime > 0
      ? Math.sin((1 - this.swingTime / 0.42) * Math.PI) * 0.72
      : 0;
    const swing = actionSwing + (this.primaryDown ? Math.sin(elapsed * 15) * 0.12 : 0);
    this.heldItem.position.set(0.56 + bob, -0.43 - Math.abs(bob), -0.84);
    this.heldItem.rotation.set(-0.18 + swing, -0.58, -0.18 - swing * 0.65);
  }

  private updateBlockHighlight(elapsed: number): void {
    if (this.paused) {
      this.blockHighlight.visible = false;
      return;
    }
    const { origin, direction } = this.player.viewRay();
    const hit = this.world.raycast(origin, direction, 7);
    if (!hit) {
      this.blockHighlight.visible = false;
      return;
    }
    this.blockHighlight.visible = true;
    this.blockHighlight.position.set(hit.block.x + 0.5, hit.block.y + 0.5, hit.block.z + 0.5);
    const pulse = this.settings.reducedMotion ? 0 : Math.sin(elapsed * 5) * 0.03;
    this.blockHighlight.scale.setScalar(1 + this.miningProgress * 0.035 + pulse);
    const material = this.blockHighlight.material as MeshBasicMaterial;
    material.opacity = 0.28 + this.miningProgress * 0.55;
    material.color.set(this.miningProgress > 0.66 ? 0xff7a48 : 0xffe1ad);
  }

  private rebuildHeldItem(itemId: string | null): void {
    const geometries = new Set<BoxGeometry>();
    const materials = new Set<MeshLambertMaterial>();
    this.heldItem.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      geometries.add(object.geometry as BoxGeometry);
      const entries = Array.isArray(object.material) ? object.material : [object.material];
      entries.forEach((material) => materials.add(material as MeshLambertMaterial));
    });
    this.heldItem.clear();
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    if (!itemId) {
      const skin = new MeshLambertMaterial({ color: 0xd59a72 });
      const sleeve = new MeshLambertMaterial({ color: 0x394f63 });
      const arm = new Mesh(new BoxGeometry(0.18, 0.48, 0.2), sleeve);
      arm.position.set(0, -0.11, 0);
      arm.rotation.z = -0.28;
      const hand = new Mesh(new BoxGeometry(0.2, 0.22, 0.22), skin);
      hand.position.set(-0.07, 0.21, 0);
      hand.rotation.z = -0.28;
      this.heldItem.add(arm, hand);
      this.heldItem.scale.setScalar(1.08);
      return;
    }

    const item = ITEMS[itemId];
    const main = new MeshLambertMaterial({ color: item.color, emissive: new Color(item.color).multiplyScalar(item.category === "block" ? 0.04 : 0.09) });
    const accentColor = item.blockId !== undefined ? BLOCKS[item.blockId].accent : "#e9c287";
    const accent = new MeshLambertMaterial({ color: accentColor });
    const handle = new MeshLambertMaterial({ color: 0x8b5937 });
    const add = (
      size: [number, number, number],
      position: [number, number, number],
      material: MeshLambertMaterial,
    ): Mesh => {
      const mesh = new Mesh(new BoxGeometry(...size), material);
      mesh.position.set(...position);
      this.heldItem.add(mesh);
      return mesh;
    };

    if (item.blockId !== undefined) {
      add([0.38, 0.38, 0.38], [0, 0, 0], main);
      add([0.28, 0.03, 0.28], [0, 0.205, 0], accent);
    } else if (item.tool) {
      if (item.tool === "bow") {
        add([0.06, 0.62, 0.06], [0, 0, 0], main).rotation.z = 0.22;
        add([0.035, 0.66, 0.035], [0.12, 0, 0], accent).rotation.z = -0.12;
      } else {
        add([0.07, 0.58, 0.07], [0, -0.08, 0], handle).rotation.z = -0.35;
        if (item.tool === "blade") {
          add([0.09, 0.54, 0.055], [-0.16, 0.3, 0], main).rotation.z = -0.35;
          add([0.28, 0.055, 0.08], [-0.07, 0.06, 0], accent).rotation.z = -0.35;
        } else if (item.tool === "shovel") {
          add([0.22, 0.25, 0.08], [-0.17, 0.26, 0], main).rotation.z = -0.35;
        } else if (item.tool === "hoe") {
          add([0.38, 0.1, 0.1], [-0.12, 0.23, 0], main).rotation.z = -0.35;
          add([0.1, 0.22, 0.1], [0.02, 0.16, 0], main).rotation.z = -0.35;
        } else {
          add([item.tool === "axe" ? 0.32 : 0.42, 0.16, 0.1], [-0.13, 0.22, 0], main).rotation.z = -0.35;
        }
      }
    } else if (item.category === "armor") {
      add([0.36, 0.32, 0.22], [0, 0, 0], main);
      add([0.28, 0.05, 0.24], [0, 0.18, 0], accent);
    } else {
      add([0.26, 0.3, 0.24], [0, 0, 0], main);
      add([0.08, 0.12, 0.08], [0, 0.2, 0], accent);
    }
    this.heldItem.scale.setScalar(1.08);
  }

  private updateParticles(dt: number): void {
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      particle.life -= dt;
      particle.velocity.y -= dt * 8;
      particle.mesh.position.addScaledVector(particle.velocity, dt);
      particle.mesh.rotation.x += dt * 4;
      particle.mesh.rotation.z += dt * 3;
      particle.mesh.scale.setScalar(Math.max(0.01, particle.life * 1.4));
      if (particle.life <= 0) {
        this.scene.remove(particle.mesh);
        particle.mesh.geometry.dispose();
        (particle.mesh.material as MeshBasicMaterial).dispose();
        this.particles.splice(index, 1);
      }
    }
  }

  private spawnParticles(position: Vector3, color: string, count: number): void {
    for (let index = 0; index < count; index += 1) {
      const size = 0.07 + Math.random() * 0.1;
      const mesh = new Mesh(new BoxGeometry(size, size, size), new MeshBasicMaterial({ color }));
      mesh.position.copy(position).add(new Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6));
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new Vector3((Math.random() - 0.5) * 3.2, 1 + Math.random() * 2.3, (Math.random() - 0.5) * 3.2),
        life: 0.35 + Math.random() * 0.35,
      });
    }
  }

  private growCrops(): void {
    let grown = 0;
    for (const [key, rawId] of this.world.overrides) {
      const id = rawId as BlockId;
      const mature = id === BlockId.SunwheatYoung
        ? BlockId.SunwheatMature
        : id === BlockId.GlowrootYoung
          ? BlockId.GlowrootMature
          : null;
      if (mature === null || Math.random() > 0.42) continue;
      const [x, y, z] = key.split(",").map(Number);
      if (![x, y, z].every(Number.isFinite)) continue;
      if (Math.hypot(x - this.player.position.x, z - this.player.position.z) > 72) continue;
      this.world.setBlock(x, y, z, mature);
      grown += 1;
      if (grown >= 5) break;
    }
  }

  private addExperience(amount: number, reason: string): void {
    const result = grantExperience(this.saveData.player, amount);
    if (result.levelsGained > 0) {
      this.callbacks.onToast(
        "Neue Erfahrungsstufe",
        `Stufe ${this.saveData.player.level} erreicht · ${reason}`,
      );
      this.audio.play({ label: "Erfahrungsstufe aufgestiegen", category: "ui" });
    }
  }

  private recordQuest(event: string, amount: number): void {
    const result = this.quests.record(event, amount);
    if (!result.completed) return;
    if (result.reward) this.inventory.add(result.reward.item, result.reward.count);
    this.addExperience(10, "Expeditionsziel");
    const rewardText = result.reward ? `${result.reward.count}× ${ITEMS[result.reward.item].name}` : "Neue Erkenntnis";
    this.callbacks.onToast("Expedition abgeschlossen", `${result.title} · Belohnung: ${rewardText}`);
    this.audio.play({ label: "Expeditionsziel abgeschlossen", category: "ui" });
  }

  private damage(amount: number, label: string): void {
    if (amount <= 0 || this.health <= 0 || this.saveData.meta.mode === "creative" || this.saveData.meta.mode === "spectator") return;
    const armor = this.inventory.armorValue();
    const reduction = Math.min(0.72, armor * 0.022);
    const actual = amount * (1 - reduction);
    this.health = Math.max(0, this.health - actual);
    if (amount >= 1 && armor > 0) {
      this.inventory.damageArmor(Math.max(1, Math.ceil(amount / 12)));
      this.callbacks.onInventory(this.inventory, this.craftingStation);
    }
    this.callbacks.onToast("Schaden", label);
    this.audio.play({ label, category: "hit" });
    const vignette = document.querySelector<HTMLElement>("#damage-vignette");
    if (vignette) {
      vignette.style.opacity = "1";
      setTimeout(() => { vignette.style.opacity = "0"; }, 120);
    }
    if (this.health <= 0) {
      this.paused = true;
      this.primaryDown = false;
      if (document.pointerLockElement) document.exitPointerLock();
      this.callbacks.onPanel("death");
      this.callbacks.onDeath(this.saveData.meta.mode === "hardcore");
      this.save();
    }
  }

  private intersectsPlayer(x: number, y: number, z: number): boolean {
    const radius = 0.34;
    const playerMinX = this.player.position.x - radius;
    const playerMaxX = this.player.position.x + radius;
    const playerMinY = this.player.position.y;
    const playerMaxY = this.player.position.y + 1.8;
    const playerMinZ = this.player.position.z - radius;
    const playerMaxZ = this.player.position.z + radius;
    return x + 1 > playerMinX && x < playerMaxX && y + 1 > playerMinY && y < playerMaxY && z + 1 > playerMinZ && z < playerMaxZ;
  }

  private stationForBlock(id: BlockId): CraftingStation | null {
    if (id === BlockId.FieldBench) return "workbench";
    if (id === BlockId.Campfire) return "hearth";
    if (id === BlockId.ForgeBlock) return "forge";
    return null;
  }

  private findNearbyStation(): CraftingStation {
    const centerX = Math.floor(this.player.position.x);
    const centerY = Math.floor(this.player.position.y);
    const centerZ = Math.floor(this.player.position.z);
    const priority: Record<CraftingStation, number> = { field: 0, hearth: 1, workbench: 2, forge: 3 };
    let result: CraftingStation = "field";
    for (let x = centerX - 4; x <= centerX + 4; x += 1) {
      for (let y = centerY - 2; y <= centerY + 3; y += 1) {
        for (let z = centerZ - 4; z <= centerZ + 4; z += 1) {
          const station = this.stationForBlock(this.world.getBlock(x, y, z));
          if (station && priority[station] > priority[result]) result = station;
        }
      }
    }
    return result;
  }

  private stationName(station: CraftingStation): string {
    return {
      field: "Feldfertigung",
      workbench: "Feldwerkbank",
      hearth: "Lagerfeuer",
      forge: "Feldesse",
    }[station];
  }

  private syncLocalLight(x: number, y: number, z: number, id: BlockId): void {
    const key = `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
    const previous = this.localLights.get(key);
    if (previous) {
      this.scene.remove(previous);
      this.localLights.delete(key);
    }
    if (![BlockId.Campfire, BlockId.ForgeBlock, BlockId.LanternStone].includes(id)) return;
    const campfire = id === BlockId.Campfire;
    const forge = id === BlockId.ForgeBlock;
    const light = new PointLight(
      campfire ? 0xff9a4d : forge ? 0xff7040 : 0xffdf8b,
      campfire ? 3.2 : 2.4,
      campfire ? 16 : 13,
      1.8,
    );
    light.position.set(Math.floor(x) + 0.5, Math.floor(y) + 1.2, Math.floor(z) + 0.5);
    light.name = `local-light-${key}`;
    this.localLights.set(key, light);
    this.scene.add(light);
  }

  private findSafeSpawn(): Vector3 {
    const starter = this.world.generator.findStarterSite();
    for (let radius = 0; radius <= 18; radius += 1) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const x = starter.x + Math.round(Math.cos(angle) * radius);
        const z = starter.z + Math.round(Math.sin(angle) * radius);
        const y = this.world.findGround(x, z);
        const floor = BLOCKS[this.world.getBlock(x, y - 1, z)];
        if (
          y > SEA_LEVEL + 1
          && ["surface", "soil", "sand"].includes(floor.style)
          && this.world.getBlock(x, y, z) === BlockId.Air
          && this.world.getBlock(x, y + 1, z) === BlockId.Air
        ) {
          return new Vector3(x + 0.5, y + 0.05, z + 0.5);
        }
      }
    }
    return new Vector3(starter.x + 0.5, this.world.findGround(starter.x, starter.z) + 0.05, starter.z + 0.5);
  }

  private isSafeStandingPosition(position: Vector3): boolean {
    if (!Number.isFinite(position.x) || !Number.isFinite(position.y) || !Number.isFinite(position.z)) return false;
    if (position.y <= WORLD_MIN_Y + 1) return false;
    const x = Math.floor(position.x);
    const y = Math.floor(position.y + 0.01);
    const z = Math.floor(position.z);
    const floor = this.world.getBlock(x, y - 1, z);
    const feet = this.world.getBlock(x, y, z);
    const head = this.world.getBlock(x, y + 1, z);
    return BLOCKS[floor].solid && !BLOCKS[feet].solid && !BLOCKS[head].solid;
  }

  private isNight(): boolean {
    return this.timeOfDay < 0.2 || this.timeOfDay > 0.78;
  }

  private timeLabel(): string {
    if (this.timeOfDay < 0.2) return "Tiefe Nacht";
    if (this.timeOfDay < 0.34) return "Morgen";
    if (this.timeOfDay < 0.58) return "Mittag";
    if (this.timeOfDay < 0.75) return "Abendglut";
    return "Nacht";
  }

  private resetMining(): void {
    this.miningKey = "";
    this.miningProgress = 0;
  }

  private createStars(): BufferGeometry {
    const positions: number[] = [];
    for (let index = 0; index < 460; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const elevation = 0.15 + Math.random() * 1.2;
      const radius = 240;
      positions.push(Math.cos(angle) * Math.cos(elevation) * radius, Math.sin(elevation) * radius, Math.sin(angle) * Math.cos(elevation) * radius);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return geometry;
  }

  private createClouds(): void {
    const geometry = new BoxGeometry(1, 1, 1);
    const material = new MeshLambertMaterial({ color: 0xf4f6f2, transparent: true, opacity: 0.62, depthWrite: false });
    for (let cloudIndex = 0; cloudIndex < 14; cloudIndex += 1) {
      const cloud = new Group();
      const pieces = 3 + (cloudIndex % 4);
      for (let piece = 0; piece < pieces; piece += 1) {
        const mesh = new Mesh(geometry, material);
        mesh.scale.set(5 + (piece % 2) * 3, 0.55 + (piece % 3) * 0.2, 2.4 + (piece % 2));
        mesh.position.set(piece * 4.2, Math.sin(piece * 2.1) * 0.4, (piece % 2) * 1.5);
        cloud.add(mesh);
      }
      cloud.position.set((cloudIndex % 5) * 43 - 92, 36 + (cloudIndex % 3) * 4, Math.floor(cloudIndex / 5) * 67 - 68);
      this.clouds.add(cloud);
    }
  }

  private readonly resize = (): void => {
    const width = this.container.clientWidth || innerWidth;
    const height = this.container.clientHeight || innerHeight;
    this.renderer.setSize(width, height, false);
    this.player.resize(width, height);
  };

  private readonly onMouseDown = (event: MouseEvent): void => {
    if (event.button === 0) this.primaryDown = true;
    if (event.button === 2) {
      event.preventDefault();
      this.useSelected();
    }
  };

  private readonly onMouseUp = (event: MouseEvent): void => {
    if (event.button === 0) {
      this.primaryDown = false;
      this.resetMining();
    }
  };

  private readonly onWheel = (event: WheelEvent): void => {
    if (this.paused) return;
    const direction = Math.sign(event.deltaY);
    this.inventory.selected = (this.inventory.selected + direction + 9) % 9;
    this.callbacks.onInventory(this.inventory, this.craftingStation);
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.code.startsWith("Digit")) {
      const number = Number(event.code.slice(5));
      if (number >= 1 && number <= 9) this.selectSlot(number - 1);
    }
    if (event.code === "KeyE" && !event.repeat) {
      event.preventDefault();
      this.toggleInventory();
    }
    if (event.code === "Escape" && !event.repeat && !this.paused) {
      event.preventDefault();
      this.pause("pause");
    }
  };

  private readonly onPointerLockChange = (): void => {
    if (document.pointerLockElement === this.renderer.domElement) {
      this.hasLockedPointer = true;
      return;
    }
    if (this.hasLockedPointer && this.running && !this.paused) this.pause("pause");
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden && this.running && !this.paused) this.pause("pause");
  };

  private readonly bindEvents = (): void => {
    addEventListener("resize", this.resize);
    this.renderer.domElement.addEventListener("mousedown", this.onMouseDown);
    this.renderer.domElement.addEventListener("mouseup", this.onMouseUp);
    this.renderer.domElement.addEventListener("contextmenu", (event) => event.preventDefault());
    this.renderer.domElement.addEventListener("wheel", this.onWheel, { passive: true });
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  };

  private readonly unbindEvents = (): void => {
    removeEventListener("resize", this.resize);
    this.renderer.domElement.removeEventListener("mousedown", this.onMouseDown);
    this.renderer.domElement.removeEventListener("mouseup", this.onMouseUp);
    this.renderer.domElement.removeEventListener("wheel", this.onWheel);
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  };
}

export { RECIPES, QUESTS };
