import "./style.css";
import {
  ITEMS,
  QUESTS,
  RECIPES,
  TRADES,
  type CraftingStation,
  type ItemCategory,
  type Recipe,
} from "./content";
import { CREATURE_DEFINITIONS } from "./entities";
import { EmberwildGame, type HUDState } from "./game";
import { Inventory } from "./inventory";
import { creatureIconDataUrl, itemIconDataUrl } from "./itemIcons";
import { seedFromString } from "./noise";
import { SaveStore } from "./saveStore";
import { DEFAULT_SETTINGS, type Difficulty, type GameMode, type Settings, type SoundEvent, type WorldMeta, type WorldSave } from "./types";

const $ = <T extends Element>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`UI-Element fehlt: ${selector}`);
  return element;
};

const store = new SaveStore();
let settings = loadSettings();
let game: EmberwildGame | null = null;
let hotbarSignature = "";
let installPrompt: BeforeInstallPromptEvent | null = null;
let subtitleTimer = 0;
let inventoryCategory: ItemCategory | "all" = "all";
let inventorySearch = "";
let activeCraftingStation: CraftingStation = "field";
let questSignature = "";

const DAY_ONE_PHASES = [
  { label: "Holz und Dielen", start: 0, end: 2 },
  { label: "Werkplatz", start: 2, end: 4 },
  { label: "Werkzeuge und Stein", start: 4, end: 7 },
  { label: "Nahrung und Unterstand", start: 7, end: 9 },
  { label: "Lagerfeuer und Morgen", start: 9, end: 12 },
] as const;

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const bootScreen = $("#boot-screen");
const mainMenu = $("#main-menu");
const hud = $("#hud");
const continueButton = $<HTMLButtonElement>("#continue-btn");
const continueLabel = $("#continue-label");
const worldDialog = $<HTMLDialogElement>("#world-dialog");
const worldsDialog = $<HTMLDialogElement>("#worlds-dialog");
const settingsDialog = $<HTMLDialogElement>("#settings-dialog");
const inventoryPanel = $("#inventory-panel");
const tradePanel = $("#trade-panel");
const pausePanel = $("#pause-panel");
const deathPanel = $("#death-panel");
const installButton = $<HTMLButtonElement>("#install-btn");

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem("emberwild.settings.v2");
    return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function persistSettings(): void {
  localStorage.setItem("emberwild.settings.v2", JSON.stringify(settings));
}

function createInitialSave(meta: WorldMeta): WorldSave {
  const inventory = new Inventory(meta.mode);
  return {
    format: "emberworld",
    version: 1,
    meta,
    player: {
      position: { x: 0.5, y: -999, z: 0.5 },
      rotation: { yaw: 0, pitch: 0 },
      health: 100,
      hunger: 100,
      stamina: 100,
      experience: 0,
      level: 0,
      spawn: { x: 0.5, y: -999, z: 0.5 },
    },
    inventory: inventory.serialize(),
    overrides: [],
    timeOfDay: 0.44,
    quest: { index: 0, progress: {} },
  };
}

async function boot(): Promise<void> {
  const progress = $<HTMLElement>("#boot-progress");
  const status = $("#boot-status");
  const steps = [
    [20, "Inhaltsregister werden geprüft …"],
    [47, "Prozedurale Texturwerkstatt bereit …"],
    [72, "Weltenkern wird kalibriert …"],
    [100, "Expeditionssystem bereit."],
  ] as const;
  for (const [value, label] of steps) {
    progress.style.width = `${value}%`;
    status.textContent = label;
    await new Promise((resolve) => setTimeout(resolve, 130));
  }
  refreshMenu();
  applySettingsToDocument();
  bootScreen.classList.remove("active");
  mainMenu.classList.add("active");
}

function refreshMenu(): void {
  const worlds = store.list();
  const latest = worlds[0];
  continueButton.disabled = !latest;
  continueLabel.textContent = latest ? `${latest.name} · Tag ${latest.day}` : "Keine Welt vorhanden";
  renderWorldList(worlds);
}

