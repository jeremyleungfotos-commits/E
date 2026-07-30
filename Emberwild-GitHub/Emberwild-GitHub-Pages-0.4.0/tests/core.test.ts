import { describe, expect, it } from "vitest";
import mainSource from "../src/main.ts?raw";
import gameSource from "../src/game.ts?raw";
import indexHtml from "../index.html?raw";
import { BLOCKS, ITEMS, RECIPES, TRADES, BlockId } from "../src/content";
import { CREATURE_DEFINITIONS } from "../src/entities";
import { Inventory } from "../src/inventory";
import { hash2, seedFromString } from "../src/noise";
import { QuestTracker } from "../src/quest";
import { experienceForNextLevel, grantExperience } from "../src/progression";
import { parseSave, SaveStore } from "../src/saveStore";
import { DEFAULT_SETTINGS, type WorldSave } from "../src/types";
import { LANDMARK_KINDS, WorldGenerator, type Landmark } from "../src/worldgen";

class MemoryStorage {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

function exampleSave(): WorldSave {
  return {
    format: "emberworld",
    version: 1,
    meta: {
      id: "test-world",
      name: "Testkern",
      seedText: "amber-test",
      seed: seedFromString("amber-test"),
      mode: "survival",
      difficulty: "normal",
      createdAt: 10,
      updatedAt: 20,
      playSeconds: 0,
      day: 1,
    },
    player: {
      position: { x: 0, y: 12, z: 0 },
      rotation: { yaw: 0, pitch: 0 },
      health: 100,
      hunger: 100,
      stamina: 100,
      experience: 0,
      level: 0,
      spawn: { x: 0, y: 12, z: 0 },
    },
    inventory: new Inventory("survival").serialize(),
    overrides: [["0,11,0", 0]],
    timeOfDay: 0.3,
    quest: { index: 0, progress: {} },
  };
}

describe("deterministische Weltbasis", () => {
  it("wandelt denselben Seed-Text immer gleich um", () => {
    expect(seedFromString("amber-horizon")).toBe(seedFromString("amber-horizon"));
    expect(seedFromString("amber-horizon")).not.toBe(seedFromString("frost-horizon"));
  });

  it("liefert stabile Hash- und Höhendaten", () => {
    expect(hash2(18, -42, 12345)).toBe(hash2(18, -42, 12345));
    const first = new WorldGenerator(12345);
    const second = new WorldGenerator(12345);
    const samples = [
      [0, 0],
      [16, 16],
      [-75, 28],
      [322, -190],
    ] as const;
    expect(samples.map(([x, z]) => first.heightAt(x, z))).toEqual(
      samples.map(([x, z]) => second.heightAt(x, z)),
    );
    expect(samples.map(([x, z]) => first.biomeAt(x, z))).toEqual(
      samples.map(([x, z]) => second.biomeAt(x, z)),
    );
  });

  it("erzeugt Grundstein und eine begehbare Oberfläche", () => {
    const world = new WorldGenerator(98765);
    expect(world.getNaturalBlock(0, -3, 0)).not.toBe(0);
    const height = world.heightAt(0, 0);
    expect(world.getNaturalBlock(0, height, 0)).not.toBe(0);
    expect(world.getNaturalBlock(0, 46, 0)).toBe(0);
  });

  it("erzeugt reproduzierbare, tatsächlich gebaute Landmarken", () => {
    const first = new WorldGenerator(437829);
    const second = new WorldGenerator(437829);
    let landmark = null;
    for (let x = -56; x <= 56 && !landmark; x += 1) {
      for (let z = -56; z <= 56 && !landmark; z += 1) landmark = first.landmarkAt(x, z);
    }
    expect(landmark).not.toBeNull();
    expect(second.landmarkAt(landmark!.x, landmark!.z)).toEqual(landmark);
    let structureBlocks = 0;
    for (let x = landmark!.x - landmark!.radius; x <= landmark!.x + landmark!.radius; x += 1) {
      for (let z = landmark!.z - landmark!.radius; z <= landmark!.z + landmark!.radius; z += 1) {
        for (let y = landmark!.baseY + 1; y <= landmark!.baseY + 15; y += 1) {
          if (first.getNaturalBlock(x, y, z) !== 0) structureBlocks += 1;
        }
      }
    }
    expect(structureBlocks).toBeGreaterThan(30);
  });

  it("liefert für jede der zwölf Strukturarten eine substanzielle Blockvorlage", () => {
    const world = new WorldGenerator(437829);
    const renderer = world as unknown as {
      landmarkBlock(landmark: Landmark, dx: number, ry: number, dz: number): BlockId;
    };
    LANDMARK_KINDS.forEach((kind) => {
      const landmark: Landmark = { kind, name: kind, x: 0, z: 0, baseY: 14, radius: 10 };
      let blocks = 0;
      for (let dx = -10; dx <= 10; dx += 1) {
        for (let dz = -10; dz <= 10; dz += 1) {
          for (let ry = 1; ry <= 16; ry += 1) {
            if (renderer.landmarkBlock(landmark, dx, ry, dz) !== BlockId.Air) blocks += 1;
          }
        }
      }
      expect(blocks, `${kind} ist zu leer`).toBeGreaterThan(24);
    });
  });

  it("verteilt alle acht Biome über eine grosse Weltregion", () => {
    const world = new WorldGenerator(814273);
    const biomes = new Set<string>();
    for (let x = -3200; x <= 3200; x += 96) {
      for (let z = -3200; z <= 3200; z += 96) biomes.add(world.biomeAt(x, z));
    }
    expect(biomes.size).toBe(8);
  });

  it("wählt ein helles, begehbares Startgebiet mit Bäumen", () => {
    [12345, 814273, 437829].forEach((seed) => {
      const world = new WorldGenerator(seed);
      const start = world.findStarterSite();
      expect(world.biomeAt(start.x, start.z)).toBe("sunmeadow");
      expect(world.heightAt(start.x, start.z)).toBeGreaterThan(11);
      expect(world.hasTreeNear(start.x, start.z, 12)).toBe(true);
    });
  });
});

describe("erweiterter Inhaltskatalog", () => {
  it("enthält den zugesagten Umfang an Blöcken, Gegenständen, Rezepten, Kreaturen und Bauwerken", () => {
    expect(Object.keys(BLOCKS).length).toBeGreaterThanOrEqual(56);
    expect(Object.keys(ITEMS).length).toBeGreaterThanOrEqual(129);
    expect(RECIPES.length).toBeGreaterThanOrEqual(74);
    expect(Object.keys(CREATURE_DEFINITIONS).length).toBe(32);
    expect(LANDMARK_KINDS).toHaveLength(12);
  });

  it("verweist in allen Rezepten nur auf registrierte Gegenstände", () => {
    const recipeIds = new Set<string>();
    RECIPES.forEach((recipe) => {
      expect(recipeIds.has(recipe.id), `doppelte Rezept-ID ${recipe.id}`).toBe(false);
      recipeIds.add(recipe.id);
      expect(ITEMS[recipe.output.item], `fehlende Ausgabe ${recipe.output.item}`).toBeDefined();
      recipe.inputs.forEach((input) => {
        expect(ITEMS[input.item], `fehlende Zutat ${input.item}`).toBeDefined();
        expect(input.count).toBeGreaterThan(0);
      });
    });
  });

  it("liefert für jede Kreatur gültige Beute und mindestens ein Habitat", () => {
    Object.values(CREATURE_DEFINITIONS).forEach((definition) => {
      expect(ITEMS[definition.drop.item], `${definition.id} hat ungültige Beute`).toBeDefined();
      expect(definition.habitats.length).toBeGreaterThan(0);
      expect(definition.health).toBeGreaterThan(0);
    });
  });

  it("verwendet auch bei Bonusbeute nur registrierte Gegenstände", () => {
    Object.values(BLOCKS).forEach((definition) => {
      if (definition.drop) expect(ITEMS[definition.drop]).toBeDefined();
      if (definition.bonusDrop) {
        expect(ITEMS[definition.bonusDrop.item]).toBeDefined();
        expect(definition.bonusDrop.chance).toBeGreaterThan(0);
        expect(definition.bonusDrop.chance).toBeLessThanOrEqual(1);
      }
    });
  });

  it("registriert Saat, Wachstumsstufen und unterscheidbare Ackerbauwerkzeuge", () => {
    expect(ITEMS.sunwheat_seed.seedFor).toBe(BlockId.SunwheatYoung);
    expect(ITEMS.glowroot_seed.seedFor).toBe(BlockId.GlowrootYoung);
    expect(BLOCKS[BlockId.SunwheatYoung].solid).toBe(false);
    expect(BLOCKS[BlockId.SunwheatMature].drop).toBe("sunwheat");
    expect(["trail_hoe", "slate_hoe", "copper_hoe", "forged_hoe", "prism_hoe"].every((id) => ITEMS[id]?.tool === "hoe")).toBe(true);
  });

  it("verweist in allen Handelsangeboten nur auf registrierte Gegenstände", () => {
    const ids = new Set<string>();
    TRADES.forEach((offer) => {
      expect(ids.has(offer.id)).toBe(false);
      ids.add(offer.id);
      expect(ITEMS[offer.input.item]).toBeDefined();
      expect(ITEMS[offer.output.item]).toBeDefined();
      expect(offer.input.count).toBeGreaterThan(0);
      expect(offer.output.count).toBeGreaterThan(0);
      expect(offer.experience).toBeGreaterThan(0);
    });
  });
});

describe("Inventar und Fertigung", () => {
  it("verbraucht Zutaten und erzeugt das Ergebnis", () => {
    const inventory = new Inventory("survival");
    inventory.add("emberwood", 2);
    const recipe = RECIPES.find((entry) => entry.id === "planks");
    expect(recipe).toBeDefined();
    expect(inventory.craft(recipe!)).toBe(true);
    expect(inventory.count("emberwood")).toBe(1);
    expect(inventory.count("ember_plank")).toBe(4);
  });

  it("verhindert Fertigung ohne Zutaten", () => {
    const inventory = new Inventory("survival");
    const recipe = RECIPES.find((entry) => entry.id === "ember-blade");
    expect(inventory.craft(recipe!)).toBe(false);
    expect(inventory.count("ember_blade")).toBe(0);
  });

  it("behandelt den freien Modus als unbegrenzt", () => {
    const inventory = new Inventory("creative");
    expect(inventory.remove("crafted_stone", 500)).toBe(true);
    expect(inventory.count("crafted_stone")).toBe(999);
  });

  it("verlangt für Werkzeuge die platzierte Feldwerkbank", () => {
    const inventory = new Inventory("survival");
    inventory.add("ember_plank", 3);
    inventory.add("stick", 2);
    const recipe = RECIPES.find((entry) => entry.id === "trail-pick");
    expect(recipe).toBeDefined();
    expect(inventory.craft(recipe!, "field")).toBe(false);
    expect(inventory.craft(recipe!, "workbench")).toBe(true);
    expect(inventory.count("trail_pick")).toBe(1);
  });

  it("legt Rüstung an, berechnet Schutz und speichert die Ausrüstung", () => {
    const inventory = new Inventory("survival");
    inventory.add("forged_helm", 1);
    inventory.add("forged_chest", 1);
    expect(inventory.equip("forged_helm")).toBe("head");
    expect(inventory.equip("forged_chest")).toBe("chest");
    expect(inventory.armorValue()).toBe(12);
    const restored = new Inventory("survival", inventory.serialize());
    expect(restored.equipment.head).toBe("forged_helm");
    expect(restored.equipment.chest).toBe("forged_chest");
    expect(restored.armorValue()).toBe(12);
  });

  it("tauscht beim Händler nur mit ausreichender Ware", () => {
    const inventory = new Inventory("survival");
    const offer = TRADES.find((entry) => entry.id === "sell-meat")!;
    expect(inventory.trade(offer)).toBe(false);
    inventory.add("raw_meat", 4);
    expect(inventory.trade(offer)).toBe(true);
    expect(inventory.count("raw_meat")).toBe(0);
    expect(inventory.count("sun_coin")).toBe(2);
  });
});

describe("Erfahrungssystem", () => {
  it("steigt über mehrere Stufen auf und behält Rest-XP", () => {
    const state = { experience: 35, level: 0 };
    const result = grantExperience(state, 80);
    expect(result.levelsGained).toBe(2);
    expect(state.level).toBe(2);
    expect(state.experience).toBe(10);
    expect(experienceForNextLevel(state.level)).toBe(90);
  });

  it("liefert ein auswählbares Standard-Shaderprofil", () => {
    expect(["classic", "soft", "vivid", "cinematic"]).toContain(DEFAULT_SETTINGS.shaderPack);
  });
});

describe("Tag-1-Fortschritt", () => {
  it("merkt sich Handlungen, auch wenn ihr Ziel erst später aktiv wird", () => {
    const quests = new QuestTracker();
    quests.record("craft:ember_plank", 8);
    expect(quests.index).toBe(0);
    expect(quests.record("collect:wood", 5).completed).toBe(true);
    expect(quests.index).toBe(1);
    expect(quests.record("collect:food", 1).completed).toBe(true);
    expect(quests.index).toBe(2);
  });
});

describe("versionierte Spielstände", () => {
  it("speichert, listet und lädt eine Welt", () => {
    const storage = new MemoryStorage();
    const saves = new SaveStore(storage);
    const world = exampleSave();
    saves.save(world);
    expect(saves.list()).toHaveLength(1);
    expect(saves.load(world.meta.id)).toEqual(world);
  });

  it("weist beschädigte oder fremde Daten zurück", () => {
    expect(parseSave("{kaputt")).toBeNull();
    expect(parseSave(JSON.stringify({ format: "other", version: 1 }))).toBeNull();
  });

  it("entfernt Welt und Indexeintrag gemeinsam", () => {
    const storage = new MemoryStorage();
    const saves = new SaveStore(storage);
    const world = exampleSave();
    saves.save(world);
    saves.delete(world.meta.id);
    expect(saves.load(world.meta.id)).toBeNull();
    expect(saves.list()).toEqual([]);
  });
});

describe("Benutzeroberfläche", () => {
  it("enthält für alle statisch abgefragten ID-Selektoren ein HTML-Element", () => {
    const ids = [...mainSource.matchAll(/\$(?:<[^>]+>)?\(\s*["']#([A-Za-z0-9_-]+)["']\s*\)/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(30);
    [...new Set(ids)].forEach((id) => expect(indexHtml, `HTML-ID #${id} fehlt`).toContain(`id="${id}"`));
  });

  it("erzwingt bei neuen und alten Welten eine sichere Spawnprüfung", () => {
    expect(mainSource).toContain("y: -999");
    expect(gameSource).toContain("isSafeStandingPosition(this.player.position)");
    expect(gameSource).toContain("this.findSafeSpawn()");
  });

  it("enthält Handel, Saatfilter, XP-Anzeige und vier Shaderprofile", () => {
    ["trade-panel", "xp-bar", "shader-pack", "bestiary-summary"].forEach((id) => {
      expect(indexHtml).toContain(`id="${id}"`);
    });
    ["classic", "soft", "vivid", "cinematic"].forEach((profile) => {
      expect(indexHtml).toContain(`value="${profile}"`);
    });
    expect(indexHtml).toContain('data-category="seed"');
  });
});
