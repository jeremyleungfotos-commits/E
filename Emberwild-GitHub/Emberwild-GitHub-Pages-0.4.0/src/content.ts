import type { BiomeId, EquipSlot } from "./types";

export type ToolType = "pick" | "axe" | "shovel" | "blade" | "bow" | "hoe";
export type ItemCategory = "block" | "material" | "tool" | "armor" | "food" | "seed";
export type CraftingStation = "field" | "workbench" | "hearth" | "forge";
export type TextureStyle =
  | "stone"
  | "soil"
  | "surface"
  | "sand"
  | "wood"
  | "plank"
  | "leaf"
  | "water"
  | "ore"
  | "crystal"
  | "brick"
  | "metal"
  | "ice"
  | "organic"
  | "crop";

export enum BlockId {
  Air = 0,
  Bedstone = 1,
  Slate = 2,
  RichSoil = 3,
  SunSod = 4,
  EmberSand = 5,
  FrostLoam = 6,
  BogMoss = 7,
  Emberwood = 8,
  Amberleaf = 9,
  Water = 10,
  PrismOre = 11,
  EmberOre = 12,
  LumenCrystal = 13,
  CraftedStone = 14,
  EmberPlank = 15,
  Glowglass = 16,
  ForgedMetal = 17,
  Cobble = 18,
  PaleStone = 19,
  PaleBrick = 20,
  DarkBrick = 21,
  AmberSandstone = 22,
  Snow = 23,
  Ice = 24,
  Clay = 25,
  MudBrick = 26,
  VerdantSod = 27,
  VerdantLeaf = 28,
  AncientWood = 29,
  CopperOre = 30,
  IronOre = 31,
  GoldOre = 32,
  SkyOre = 33,
  Coalstone = 34,
  Basalt = 35,
  AshSoil = 36,
  AzureSand = 37,
  Cactus = 38,
  LanternStone = 39,
  ForgeBlock = 40,
  Bookstone = 41,
  Mosaic = 42,
  Frostwood = 43,
  Frostleaf = 44,
  ReedThatch = 45,
  ObsidianGlass = 46,
  CrystalBrick = 47,
  RoadStone = 48,
  FieldBench = 49,
  Campfire = 50,
  Farmland = 51,
  SunwheatYoung = 52,
  SunwheatMature = 53,
  GlowrootYoung = 54,
  GlowrootMature = 55,
}

export interface BlockDefinition {
  id: BlockId;
  key: string;
  name: string;
  color: string;
  accent: string;
  hardness: number;
  solid: boolean;
  style: TextureStyle;
  transparent?: boolean;
  emissive?: boolean;
  drop?: string;
  bonusDrop?: { item: string; chance: number; count?: number };
  preferredTool?: Exclude<ToolType, "bow">;
  topColor?: string;
  bottomColor?: string;
}

const block = (
  id: BlockId,
  key: string,
  name: string,
  color: string,
  accent: string,
  hardness: number,
  style: TextureStyle,
  extra: Partial<BlockDefinition> = {},
): BlockDefinition => ({
  id,
  key,
  name,
  color,
  accent,
  hardness,
  style,
  solid: true,
  drop: key,
  ...extra,
});