function renderWorldList(worlds = store.list()): void {
  const list = $("#world-list");
  list.replaceChildren();
  if (worlds.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-worlds";
    empty.textContent = "Noch keine Welten im Archiv. Entzünde deine erste Expedition.";
    list.append(empty);
    return;
  }
  worlds.forEach((meta) => {
    const entry = document.createElement("article");
    entry.className = "world-entry";
    const thumb = document.createElement("div");
    thumb.className = "world-thumb";
    thumb.textContent = "✦";
    const info = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = meta.name;
    const details = document.createElement("small");
    const minutes = Math.floor(meta.playSeconds / 60);
    details.textContent = `${modeName(meta.mode)} · ${difficultyName(meta.difficulty)} · Tag ${meta.day} · ${minutes} Min.`;
    info.append(title, details);
    const actions = document.createElement("div");
    actions.className = "entry-actions";
    const play = document.createElement("button");
    play.type = "button";
    play.textContent = "Spielen";
    play.addEventListener("click", () => {
      worldsDialog.close();
      void launchWorld(meta.id);
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = "Löschen";
    remove.addEventListener("click", () => {
      if (!confirm(`„${meta.name}“ wirklich dauerhaft löschen?`)) return;
      store.delete(meta.id);
      refreshMenu();
      renderWorldList();
    });
    actions.append(play, remove);
    entry.append(thumb, info, actions);
    list.append(entry);
  });
}

async function launchWorld(id: string): Promise<void> {
  const save = store.load(id);
  if (!save) {
    toast("Welt nicht lesbar", "Der Spielstand fehlt oder ist beschädigt.");
    refreshMenu();
    return;
  }
  bootScreen.classList.add("active");
  mainMenu.classList.remove("active");
  $("#boot-status").textContent = `${save.meta.name} wird geformt …`;
  $<HTMLElement>("#boot-progress").style.width = "35%";
  await new Promise((resolve) => requestAnimationFrame(resolve));
  try {
    game?.dispose();
    game = new EmberwildGame($("#game-shell"), save, settings, {
      onHud: renderHud,
      onInventory: renderInventory,
      onTrade: renderTrade,
      onPanel: showGamePanel,
      onToast: toast,
      onSubtitle: showSubtitle,
      onSave: (world) => store.save(world),
      onDeath: renderDeath,
    });
    $<HTMLElement>("#boot-progress").style.width = "100%";
    $("#boot-status").textContent = "Die Expedition beginnt.";
    await new Promise((resolve) => setTimeout(resolve, 180));
    bootScreen.classList.remove("active");
    hud.classList.add("active");
    game.start();
    toast("Willkommen in Aestra", "Klicke in die Welt, um die Kamera zu übernehmen.");
  } catch (error) {
    console.error(error);
    game?.dispose();
    game = null;
    bootScreen.classList.remove("active");
    mainMenu.classList.add("active");
    toast("Spielstart fehlgeschlagen", error instanceof Error ? error.message : "WebGL konnte nicht initialisiert werden.");
  }
}

function exitToMenu(): void {
  if (game) {
    game.save();
    game.dispose();
    game = null;
  }
  hud.classList.remove("active");
  inventoryPanel.classList.remove("active");
  tradePanel.classList.remove("active");
  pausePanel.classList.remove("active");
  deathPanel.classList.remove("active");
  mainMenu.classList.add("active");
  refreshMenu();
}

function renderHud(state: HUDState): void {
  $("#biome-name").textContent = state.landmark ? `${state.biome} · ${state.landmark}` : state.biome;
  $("#position-label").textContent = state.position;
  $("#time-label").textContent = state.timeLabel;
  $("#day-label").textContent = `Tag ${state.day}`;
  $("#day-icon").textContent = state.isNight ? "☾" : "☀";
  setBar("#health-fill", "#health-text", state.health);
  setBar("#hunger-fill", "#hunger-text", state.hunger);
  setBar("#stamina-fill", "#stamina-text", state.stamina);
  setBar("#armor-fill", "#armor-text", Math.min(100, state.armor * 2.5));
  $("#armor-text").textContent = String(state.armor);
  $("#xp-level").textContent = String(state.level);
  $("#xp-label").textContent = `${state.experience} / ${state.nextLevel} XP`;
  $<HTMLElement>("#xp-fill").style.width = `${Math.min(100, (state.experience / state.nextLevel) * 100)}%`;
  const target = $<HTMLElement>("#target-label");
  target.textContent = state.target;
  target.style.opacity = state.target ? "1" : "0";
  const mining = $<HTMLElement>("#mining-progress");
  mining.style.opacity = state.miningProgress > 0 ? "1" : "0";
  const miningFill = $<HTMLElement>("#mining-progress i");
  miningFill.style.width = `${Math.min(100, state.miningProgress * 100)}%`;
  if (state.quest) {
    $("#quest-title").textContent = state.quest.title;
    $("#quest-description").textContent = state.quest.description;
    $("#quest-progress-label").textContent = `${state.quest.value} / ${state.quest.target}`;
    $<HTMLElement>("#quest-progress-fill").style.width = `${Math.min(100, (state.quest.value / state.quest.target) * 100)}%`;
    const signature = `${state.quest.index}:${state.quest.total}`;
    if (signature !== questSignature) {
      questSignature = signature;
      renderDayOneChecklist(state.quest.index);
    }
  } else {
    $("#quest-title").textContent = "Aestra hört dich";
    $("#quest-description").textContent = "Alle aktuellen Expeditionsziele abgeschlossen.";
    $("#quest-progress-label").textContent = "Vollständig";
    $<HTMLElement>("#quest-progress-fill").style.width = "100%";
    if (questSignature !== "complete") {
      questSignature = "complete";
      renderDayOneChecklist(QUESTS.length);
    }
  }
  const signature = JSON.stringify(state.inventory.serialize());
  if (signature !== hotbarSignature) {
    hotbarSignature = signature;
    renderHotbar(state.inventory);
  }
}

function renderDayOneChecklist(completedQuests: number): void {
  const list = $("#day-one-checklist");
  list.replaceChildren();
  DAY_ONE_PHASES.forEach((phase, index) => {
    const item = document.createElement("li");
    const done = completedQuests >= phase.end;
    const active = !done && completedQuests >= phase.start;
    item.className = done ? "done" : active ? "current" : "locked";
    const marker = document.createElement("span");
    marker.textContent = done ? "✓" : String(index + 1);
    const label = document.createElement("b");
    label.textContent = phase.label;
    item.append(marker, label);
    list.append(item);
  });
}

function setBar(fillSelector: string, textSelector: string, value: number): void {
  $<HTMLElement>(fillSelector).style.width = `${Math.max(0, Math.min(100, value))}%`;
  $(textSelector).textContent = String(Math.ceil(value));
}

function renderInventory(inventory: Inventory, station: CraftingStation = activeCraftingStation): void {
  activeCraftingStation = station;
  renderHotbar(inventory);
  const buildableBlocks = Object.values(ITEMS).filter((item) => item.blockId !== undefined).length;
  $("#content-summary").textContent = `${Object.keys(ITEMS).length} Gegenstände · ${buildableBlocks} Baublöcke · ${Object.keys(CREATURE_DEFINITIONS).length} Kreaturen`;
  $("#bestiary-summary").textContent = `Bestiarium · ${Object.keys(CREATURE_DEFINITIONS).length} Kreaturen`;
  document.querySelectorAll<HTMLButtonElement>(".inventory-filter button").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === inventoryCategory);
  });
  const grid = $("#inventory-grid");
  grid.replaceChildren();
  const entries = Object.keys(ITEMS)
    .filter((id) => inventory.count(id) > 0)
    .filter((id) => inventoryCategory === "all" || ITEMS[id].category === inventoryCategory)
    .filter((id) => {
      const needle = inventorySearch.trim().toLocaleLowerCase("de");
      if (!needle) return true;
      const item = ITEMS[id];
      return `${item.name} ${item.description} ${id}`.toLocaleLowerCase("de").includes(needle);
    })
    .sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name, "de"));
  const slotCount = Math.max(30, Math.ceil(entries.length / 6) * 6);
  for (let index = 0; index < slotCount; index += 1) {
    const id = entries[index];
    if (!id) {
      const empty = document.createElement("div");
      empty.className = "inventory-slot empty";
      grid.append(empty);
      continue;
    }
    grid.append(createSlot(id, inventory.count(id), inventory, "inventory-slot"));
  }
  renderEquipment(inventory);
  renderRecipes(inventory, station);
  renderBestiary();
  const stationLabel = $("#crafting-station-label");
  const stationHelp = $("#station-help");
  const names: Record<CraftingStation, string> = {
    field: "Feldfertigung",
    workbench: "Feldwerkbank",
    hearth: "Lagerfeuer",
    forge: "Feldesse",
  };
  const help: Record<CraftingStation, string> = {
    field: "Einfache Rezepte, die du überall herstellen kannst.",
    workbench: "Werkzeuge, Bauteile und Ausrüstung herstellen.",
    hearth: "Nahrung zubereiten und sicher bis zum Morgen ruhen.",
    forge: "Erze schmelzen und Metalle verarbeiten.",
  };
  stationLabel.textContent = names[station];
  stationHelp.textContent = help[station];
  $<HTMLButtonElement>("#rest-at-hearth").hidden = station !== "hearth";
}