export const BLOCKS: Record<BlockId, BlockDefinition> = {
  [BlockId.Air]: block(BlockId.Air, "air", "Luft", "#000000", "#000000", 0, "organic", { solid: false, drop: undefined }),
  [BlockId.Bedstone]: block(BlockId.Bedstone, "bedstone", "Grundstein", "#252733", "#555968", 999, "stone", { drop: undefined, preferredTool: "pick" }),
  [BlockId.Slate]: block(BlockId.Slate, "slate", "Dämmerschiefer", "#667382", "#a3b0bb", 1.25, "stone", { preferredTool: "pick" }),
  [BlockId.RichSoil]: block(BlockId.RichSoil, "rich_soil", "Nährerde", "#76543b", "#b48660", 0.42, "soil", { preferredTool: "shovel" }),
  [BlockId.SunSod]: block(BlockId.SunSod, "sun_sod", "Sonnensode", "#79ad4d", "#cfe87a", 0.5, "surface", {
    preferredTool: "shovel",
    topColor: "#85bd55",
    bottomColor: "#76543b",
    bonusDrop: { item: "plant_fiber", chance: 0.35 },
  }),
  [BlockId.EmberSand]: block(BlockId.EmberSand, "ember_sand", "Glutsand", "#d98a4d", "#ffc476", 0.35, "sand", {
    preferredTool: "shovel",
    bonusDrop: { item: "flint", chance: 0.12 },
  }),
  [BlockId.FrostLoam]: block(BlockId.FrostLoam, "frost_loam", "Reiflehm", "#b6ccd0", "#f0ffff", 0.55, "surface", {
    preferredTool: "shovel",
    topColor: "#d9eeee",
    bottomColor: "#72858a",
  }),
  [BlockId.BogMoss]: block(BlockId.BogMoss, "bog_moss", "Tintenmoos", "#4e846c", "#8cc69a", 0.44, "surface", {
    preferredTool: "shovel",
    topColor: "#5a9879",
    bottomColor: "#4a3f3a",
    bonusDrop: { item: "plant_fiber", chance: 0.45 },
  }),
  [BlockId.Emberwood]: block(BlockId.Emberwood, "emberwood", "Glutstamm", "#82472e", "#e08a4e", 0.82, "wood", { preferredTool: "axe" }),
  [BlockId.Amberleaf]: block(BlockId.Amberleaf, "amberleaf", "Bernsteinlaub", "#d78b3e", "#ffe17a", 0.2, "leaf", {
    transparent: true,
    preferredTool: "axe",
    bonusDrop: { item: "honeyfruit", chance: 0.12 },
  }),
  [BlockId.Water]: block(BlockId.Water, "water", "Aestrawasser", "#3a9fc5", "#9deaff", 0, "water", { solid: false, transparent: true, drop: undefined }),
  [BlockId.PrismOre]: block(BlockId.PrismOre, "prism_ore", "Prismader", "#596675", "#63f2dc", 1.75, "ore", { drop: "prism_shard", preferredTool: "pick" }),
  [BlockId.EmberOre]: block(BlockId.EmberOre, "ember_ore", "Glutader", "#51434a", "#ff7544", 2.2, "ore", { drop: "ember_core", preferredTool: "pick" }),
  [BlockId.LumenCrystal]: block(BlockId.LumenCrystal, "lumen_crystal", "Lumenprisma", "#65e1d4", "#e8fffb", 0.72, "crystal", {
    transparent: true,
    emissive: true,
    preferredTool: "pick",
  }),
  [BlockId.CraftedStone]: block(BlockId.CraftedStone, "crafted_stone", "Runenquader", "#777b88", "#e2b777", 1.4, "brick", { preferredTool: "pick" }),
  [BlockId.EmberPlank]: block(BlockId.EmberPlank, "ember_plank", "Glutdiele", "#ad663b", "#f2ad63", 0.7, "plank", { preferredTool: "axe" }),
  [BlockId.Glowglass]: block(BlockId.Glowglass, "glowglass", "Glaslicht", "#9de4dd", "#fff0a3", 0.55, "crystal", {
    transparent: true,
    emissive: true,
    preferredTool: "pick",
  }),
  [BlockId.ForgedMetal]: block(BlockId.ForgedMetal, "forged_metal", "Aestralstahlblock", "#8793a0", "#f2a35f", 2.5, "metal", { preferredTool: "pick" }),
  [BlockId.Cobble]: block(BlockId.Cobble, "cobble", "Bruchstein", "#737b83", "#aab2b8", 1.15, "stone", { preferredTool: "pick" }),
  [BlockId.PaleStone]: block(BlockId.PaleStone, "pale_stone", "Hellstein", "#d5cbb2", "#fff2d1", 1.2, "stone", { preferredTool: "pick" }),
  [BlockId.PaleBrick]: block(BlockId.PaleBrick, "pale_brick", "Hellsteinziegel", "#dfd2b2", "#fff4cf", 1.45, "brick", { preferredTool: "pick" }),
  [BlockId.DarkBrick]: block(BlockId.DarkBrick, "dark_brick", "Dunkelziegel", "#454654", "#7a7e91", 1.65, "brick", { preferredTool: "pick" }),
  [BlockId.AmberSandstone]: block(BlockId.AmberSandstone, "amber_sandstone", "Bernsteinsandstein", "#e2ad63", "#ffe0a0", 1.0, "brick", { preferredTool: "pick" }),
  [BlockId.Snow]: block(BlockId.Snow, "snow", "Pulverschnee", "#eaf6f4", "#ffffff", 0.25, "surface", {
    preferredTool: "shovel",
    topColor: "#f8ffff",
    bottomColor: "#b9d1d4",
  }),
  [BlockId.Ice]: block(BlockId.Ice, "ice", "Klareis", "#8fd5ec", "#e9ffff", 0.45, "ice", { transparent: true, preferredTool: "pick" }),
  [BlockId.Clay]: block(BlockId.Clay, "clay", "Blauerde", "#8aa5af", "#c5dde0", 0.5, "soil", { drop: "clay_lump", preferredTool: "shovel" }),
  [BlockId.MudBrick]: block(BlockId.MudBrick, "mud_brick", "Moorziegel", "#66564c", "#9e8873", 1.0, "brick", { preferredTool: "pick" }),
  [BlockId.VerdantSod]: block(BlockId.VerdantSod, "verdant_sod", "Dschungelrasen", "#3f9d52", "#8fe57b", 0.5, "surface", {
    preferredTool: "shovel",
    topColor: "#49ad57",
    bottomColor: "#684a35",
    bonusDrop: { item: "plant_fiber", chance: 0.55 },
  }),
  [BlockId.VerdantLeaf]: block(BlockId.VerdantLeaf, "verdant_leaf", "Urwaldlaub", "#268c49", "#70d873", 0.2, "leaf", {
    transparent: true,
    preferredTool: "axe",
    bonusDrop: { item: "plant_fiber", chance: 0.35, count: 2 },
  }),
  [BlockId.AncientWood]: block(BlockId.AncientWood, "ancient_wood", "Urwaldstamm", "#62412f", "#ae7950", 0.95, "wood", { preferredTool: "axe" }),
  [BlockId.CopperOre]: block(BlockId.CopperOre, "copper_ore", "Kupferader", "#69717a", "#e58a5e", 1.45, "ore", { drop: "raw_copper", preferredTool: "pick" }),
  [BlockId.IronOre]: block(BlockId.IronOre, "iron_ore", "Eisenader", "#68717c", "#d3aa82", 1.8, "ore", { drop: "raw_iron", preferredTool: "pick" }),
  [BlockId.GoldOre]: block(BlockId.GoldOre, "gold_ore", "Goldader", "#625d55", "#ffd95c", 2.0, "ore", { drop: "raw_gold", preferredTool: "pick" }),
  [BlockId.SkyOre]: block(BlockId.SkyOre, "sky_ore", "Himmelsader", "#56647c", "#8dbfff", 2.2, "ore", { drop: "sky_crystal", preferredTool: "pick" }),
  [BlockId.Coalstone]: block(BlockId.Coalstone, "coalstone", "Kohlenstein", "#59616b", "#262b32", 1.25, "ore", { drop: "coal_shard", preferredTool: "pick" }),
  [BlockId.Basalt]: block(BlockId.Basalt, "basalt", "Nachtbasalt", "#343844", "#656b79", 1.8, "stone", { preferredTool: "pick" }),
  [BlockId.AshSoil]: block(BlockId.AshSoil, "ash_soil", "Ascheboden", "#67605c", "#a99b91", 0.45, "soil", { preferredTool: "shovel" }),
  [BlockId.AzureSand]: block(BlockId.AzureSand, "azure_sand", "Azurstrand", "#e6d9aa", "#fff3bf", 0.34, "sand", {
    preferredTool: "shovel",
    bonusDrop: { item: "flint", chance: 0.16 },
  }),
  [BlockId.Cactus]: block(BlockId.Cactus, "cactus", "Glutkaktus", "#4b9b62", "#8bd27d", 0.42, "organic", {
    preferredTool: "axe",
    bonusDrop: { item: "plant_fiber", chance: 0.8, count: 2 },
  }),
  [BlockId.LanternStone]: block(BlockId.LanternStone, "lantern_stone", "Laternenstein", "#d3a64d", "#fff4a8", 0.9, "crystal", {
    emissive: true,
    preferredTool: "pick",
  }),
  [BlockId.ForgeBlock]: block(BlockId.ForgeBlock, "forge_block", "Feldesse", "#4d515b", "#ff854c", 2.0, "metal", { emissive: true, preferredTool: "pick" }),
  [BlockId.Bookstone]: block(BlockId.Bookstone, "bookstone", "Archivstein", "#6c4d43", "#e8c071", 1.1, "brick", { preferredTool: "axe" }),
  [BlockId.Mosaic]: block(BlockId.Mosaic, "mosaic", "Sternenmosaik", "#597d86", "#f1c96b", 1.3, "brick", { preferredTool: "pick" }),
  [BlockId.Frostwood]: block(BlockId.Frostwood, "frostwood", "Reifstamm", "#796b63", "#d7e8e5", 0.9, "wood", { preferredTool: "axe" }),
  [BlockId.Frostleaf]: block(BlockId.Frostleaf, "frostleaf", "Reifnadeln", "#79a5a1", "#d8ffff", 0.2, "leaf", { transparent: true, preferredTool: "axe" }),
  [BlockId.ReedThatch]: block(BlockId.ReedThatch, "reed_thatch", "Schilfdach", "#b79655", "#ead483", 0.45, "organic", { preferredTool: "axe" }),
  [BlockId.ObsidianGlass]: block(BlockId.ObsidianGlass, "obsidian_glass", "Nachtglas", "#29263e", "#a277e8", 3.0, "crystal", {
    transparent: true,
    emissive: true,
    preferredTool: "pick",
  }),
  [BlockId.CrystalBrick]: block(BlockId.CrystalBrick, "crystal_brick", "Kristallziegel", "#7fb7bb", "#dbffff", 1.6, "brick", {
    emissive: true,
    preferredTool: "pick",
  }),
  [BlockId.RoadStone]: block(BlockId.RoadStone, "road_stone", "Pfadstein", "#8c8274", "#cabc9f", 1.0, "brick", { preferredTool: "pick" }),
  [BlockId.FieldBench]: block(BlockId.FieldBench, "field_bench", "Feldwerkbank", "#a8673f", "#f0bf78", 0.82, "plank", {
    preferredTool: "axe",
  }),
  [BlockId.Campfire]: block(BlockId.Campfire, "campfire", "Lagerfeuer", "#5b4537", "#ff9a4d", 0.72, "organic", {
    emissive: true,
    preferredTool: "axe",
  }),
  [BlockId.Farmland]: block(BlockId.Farmland, "farmland", "Bewässertes Ackerland", "#654329", "#a97545", 0.48, "soil", {
    preferredTool: "shovel",
    topColor: "#76502f",
    bottomColor: "#5a3a26",
  }),
  [BlockId.SunwheatYoung]: block(BlockId.SunwheatYoung, "sunwheat_young", "Junger Sonnenweizen", "#73a84f", "#d8c458", 0.12, "crop", {
    solid: false,
    transparent: true,
    drop: "sunwheat_seed",
  }),
  [BlockId.SunwheatMature]: block(BlockId.SunwheatMature, "sunwheat_mature", "Reifer Sonnenweizen", "#c5aa44", "#ffe476", 0.16, "crop", {
    solid: false,
    transparent: true,
    drop: "sunwheat",
    bonusDrop: { item: "sunwheat_seed", chance: 1, count: 2 },
  }),
  [BlockId.GlowrootYoung]: block(BlockId.GlowrootYoung, "glowroot_young", "Junge Glutwurzel", "#4f9b58", "#e97342", 0.12, "crop", {
    solid: false,
    transparent: true,
    drop: "glowroot_seed",
  }),
  [BlockId.GlowrootMature]: block(BlockId.GlowrootMature, "glowroot_mature", "Reife Glutwurzel", "#3f8d51", "#ff7845", 0.18, "crop", {
    solid: false,
    transparent: true,
    drop: "glowroot",
    bonusDrop: { item: "glowroot_seed", chance: 1, count: 2 },
  }),
};

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  color: string;
  glyph: string;
  maxStack: number;
  category: ItemCategory;
  blockId?: BlockId;
  tool?: ToolType;
  power?: number;
  attackDamage?: number;
  attackRange?: number;
  cooldown?: number;
  maxDurability?: number;
  food?: number;
  heal?: number;
  equipSlot?: EquipSlot;
  armor?: number;
  seedFor?: BlockId;
}

const blockItem = (definition: BlockDefinition): ItemDefinition => ({
  id: definition.key,
  name: definition.name,
  description: definition.id === BlockId.FieldBench
    ? "Platzierbare Arbeitsstation für Werkzeuge und Ausrüstung"
    : definition.id === BlockId.Campfire
      ? "Platzierbare Koch- und Ruhestelle mit warmem Licht"
      : "Platzierbares Weltmaterial",
  color: definition.color,
  glyph: definition.id === BlockId.FieldBench
    ? "▦"
    : definition.id === BlockId.Campfire
      ? "♨"
      : definition.style === "wood"
        ? "▥"
        : definition.style === "leaf"
          ? "✤"
          : definition.emissive
            ? "✦"
            : "■",
  maxStack: 99,
  category: "block",
  blockId: definition.id,
});

const blockItems = Object.fromEntries(
  Object.values(BLOCKS)
    .filter((definition) =>
      definition.id !== BlockId.Air
      && definition.id !== BlockId.Bedstone
      && definition.id !== BlockId.Water
      && definition.style !== "crop",
    )
    .map((definition) => [definition.key, blockItem(definition)]),
) as Record<string, ItemDefinition>;

const material = (id: string, name: string, color: string, glyph: string, description: string): ItemDefinition => ({
  id,
  name,
  color,
  glyph,
  description,
  maxStack: 99,
  category: "material",
});