function renderHotbar(inventory: Inventory): void {
  const hotbar = $("#hotbar");
  hotbar.replaceChildren();
  inventory.hotbar.forEach((id, index) => {
    const slot = id
      ? createSlot(id, inventory.count(id), inventory, "hotbar-slot")
      : Object.assign(document.createElement("div"), { className: "hotbar-slot" });
    if (index === inventory.selected) slot.classList.add("selected");
    const number = document.createElement("span");
    number.className = "slot-number";
    number.textContent = String(index + 1);
    slot.prepend(number);
    hotbar.append(slot);
  });
  const selected = inventory.selectedItem();
  const label = $<HTMLElement>("#selected-item-label");
  label.textContent = selected ? ITEMS[selected].name : "Leere Hand";
  label.classList.toggle("empty", !selected);
}

function createSlot(id: string, count: number, inventory: Inventory, className: string): HTMLElement {
  const item = ITEMS[id];
  const slot = document.createElement("div");
  slot.className = className;
  slot.dataset.name = item.name;
  slot.dataset.category = item.category;
  if (item.tool) slot.dataset.tool = item.tool;
  slot.title = `${item.name} – ${item.description}`;
  const icon = document.createElement("img");
  icon.className = "slot-icon";
  icon.src = itemIconDataUrl(id);
  icon.alt = "";
  icon.draggable = false;
  slot.append(icon);
  if (item.maxDurability) {
    const durability = inventory.durability.get(id) ?? item.maxDurability;
    const track = document.createElement("span");
    track.className = "slot-durability";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, (durability / item.maxDurability) * 100)}%`;
    track.append(fill);
    slot.append(track);
  } else if (count > 1 || inventory.mode === "creative") {
    const amount = document.createElement("span");
    amount.className = "slot-count";
    amount.textContent = inventory.mode === "creative" ? "∞" : String(count);
    slot.append(amount);
  }
  if (className === "inventory-slot") {
    slot.tabIndex = 0;
    slot.setAttribute("role", "button");
    slot.addEventListener("click", () => {
      if (item.equipSlot) game?.equip(id);
      else if (inventory.assignSelected(id)) {
        renderInventory(inventory, activeCraftingStation);
        toast("Schnellleiste", `${item.name} liegt jetzt auf Platz ${inventory.selected + 1}.`);
      }
    });
  }
  return slot;
}

function renderEquipment(inventory: Inventory): void {
  const equipment = $("#equipment-grid");
  equipment.replaceChildren();
  const slots = [
    ["head", "Kopf"],
    ["chest", "Oberkörper"],
    ["legs", "Beine"],
    ["feet", "Füsse"],
  ] as const;
  slots.forEach(([slotId, label]) => {
    const wrapper = document.createElement("div");
    wrapper.className = "equipment-entry";
    const itemId = inventory.equipment[slotId];
    const slot = itemId
      ? createSlot(itemId, 1, inventory, "equipment-slot")
      : Object.assign(document.createElement("div"), { className: "equipment-slot empty" });
    const text = document.createElement("small");
    text.textContent = itemId ? ITEMS[itemId].name : label;
    wrapper.append(slot, text);
    equipment.append(wrapper);
  });
  $("#armor-total").textContent = `${inventory.armorValue()} Schutz`;
}

function renderBestiary(): void {
  const grid = $("#bestiary-grid");
  grid.replaceChildren();
  Object.values(CREATURE_DEFINITIONS)
    .sort((a, b) => a.name.localeCompare(b.name, "de"))
    .forEach((definition) => {
      const card = document.createElement("article");
      card.className = `bestiary-card ${definition.category}`;
      const icon = document.createElement("img");
      icon.className = "bestiary-icon";
      icon.src = creatureIconDataUrl(definition);
      icon.alt = "";
      icon.draggable = false;
      const copy = document.createElement("div");
      const title = document.createElement("b");
      title.textContent = definition.name;
      const details = document.createElement("small");
      details.textContent = `${categoryName(definition.category)} · ${definition.health} Leben · Beute: ${ITEMS[definition.drop.item].name}`;
      copy.append(title, details);
      card.append(icon, copy);
      grid.append(card);
    });
}

function categoryName(category: "passive" | "neutral" | "hostile"): string {
  return { passive: "Friedlich", neutral: "Neutral", hostile: "Feindlich" }[category];
}

function renderRecipes(inventory: Inventory, station: CraftingStation): void {
  const list = $("#recipe-list");
  list.replaceChildren();
  [...RECIPES]
    .sort((a, b) => {
      const aReady = recipeStationReady(a, station, inventory) ? 1 : 0;
      const bReady = recipeStationReady(b, station, inventory) ? 1 : 0;
      const aCraftable = inventory.canCraft(a, station) ? 1 : 0;
      const bCraftable = inventory.canCraft(b, station) ? 1 : 0;
      return bCraftable - aCraftable || bReady - aReady || a.name.localeCompare(b.name, "de");
    })
    .forEach((recipe) => {
      const stationReady = recipeStationReady(recipe, station, inventory);
      const card = document.createElement("article");
      card.className = stationReady ? "recipe-card" : "recipe-card locked";
      const pattern = createRecipePattern(recipe);
      const text = document.createElement("div");
      const title = document.createElement("b");
      title.textContent = `${recipe.output.count}× ${recipe.name}`;
      const cost = document.createElement("small");
      cost.textContent = recipe.inputs.map((input) => `${input.count}× ${ITEMS[input.item].name}`).join(" · ");
      const stationBadge = document.createElement("em");
      stationBadge.textContent = stationName(recipe.station);
      text.append(title, cost, stationBadge);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = stationReady ? "Fertigen" : `${stationName(recipe.station)} nötig`;
      button.disabled = stationReady && !inventory.has(recipe.inputs);
      button.addEventListener("click", () => game?.craft(recipe.id));
      card.append(pattern, text, button);
      list.append(card);
    });
}

function renderTrade(inventory: Inventory, traderName: string): void {
  $("#trader-name").textContent = traderName;
  $("#trade-wallet").textContent = `${inventory.count("sun_coin")} Sonnenmünzen`;
  const list = $("#trade-list");
  list.replaceChildren();
  TRADES.forEach((offer) => {
    const card = document.createElement("article");
    card.className = "trade-card";
    const input = document.createElement("div");
    input.className = "trade-item";
    const inputIcon = document.createElement("img");
    inputIcon.src = itemIconDataUrl(offer.input.item);
    inputIcon.alt = "";
    const inputCopy = document.createElement("span");
    inputCopy.innerHTML = `<b>${offer.input.count}× ${ITEMS[offer.input.item].name}</b><small>Du hast ${inventory.count(offer.input.item)}</small>`;
    input.append(inputIcon, inputCopy);

    const arrow = document.createElement("span");
    arrow.className = "trade-arrow";
    arrow.textContent = "→";

    const output = document.createElement("div");
    output.className = "trade-item";
    const outputIcon = document.createElement("img");
    outputIcon.src = itemIconDataUrl(offer.output.item);
    outputIcon.alt = "";
    const outputCopy = document.createElement("span");
    outputCopy.innerHTML = `<b>${offer.output.count}× ${ITEMS[offer.output.item].name}</b><small>+${offer.experience} XP</small>`;
    output.append(outputIcon, outputCopy);

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = offer.name;
    button.disabled = inventory.mode !== "creative" && inventory.count(offer.input.item) < offer.input.count;
    button.addEventListener("click", () => game?.trade(offer.id));
    card.append(input, arrow, output, button);
    list.append(card);
  });
}

function recipeStationReady(recipe: Recipe, station: CraftingStation, inventory: Inventory): boolean {
  return inventory.mode === "creative" || recipe.station === "field" || recipe.station === station;
}

function stationName(station: CraftingStation): string {
  return {
    field: "Feld",
    workbench: "Werkbank",
    hearth: "Lagerfeuer",
    forge: "Esse",
  }[station];
}

function createRecipePattern(recipe: Recipe): HTMLElement {
  const pattern = document.createElement("div");
  pattern.className = "recipe-pattern";
  const ingredients = recipe.inputs.flatMap((input) =>
    Array.from({ length: Math.min(9, input.count) }, () => input.item),
  ).slice(0, 9);
  for (let index = 0; index < 9; index += 1) {
    const cell = document.createElement("span");
    const itemId = ingredients[index];
    if (itemId) {
      const item = ITEMS[itemId];
      cell.style.setProperty("--ingredient-color", item.color);
      const icon = document.createElement("img");
      icon.src = itemIconDataUrl(itemId);
      icon.alt = "";
      icon.draggable = false;
      cell.append(icon);
      cell.title = item.name;
    } else {
      cell.className = "empty";
    }
    pattern.append(cell);
  }
  return pattern;
}

function showGamePanel(panel: "pause" | "inventory" | "trade" | "death" | null): void {
  inventoryPanel.classList.toggle("active", panel === "inventory");
  tradePanel.classList.toggle("active", panel === "trade");
  pausePanel.classList.toggle("active", panel === "pause");
  deathPanel.classList.toggle("active", panel === "death");
}

function renderDeath(hardcore: boolean): void {
  $("#death-title").textContent = hardcore ? "Deine letzte Glut ist erloschen." : "Du bist gefallen.";
  $("#death-copy").textContent = hardcore
    ? "Diese Ein-Leben-Expedition kann nur noch im Archiv bewahrt werden."
    : "Der Weltenkern kann dich zurückrufen.";
  $<HTMLButtonElement>("#respawn-btn").hidden = hardcore;
}

function showSubtitle(event: SoundEvent): void {
  const element = $("#sound-subtitle");
  element.textContent = `◖ ${event.label}`;
  window.clearTimeout(subtitleTimer);
  subtitleTimer = window.setTimeout(() => { element.textContent = ""; }, 1800);
}

function toast(title: string, message: string): void {
  const stack = $("#toast-stack");
  const item = document.createElement("div");
  item.className = "toast";
  const content = document.createElement("div");
  content.className = "toast-content";
  const heading = document.createElement("b");
  heading.textContent = title;
  const copy = document.createElement("small");
  copy.textContent = message;
  content.append(heading, copy);
  item.append(content);
  stack.append(item);
  window.setTimeout(() => {
    item.classList.add("out");
    window.setTimeout(() => item.remove(), 260);
  }, 3100);
}

function readSettingsFromUI(): Settings {
  return {
    renderDistance: Number($<HTMLInputElement>("#render-distance").value),
    fov: Number($<HTMLInputElement>("#fov").value),
    shadows: $<HTMLInputElement>("#shadows").checked,
    shaderPack: $<HTMLSelectElement>("#shader-pack").value as Settings["shaderPack"],
    brightness: Number($<HTMLInputElement>("#brightness").value),
    sensitivity: Number($<HTMLInputElement>("#sensitivity").value),
    volume: Number($<HTMLInputElement>("#volume").value),
    highContrast: $<HTMLInputElement>("#high-contrast").checked,
    reducedMotion: $<HTMLInputElement>("#reduced-motion").checked,
    subtitles: $<HTMLInputElement>("#subtitles").checked,
    uiScale: Number($<HTMLInputElement>("#ui-scale").value),
  };
}

function populateSettingsUI(): void {
  setInput("#render-distance", settings.renderDistance);
  setInput("#fov", settings.fov);
  $<HTMLInputElement>("#shadows").checked = settings.shadows;
  $<HTMLSelectElement>("#shader-pack").value = settings.shaderPack;
  setInput("#brightness", settings.brightness);
  setInput("#sensitivity", settings.sensitivity);
  setInput("#volume", settings.volume);
  $<HTMLInputElement>("#high-contrast").checked = settings.highContrast;
  $<HTMLInputElement>("#reduced-motion").checked = settings.reducedMotion;
  $<HTMLInputElement>("#subtitles").checked = settings.subtitles;
  setInput("#ui-scale", settings.uiScale);
  updateSettingOutputs();
}

function setInput(selector: string, value: number): void {
  $<HTMLInputElement>(selector).value = String(value);
}

function updateSettingOutputs(): void {
  $("#render-distance-output").textContent = `${$<HTMLInputElement>("#render-distance").value} Chunks`;
  $("#fov-output").textContent = `${$<HTMLInputElement>("#fov").value}°`;
  $("#brightness-output").textContent = `${$<HTMLInputElement>("#brightness").value}%`;
  $("#sensitivity-output").textContent = `${$<HTMLInputElement>("#sensitivity").value}%`;
  $("#volume-output").textContent = `${$<HTMLInputElement>("#volume").value}%`;
  $("#ui-scale-output").textContent = `${$<HTMLInputElement>("#ui-scale").value}%`;
}

function applySettingsToDocument(): void {
  document.body.classList.toggle("high-contrast", settings.highContrast);
  document.body.classList.toggle("reduced-motion", settings.reducedMotion);
  document.documentElement.style.setProperty("--ui-scale", String(settings.uiScale / 100));
}

function modeName(mode: GameMode): string {
  return { survival: "Überleben", creative: "Freies Formen", hardcore: "Letzte Glut", spectator: "Beobachter" }[mode];
}

function difficultyName(difficulty: Difficulty): string {
  return { peaceful: "Friedlich", easy: "Leicht", normal: "Normal", hard: "Schwer" }[difficulty];
}

continueButton.addEventListener("click", () => {
  const latest = store.list()[0];
  if (latest) void launchWorld(latest.id);
});

$("#new-world-btn").addEventListener("click", () => {
  $<HTMLInputElement>("#world-name").value = "Mein Emberwild";
  $<HTMLInputElement>("#world-seed").value = "";
  worldDialog.showModal();
});

$("#worlds-btn").addEventListener("click", () => {
  renderWorldList();
  worldsDialog.showModal();
});

$("#settings-btn").addEventListener("click", () => {
  populateSettingsUI();
  settingsDialog.showModal();
});

$("#create-world-btn").addEventListener("click", (event) => {
  event.preventDefault();
  const name = $<HTMLInputElement>("#world-name").value.trim() || "Unbenannte Expedition";
  const providedSeed = $<HTMLInputElement>("#world-seed").value.trim();
  const seedText = providedSeed || `aestra-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`;
  const mode = $<HTMLInputElement>('input[name="mode"]:checked').value as GameMode;
  const difficulty = $<HTMLSelectElement>("#world-difficulty").value as Difficulty;
  const now = Date.now();
  const meta: WorldMeta = {
    id: crypto.randomUUID(),
    name,
    seedText,
    seed: seedFromString(seedText),
    mode,
    difficulty: mode === "hardcore" ? "hard" : difficulty,
    createdAt: now,
    updatedAt: now,
    playSeconds: 0,
    day: 1,
  };
  const save = createInitialSave(meta);
  store.save(save);
  worldDialog.close();
  void launchWorld(meta.id);
});

$("#inventory-close").addEventListener("click", () => game?.resume());
$("#trade-close").addEventListener("click", () => game?.resume());
$("#rest-at-hearth").addEventListener("click", () => game?.restAtHearth());
$("#resume-btn").addEventListener("click", () => game?.resume());
$("#save-btn").addEventListener("click", () => {
  game?.save();
  toast("Welt gesichert", "Der aktuelle Weltenstand wurde gespeichert.");
});
$("#pause-settings-btn").addEventListener("click", () => {
  populateSettingsUI();
  settingsDialog.showModal();
});
$("#exit-btn").addEventListener("click", exitToMenu);
$("#death-exit-btn").addEventListener("click", exitToMenu);
$("#respawn-btn").addEventListener("click", () => game?.respawn());

document.querySelectorAll<HTMLButtonElement>(".inventory-filter button").forEach((button) => {
  button.addEventListener("click", () => {
    inventoryCategory = (button.dataset.category ?? "all") as ItemCategory | "all";
    if (game) renderInventory(game.inventory);
  });
});

$<HTMLInputElement>("#inventory-search").addEventListener("input", (event) => {
  inventorySearch = (event.currentTarget as HTMLInputElement).value;
  if (game) renderInventory(game.inventory);
});

document.querySelectorAll<HTMLButtonElement>(".settings-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".settings-tabs button").forEach((entry) => entry.classList.remove("active"));
    document.querySelectorAll(".settings-page").forEach((page) => page.classList.remove("active"));
    button.classList.add("active");
    $(`.settings-page[data-page="${button.dataset.tab}"]`).classList.add("active");
  });
});

document.querySelectorAll<HTMLInputElement>(".settings-page input").forEach((input) => {
  input.addEventListener("input", updateSettingOutputs);
});

$("#settings-done").addEventListener("click", () => {
  settings = readSettingsFromUI();
  persistSettings();
  applySettingsToDocument();
  game?.applySettings(settings);
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event as BeforeInstallPromptEvent;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("beforeunload", () => {
  game?.save();
});

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  });
}

void boot();