const food = (id: string, name: string, color: string, glyph: string, nutrition: number, heal = 1): ItemDefinition => ({
  id,
  name,
  color,
  glyph,
  description: `Nahrung · ${nutrition} Sättigung`,
  maxStack: 32,
  category: "food",
  food: nutrition,
  heal,
});

const seed = (
  id: string,
  name: string,
  color: string,
  glyph: string,
  description: string,
  seedFor: BlockId,
): ItemDefinition => ({
  id,
  name,
  color,
  glyph,
  description,
  maxStack: 64,
  category: "seed",
  seedFor,
});

const tool = (
  id: string,
  name: string,
  kind: ToolType,
  color: string,
  glyph: string,
  power: number,
  damage: number,
  durability: number,
  range = kind === "bow" ? 18 : 4.7,
): ItemDefinition => ({
  id,
  name,
  description: kind === "bow" ? "Fernkampfwaffe" : `${kind === "blade" ? "Nahkampfwaffe" : "Werkzeug"} · Stärke ${power.toFixed(1)}`,
  color,
  glyph,
  maxStack: 1,
  category: "tool",
  tool: kind,
  power,
  attackDamage: damage,
  attackRange: range,
  cooldown: kind === "bow" ? 0.9 : kind === "blade" ? 0.42 : 0.66,
  maxDurability: durability,
});

const armor = (
  id: string,
  name: string,
  slot: EquipSlot,
  color: string,
  glyph: string,
  protection: number,
  durability: number,
): ItemDefinition => ({
  id,
  name,
  description: `Ausrüstung · ${protection} Schutz`,
  color,
  glyph,
  maxStack: 1,
  category: "armor",
  equipSlot: slot,
  armor: protection,
  maxDurability: durability,
});

export const ITEMS: Record<string, ItemDefinition> = {
  ...blockItems,

  stick: material("stick", "Stab", "#a86c3d", "╱", "Grundmaterial für Werkzeuge"),
  plant_fiber: material("plant_fiber", "Pflanzenfaser", "#7fbd62", "≋", "Zähe Faser aus der Wildnis"),
  coal_shard: material("coal_shard", "Kohlensplitter", "#343943", "◆", "Brennstoff für Legierungen"),
  raw_copper: material("raw_copper", "Rohkupfer", "#d97f58", "●", "Unverarbeitetes Kupfererz"),
  copper_ingot: material("copper_ingot", "Kupferbarren", "#e69668", "▬", "Weiches Metall für frühe Ausrüstung"),
  raw_iron: material("raw_iron", "Roheisen", "#bca58c", "●", "Unverarbeitetes Eisenerz"),
  forged_ingot: material("forged_ingot", "Aestralstahlbarren", "#aab5be", "▬", "Zäher Stahl für hochwertige Ausrüstung"),
  raw_gold: material("raw_gold", "Rohgold", "#efc347", "●", "Wertvolles, unverarbeitetes Erz"),
  gold_ingot: material("gold_ingot", "Goldbarren", "#ffd65c", "▬", "Seltenes Metall für Mosaike und Relikte"),
  prism_shard: material("prism_shard", "Prismasplitter", "#55e5d5", "◆", "Singender Splitter aus einer tiefen Ader"),
  ember_core: material("ember_core", "Glutkern", "#ff7040", "●", "Heisser Kern für fortgeschrittene Fertigung"),
  sky_crystal: material("sky_crystal", "Himmelskristall", "#80b7ff", "✧", "Kristall aus hochgelegenen Adern"),
  crystal_dust: material("crystal_dust", "Kristallstaub", "#b9fff4", "⁙", "Feiner Leuchtstaub"),
  clay_lump: material("clay_lump", "Tonklumpen", "#8ca9b4", "●", "Formbarer Ton"),
  flint: material("flint", "Funkenstein", "#4e5965", "◈", "Scharfer Steinsplitter"),
  leather: material("leather", "Wildleder", "#9b6547", "▰", "Robustes gegerbtes Leder"),
  wool: material("wool", "Sonnenwolle", "#e8dfbd", "≈", "Weiche Wolle"),
  feather: material("feather", "Himmelsfeder", "#ecf3e8", "〆", "Leichte Feder"),
  string: material("string", "Sehnenfaden", "#d5cfbd", "⌁", "Fester Faden"),
  bone: material("bone", "Runenknochen", "#e1d9bd", "╫", "Harter Knochen"),
  slime_gel: material("slime_gel", "Moorgelee", "#77ce88", "●", "Federndes organisches Gel"),
  shell: material("shell", "Flussschale", "#b8d5d7", "◒", "Wasserfeste Schale"),
  scale: material("scale", "Nachtschuppe", "#665b9e", "◩", "Leichte, widerstandsfähige Schuppe"),
  honey_resin: material("honey_resin", "Honigharz", "#f0b64f", "⬟", "Süsses, klebriges Harz"),
  sun_coin: material("sun_coin", "Sonnenmünze", "#f6c64f", "◉", "Handelswährung der Wanderhändler"),

  sunwheat_seed: seed("sunwheat_seed", "Sonnenweizensaat", "#bba84e", "⌁", "Auf Ackerland pflanzen", BlockId.SunwheatYoung),
  glowroot_seed: seed("glowroot_seed", "Glutwurzelsaat", "#df7044", "⌁", "Auf Ackerland pflanzen", BlockId.GlowrootYoung),

  sunberry: food("sunberry", "Sonnenbeere", "#ed5650", "♣", 18, 2),
  sunwheat: food("sunwheat", "Sonnenweizen", "#d7bb53", "≋", 8, 0),
  glowroot: food("glowroot", "Glutwurzel", "#df7044", "♠", 16, 2),
  field_bread: food("field_bread", "Feldbrot", "#d7a35e", "▱", 26, 2),
  roast_root: food("roast_root", "Geröstete Glutwurzel", "#db7f45", "◒", 22, 3),
  ember_stew: food("ember_stew", "Embereintopf", "#f08b4d", "∪", 42, 6),
  honeyfruit: food("honeyfruit", "Honigfrucht", "#f1bb43", "●", 24, 3),
  river_fillet: food("river_fillet", "Flussfilet", "#8dcbd0", "◁", 28, 3),
  mushroom_skewer: food("mushroom_skewer", "Pilzspiess", "#c98563", "Ψ", 25, 2),
  crystal_apple: food("crystal_apple", "Kristallapfel", "#75e8d1", "●", 36, 10),
  raw_meat: food("raw_meat", "Rohes Wildfleisch", "#c86661", "◩", 8, 0),
  cooked_meat: food("cooked_meat", "Gebratenes Wildfleisch", "#9c513d", "◩", 34, 4),
  bird_egg: food("bird_egg", "Sprenkenei", "#e9dfc0", "●", 10, 1),
  meadow_milk: food("meadow_milk", "Wiesenmilch", "#f4f2df", "▣", 14, 2),

  trail_pick: tool("trail_pick", "Pfadhacke", "pick", "#a86c3d", "⌁", 1.25, 3, 70),
  trail_axe: tool("trail_axe", "Pfadaxt", "axe", "#a86c3d", "Γ", 1.25, 4, 70),
  trail_shovel: tool("trail_shovel", "Pfadschaufel", "shovel", "#a86c3d", "♠", 1.3, 2.5, 70),
  trail_blade: tool("trail_blade", "Pfadklinge", "blade", "#a86c3d", "╱", 1.0, 5, 70),
  slate_pick: tool("slate_pick", "Schieferhacke", "pick", "#75818d", "⌁", 1.75, 4, 140),
  slate_axe: tool("slate_axe", "Schieferaxt", "axe", "#75818d", "Γ", 1.75, 5, 140),
  slate_shovel: tool("slate_shovel", "Schieferschaufel", "shovel", "#75818d", "♠", 1.8, 3.5, 140),
  slate_blade: tool("slate_blade", "Schieferklinge", "blade", "#75818d", "╱", 1.1, 7, 140),
  copper_pick: tool("copper_pick", "Kupferhacke", "pick", "#df8d61", "⌁", 2.2, 5, 210),
  copper_axe: tool("copper_axe", "Kupferaxt", "axe", "#df8d61", "Γ", 2.2, 6, 210),
  copper_shovel: tool("copper_shovel", "Kupferschaufel", "shovel", "#df8d61", "♠", 2.3, 4, 210),
  copper_blade: tool("copper_blade", "Kupferklinge", "blade", "#df8d61", "╱", 1.2, 9, 210),
  resonance_pick: tool("resonance_pick", "Resonanzhacke", "pick", "#aab8c4", "⌁", 3.0, 6, 420),
  ember_axe: tool("ember_axe", "Glutaxt", "axe", "#f09955", "Γ", 3.0, 8, 420),
  forged_shovel: tool("forged_shovel", "Stahlschaufel", "shovel", "#aab8c4", "♠", 3.15, 5, 420),
  forged_blade: tool("forged_blade", "Stahlklinge", "blade", "#c8d1d7", "╱", 1.35, 12, 420),
  prism_pick: tool("prism_pick", "Prismahacke", "pick", "#68e6d7", "⌁", 4.2, 8, 820),
  prism_axe: tool("prism_axe", "Prismaaxt", "axe", "#68e6d7", "Γ", 4.2, 10, 820),
  prism_shovel: tool("prism_shovel", "Prismaschaufel", "shovel", "#68e6d7", "♠", 4.4, 7, 820),
  ember_blade: tool("ember_blade", "Prismaklinge", "blade", "#8ff5e9", "╱", 1.5, 16, 820),
  trail_hoe: tool("trail_hoe", "Pfadhaue", "hoe", "#a86c3d", "⌐", 1.0, 2, 80),
  slate_hoe: tool("slate_hoe", "Schieferhaue", "hoe", "#75818d", "⌐", 1.0, 3, 150),
  copper_hoe: tool("copper_hoe", "Kupferhaue", "hoe", "#df8d61", "⌐", 1.0, 4, 230),
  forged_hoe: tool("forged_hoe", "Stahlhaue", "hoe", "#aab8c4", "⌐", 1.0, 5, 450),
  prism_hoe: tool("prism_hoe", "Prismahaue", "hoe", "#68e6d7", "⌐", 1.0, 7, 850),
  branchbow: tool("branchbow", "Astbogen", "bow", "#aa7646", ")", 1.0, 7, 180, 18),
  prism_bow: tool("prism_bow", "Prismabogen", "bow", "#70e8d8", ")", 1.0, 13, 520, 24),

  hide_hood: armor("hide_hood", "Wildlederhaube", "head", "#9c6849", "◒", 2, 130),
  hide_tunic: armor("hide_tunic", "Wildledertunika", "chest", "#9c6849", "╬", 4, 180),
  hide_leggings: armor("hide_leggings", "Wildlederhose", "legs", "#9c6849", "⋔", 3, 160),
  hide_boots: armor("hide_boots", "Wildlederstiefel", "feet", "#9c6849", "∪", 2, 130),
  forged_helm: armor("forged_helm", "Stahlhelm", "head", "#aab6c0", "◒", 4, 360),
  forged_chest: armor("forged_chest", "Stahlharnisch", "chest", "#aab6c0", "╬", 8, 500),
  forged_leggings: armor("forged_leggings", "Stahlbeinlinge", "legs", "#aab6c0", "⋔", 6, 460),
  forged_boots: armor("forged_boots", "Stahlstiefel", "feet", "#aab6c0", "∪", 4, 380),
  prism_helm: armor("prism_helm", "Prismahelm", "head", "#6de5d8", "◒", 6, 760),
  prism_chest: armor("prism_chest", "Prismapanzer", "chest", "#6de5d8", "╬", 12, 980),
  prism_leggings: armor("prism_leggings", "Prismabeinlinge", "legs", "#6de5d8", "⋔", 9, 900),
  prism_boots: armor("prism_boots", "Prismastiefel", "feet", "#6de5d8", "∪", 6, 780),
};

export interface Recipe {
  id: string;
  name: string;
  output: { item: string; count: number };
  inputs: Array<{ item: string; count: number }>;
  category?: ItemCategory;
  station: CraftingStation;
}

const recipe = (
  id: string,
  name: string,
  output: string,
  count: number,
  inputs: Array<[string, number]>,
  station: CraftingStation = "workbench",
): Recipe => ({
  id,
  name,
  output: { item: output, count },
  inputs: inputs.map(([item, amount]) => ({ item, count: amount })),
  category: ITEMS[output]?.category,
  station,
});

const toolRecipe = (id: string, materialId: string, materialCount: number, stickCount: number): Recipe => {
  const item = ITEMS[id];
  return recipe(id.replaceAll("_", "-"), item.name, id, 1, [[materialId, materialCount], ["stick", stickCount]]);
};

const armorRecipe = (id: string, materialId: string, materialCount: number): Recipe =>
  recipe(id.replaceAll("_", "-"), ITEMS[id].name, id, 1, [[materialId, materialCount]]);

const toolTiers: Array<{ material: string; ids: [string, string, string, string, string] }> = [
  { material: "ember_plank", ids: ["trail_pick", "trail_axe", "trail_shovel", "trail_blade", "trail_hoe"] },
  { material: "slate", ids: ["slate_pick", "slate_axe", "slate_shovel", "slate_blade", "slate_hoe"] },
  { material: "copper_ingot", ids: ["copper_pick", "copper_axe", "copper_shovel", "copper_blade", "copper_hoe"] },
  { material: "forged_ingot", ids: ["resonance_pick", "ember_axe", "forged_shovel", "forged_blade", "forged_hoe"] },
  { material: "prism_shard", ids: ["prism_pick", "prism_axe", "prism_shovel", "ember_blade", "prism_hoe"] },
];

const generatedToolRecipes = toolTiers.flatMap(({ material: materialId, ids }) => [
  toolRecipe(ids[0], materialId, 3, 2),
  toolRecipe(ids[1], materialId, 3, 2),
  toolRecipe(ids[2], materialId, 1, 2),
  toolRecipe(ids[3], materialId, 2, 1),
  toolRecipe(ids[4], materialId, 2, 2),
]);

const generatedArmorRecipes = [
  ...(["hide_hood", "hide_tunic", "hide_leggings", "hide_boots"] as const).map((id, index) => armorRecipe(id, "leather", [5, 8, 7, 4][index])),
  ...(["forged_helm", "forged_chest", "forged_leggings", "forged_boots"] as const).map((id, index) => armorRecipe(id, "forged_ingot", [5, 8, 7, 4][index])),
  ...(["prism_helm", "prism_chest", "prism_leggings", "prism_boots"] as const).map((id, index) => armorRecipe(id, "prism_shard", [5, 8, 7, 4][index])),
];

export const RECIPES: Recipe[] = [
  recipe("planks", "Glutdielen", "ember_plank", 4, [["emberwood", 1]], "field"),
  recipe("planks-ancient", "Glutdielen aus Urholz", "ember_plank", 4, [["ancient_wood", 1]], "field"),
  recipe("planks-frost", "Glutdielen aus Reifholz", "ember_plank", 4, [["frostwood", 1]], "field"),
  recipe("sticks", "Stäbe", "stick", 4, [["ember_plank", 2]], "field"),
  recipe("field-bench", "Feldwerkbank", "field_bench", 1, [["ember_plank", 4]], "field"),
  recipe("crafted-stone", "Runenquader", "crafted_stone", 4, [["slate", 4]]),
  recipe("cobble", "Bruchstein", "cobble", 4, [["slate", 4]]),
  recipe("pale-brick", "Hellsteinziegel", "pale_brick", 4, [["pale_stone", 4]]),
  recipe("dark-brick", "Dunkelziegel", "dark_brick", 4, [["basalt", 4]]),
  recipe("amber-sandstone", "Bernsteinsandstein", "amber_sandstone", 4, [["ember_sand", 4]]),
  recipe("mud-brick", "Moorziegel", "mud_brick", 4, [["clay_lump", 4], ["plant_fiber", 2]]),
  recipe("reed-thatch", "Schilfdach", "reed_thatch", 4, [["plant_fiber", 6]]),
  recipe("road-stone", "Pfadstein", "road_stone", 4, [["cobble", 3], ["ember_sand", 1]]),
  recipe("glowglass", "Glaslicht", "glowglass", 2, [["ember_sand", 2], ["lumen_crystal", 1]]),
  recipe("obsidian-glass", "Nachtglas", "obsidian_glass", 2, [["basalt", 3], ["crystal_dust", 2]]),
  recipe("crystal-brick", "Kristallziegel", "crystal_brick", 4, [["pale_brick", 2], ["crystal_dust", 2]]),
  recipe("forged-metal", "Aestralstahlblock", "forged_metal", 1, [["forged_ingot", 9]]),
  recipe("lantern-stone", "Laternenstein", "lantern_stone", 2, [["gold_ingot", 1], ["crystal_dust", 2], ["pale_stone", 2]]),
  recipe("campfire", "Lagerfeuer", "campfire", 1, [["slate", 3], ["stick", 2], ["coal_shard", 1]]),
  recipe("forge-block", "Feldesse", "forge_block", 1, [["cobble", 6], ["raw_iron", 2], ["ember_core", 1]]),
  recipe("bookstone", "Archivstein", "bookstone", 2, [["ember_plank", 4], ["plant_fiber", 3]]),
  recipe("mosaic", "Sternenmosaik", "mosaic", 4, [["pale_brick", 3], ["gold_ingot", 1], ["sky_crystal", 1]]),
  recipe("copper-ingot", "Kupferbarren", "copper_ingot", 1, [["raw_copper", 1], ["coal_shard", 1]], "forge"),
  recipe("forged-ingot", "Aestralstahlbarren", "forged_ingot", 1, [["raw_iron", 1], ["coal_shard", 1]], "forge"),
  recipe("gold-ingot", "Goldbarren", "gold_ingot", 1, [["raw_gold", 1], ["coal_shard", 1]], "forge"),
  recipe("crystal-dust", "Kristallstaub", "crystal_dust", 3, [["lumen_crystal", 1]]),
  ...generatedToolRecipes,
  recipe("branchbow", "Astbogen", "branchbow", 1, [["stick", 3], ["string", 3]]),
  recipe("prism-bow", "Prismabogen", "prism_bow", 1, [["prism_shard", 3], ["string", 3], ["sky_crystal", 1]]),
  ...generatedArmorRecipes,
  recipe("sunwheat-seed", "Sonnenweizensaat", "sunwheat_seed", 2, [["sunwheat", 1]], "field"),
  recipe("glowroot-seed", "Glutwurzelsaat", "glowroot_seed", 2, [["glowroot", 1]], "field"),
  recipe("field-bread", "Feldbrot", "field_bread", 2, [["sunwheat", 3], ["honey_resin", 1]], "hearth"),
  recipe("roast-root", "Geröstete Glutwurzel", "roast_root", 2, [["glowroot", 2], ["coal_shard", 1]], "hearth"),
  recipe("ember-stew", "Embereintopf", "ember_stew", 1, [["cooked_meat", 1], ["sunberry", 2], ["honey_resin", 1]], "hearth"),
  recipe("river-fillet", "Flussfilet", "river_fillet", 1, [["shell", 1], ["coal_shard", 1]], "hearth"),
  recipe("mushroom-skewer", "Pilzspiess", "mushroom_skewer", 2, [["plant_fiber", 2], ["stick", 1], ["sunberry", 1]], "hearth"),
  recipe("cooked-meat", "Gebratenes Wildfleisch", "cooked_meat", 1, [["raw_meat", 1], ["coal_shard", 1]], "hearth"),
  recipe("crystal-apple", "Kristallapfel", "crystal_apple", 1, [["honeyfruit", 1], ["gold_ingot", 2], ["crystal_dust", 2]], "hearth"),
];

export interface TradeOffer {
  id: string;
  name: string;
  input: { item: string; count: number };
  output: { item: string; count: number };
  experience: number;
}

export const TRADES: TradeOffer[] = [
  { id: "sell-wheat", name: "Ernte abgeben", input: { item: "sunwheat", count: 8 }, output: { item: "sun_coin", count: 2 }, experience: 6 },
  { id: "sell-root", name: "Glutwurzeln abgeben", input: { item: "glowroot", count: 5 }, output: { item: "sun_coin", count: 2 }, experience: 6 },
  { id: "sell-meat", name: "Wildfleisch abgeben", input: { item: "raw_meat", count: 4 }, output: { item: "sun_coin", count: 2 }, experience: 7 },
  { id: "buy-wheat-seed", name: "Sonnenweizensaat kaufen", input: { item: "sun_coin", count: 1 }, output: { item: "sunwheat_seed", count: 4 }, experience: 3 },
  { id: "buy-root-seed", name: "Glutwurzelsaat kaufen", input: { item: "sun_coin", count: 1 }, output: { item: "glowroot_seed", count: 3 }, experience: 3 },
  { id: "buy-bread", name: "Feldbrot kaufen", input: { item: "sun_coin", count: 2 }, output: { item: "field_bread", count: 3 }, experience: 4 },
  { id: "buy-prism", name: "Prismasplitter kaufen", input: { item: "sun_coin", count: 8 }, output: { item: "prism_shard", count: 1 }, experience: 12 },
];

export interface BiomeDefinition {
  name: string;
  sky: string;
  fog: string;
  surface: BlockId;
  subsurface: BlockId;
  musicRoot: number;
}

export const BIOMES: Record<BiomeId, BiomeDefinition> = {
  sunmeadow: {
    name: "Sonnenhain",
    sky: "#78caff",
    fog: "#c4e8f3",
    surface: BlockId.SunSod,
    subsurface: BlockId.RichSoil,
    musicRoot: 220,
  },
  amberreach: {
    name: "Bernsteinweite",
    sky: "#efb27f",
    fog: "#e4bd91",
    surface: BlockId.EmberSand,
    subsurface: BlockId.EmberSand,
    musicRoot: 174,
  },
  frostveil: {
    name: "Reifschleier",
    sky: "#b9def1",
    fog: "#dbeaec",
    surface: BlockId.Snow,
    subsurface: BlockId.FrostLoam,
    musicRoot: 246,
  },
  emberfen: {
    name: "Glutmoor",
    sky: "#8ec1b9",
    fog: "#9bbeb2",
    surface: BlockId.BogMoss,
    subsurface: BlockId.Clay,
    musicRoot: 196,
  },
  verdantwilds: {
    name: "Smaragdwildnis",
    sky: "#72c9d3",
    fog: "#8db9a1",
    surface: BlockId.VerdantSod,
    subsurface: BlockId.RichSoil,
    musicRoot: 208,
  },
  crystalhighlands: {
    name: "Kristallhochland",
    sky: "#8db8f0",
    fog: "#b8ccea",
    surface: BlockId.FrostLoam,
    subsurface: BlockId.Slate,
    musicRoot: 262,
  },
  ashlands: {
    name: "Aschenmark",
    sky: "#c89e92",
    fog: "#b49b91",
    surface: BlockId.AshSoil,
    subsurface: BlockId.Basalt,
    musicRoot: 147,
  },
  azurecoast: {
    name: "Azurküste",
    sky: "#6fc7ee",
    fog: "#a9d9e4",
    surface: BlockId.AzureSand,
    subsurface: BlockId.Clay,
    musicRoot: 233,
  },
};

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  event: string;
  target: number;
  reward?: { item: string; count: number };
}

export const QUESTS: QuestDefinition[] = [
  { id: "first-wood", title: "Holz für den Anfang", description: "Sammle 5 beliebige Stämme.", event: "collect:wood", target: 5, reward: { item: "sunberry", count: 2 } },
  { id: "shape-planks", title: "Die ersten Dielen", description: "Fertige 8 Glutdielen im Feld.", event: "craft:ember_plank", target: 8, reward: { item: "stick", count: 8 } },
  { id: "bench", title: "Ein Platz zum Arbeiten", description: "Fertige eine Feldwerkbank.", event: "craft:field_bench", target: 1 },
  { id: "place-bench", title: "Werkstatt aufbauen", description: "Platziere deine Feldwerkbank.", event: "place:field_bench", target: 1, reward: { item: "ember_plank", count: 3 } },
  { id: "first-pick", title: "Das erste Werkzeug", description: "Nutze die Werkbank für eine Pfadhacke.", event: "craft:trail_pick", target: 1 },
  { id: "delve", title: "Unter der Kruste", description: "Baue 12 Dämmerschiefer ab.", event: "collect:slate", target: 12, reward: { item: "coal_shard", count: 4 } },
  { id: "stone-tool", title: "Der Stein antwortet", description: "Fertige an der Werkbank eine Schieferhacke.", event: "craft:slate_pick", target: 1, reward: { item: "sunberry", count: 2 } },
  { id: "food", title: "Vorrat für die Nacht", description: "Sammle 2 Portionen Nahrung.", event: "collect:food", target: 2 },
  { id: "builder", title: "Ein sicherer Unterstand", description: "Platziere 18 Blöcke für deinen Schutz.", event: "place:block", target: 18, reward: { item: "glowglass", count: 2 } },
  { id: "hearth", title: "Wärme für die Nacht", description: "Fertige ein Lagerfeuer.", event: "craft:campfire", target: 1 },
  { id: "place-hearth", title: "Licht im Dunkeln", description: "Platziere das Lagerfeuer im Unterstand.", event: "place:campfire", target: 1 },
  { id: "first-dawn", title: "Der erste Morgen", description: "Überstehe die Nacht oder ruhe am Lagerfeuer.", event: "survive:first-night", target: 1, reward: { item: "cooked_meat", count: 3 } },
  { id: "landmark", title: "Spuren der Alten", description: "Entdecke ein Bauwerk.", event: "discover:structure", target: 1, reward: { item: "lumen_crystal", count: 3 } },
  { id: "night", title: "Gegen die Dämmerung", description: "Besiege 3 Gloamlinge.", event: "defeat:gloamling", target: 3, reward: { item: "ember_core", count: 2 } },
  { id: "metal", title: "Funken und Stahl", description: "Fertige 6 Aestralstahlbarren.", event: "craft:forged_ingot", target: 6, reward: { item: "gold_ingot", count: 2 } },
  { id: "armor", title: "Gut gerüstet", description: "Fertige einen Stahlharnisch.", event: "craft:forged_chest", target: 1, reward: { item: "cooked_meat", count: 4 } },
  { id: "sky", title: "Über den Wolken", description: "Sammle 4 Himmelskristalle.", event: "collect:sky_crystal", target: 4, reward: { item: "prism_shard", count: 4 } },
  { id: "prism", title: "Prismameister", description: "Fertige eine Prismahacke.", event: "craft:prism_pick", target: 1, reward: { item: "crystal_apple", count: 2 } },
];

export const CREATIVE_HOTBAR = [
  "sun_sod",
  "slate",
  "emberwood",
  "pale_brick",
  "glowglass",
  "lantern_stone",
  "prism_pick",
  "ember_blade",
  "crystal_apple",
];

export const BLOCK_KEY_TO_ID = Object.values(BLOCKS).reduce<Record<string, BlockId>>((map, definition) => {
  map[definition.key] = definition.id;
  return map;
}, {});
