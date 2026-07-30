import { BIOMES, BlockId } from "./content";
import { fbm2D, floorDiv, hash2, hash3, ridged2D, valueNoise3D } from "./noise";
import type { BiomeId } from "./types";

export const CHUNK_SIZE = 16;
export const WORLD_MIN_Y = -4;
export const WORLD_MAX_Y = 58;
export const SEA_LEVEL = 10;

export type LandmarkKind =
  | "sun_cottage"
  | "sun_village"
  | "amber_temple"
  | "dune_outpost"
  | "frost_watch"
  | "ice_dome"
  | "mire_hut"
  | "verdant_temple"
  | "jungle_ruin"
  | "crystal_observatory"
  | "ash_fort"
  | "azure_lighthouse";

export interface Landmark {
  kind: LandmarkKind;
  name: string;
  x: number;
  z: number;
  baseY: number;
  radius: number;
}

interface LandmarkCell {
  kind: LandmarkKind;
  name: string;
  x: number;
  z: number;
  radius: number;
}

const LANDMARK_NAMES: Record<LandmarkKind, string> = {
  sun_cottage: "Sonnenhof",
  sun_village: "Sonnenweilersiedlung",
  amber_temple: "Bernsteintempel",
  dune_outpost: "Dünenwacht",
  frost_watch: "Reifwacht",
  ice_dome: "Eiskuppel",
  mire_hut: "Schilfhütte",
  verdant_temple: "Rankentempel",
  jungle_ruin: "Überwucherte Ruine",
  crystal_observatory: "Sternwarte der Alten",
  ash_fort: "Aschenbastion",
  azure_lighthouse: "Azurleuchtturm",
};

export const LANDMARK_KINDS = Object.keys(LANDMARK_NAMES) as LandmarkKind[];

export class WorldGenerator {
  readonly seed: number;
  private readonly heightCache = new Map<string, number>();
  private readonly rawHeightCache = new Map<string, number>();
  private readonly biomeCache = new Map<string, BiomeId>();
  private readonly landmarkCache = new Map<string, LandmarkCell>();

  constructor(seed: number) {
    this.seed = seed >>> 0;
  }

  biomeAt(x: number, z: number): BiomeId {
    const cx = floorDiv(Math.floor(x), 8);
    const cz = floorDiv(Math.floor(z), 8);
    const key = `${cx},${cz}`;
    const cached = this.biomeCache.get(key);
    if (cached) return cached;

    const heat = fbm2D((cx + 1700) / 30, (cz - 900) / 30, this.seed ^ 0xa531, 4);
    const moisture = fbm2D((cx - 1200) / 28, (cz + 3100) / 28, this.seed ^ 0x74bf, 4);
    const altitude = ridged2D((cx + 300) / 24, (cz - 700) / 24, this.seed ^ 0x8d21);
    const coast = fbm2D((cx - 5200) / 20, (cz + 1400) / 20, this.seed ^ 0x61f4, 3);

    let biome: BiomeId;
    if (altitude > 0.78) biome = "crystalhighlands";
    else if (heat < 0.29) biome = "frostveil";
    else if (heat > 0.72 && moisture > 0.53) biome = "verdantwilds";
    else if (heat > 0.7) biome = "amberreach";
    else if (moisture > 0.72) biome = "emberfen";
    else if (moisture < 0.29) biome = "ashlands";
    else if (coast > 0.68) biome = "azurecoast";
    else biome = "sunmeadow";
    this.biomeCache.set(key, biome);
    return biome;
  }

  heightAt(x: number, z: number): number {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const key = `${ix},${iz}`;
    const cached = this.heightCache.get(key);
    if (cached !== undefined) return cached;

    let result = this.rawHeightAt(ix, iz);
    const landmark = this.landmarkCellAt(ix, iz);
    const dx = Math.abs(ix - landmark.x);
    const dz = Math.abs(iz - landmark.z);
    if (dx <= landmark.radius + 2 && dz <= landmark.radius + 2) {
      const base = this.rawHeightAt(landmark.x, landmark.z);
      const edge = Math.max(dx, dz) - landmark.radius;
      result = edge <= 0 ? base : Math.round(base * (3 - edge) / 3 + result * edge / 3);
    }
    result = Math.max(2, Math.min(44, result));
    this.heightCache.set(key, result);
    return result;
  }

  surfaceAt(x: number, z: number): BlockId {
    return BIOMES[this.biomeAt(x, z)].surface;
  }

  findStarterSite(maxRadius = 256): { x: number; z: number } {
    let best = { x: 0, z: 0, score: Number.NEGATIVE_INFINITY };
    for (let x = -maxRadius; x <= maxRadius; x += 8) {
      for (let z = -maxRadius; z <= maxRadius; z += 8) {
        if (this.biomeAt(x, z) !== "sunmeadow" || this.landmarkAt(x, z)) continue;
        const height = this.heightAt(x, z);
        if (height <= SEA_LEVEL + 1) continue;
        const slope = Math.max(
          Math.abs(this.heightAt(x + 3, z) - height),
          Math.abs(this.heightAt(x - 3, z) - height),
          Math.abs(this.heightAt(x, z + 3) - height),
          Math.abs(this.heightAt(x, z - 3) - height),
        );
        if (slope > 4 || !this.hasTreeNear(x, z, 12)) continue;
        let waterBonus = 0;
        for (let distance = 6; distance <= 24 && waterBonus === 0; distance += 6) {
          const waterNearby = [
            [x + distance, z],
            [x - distance, z],
            [x, z + distance],
            [x, z - distance],
          ].some(([sampleX, sampleZ]) => this.heightAt(sampleX, sampleZ) < SEA_LEVEL);
          if (waterNearby) waterBonus = 22 - distance * 0.45;
        }
        const score = 180 - Math.hypot(x, z) * 0.12 - slope * 8 + waterBonus;
        if (score > best.score) best = { x, z, score };
      }
    }
    return { x: best.x, z: best.z };
  }

  hasTreeNear(x: number, z: number, radius = 12): boolean {
    for (let dx = -radius; dx <= radius; dx += 2) {
      for (let dz = -radius; dz <= radius; dz += 2) {
        if (this.hasTree(Math.floor(x + dx), Math.floor(z + dz))) return true;
      }
    }
    return false;
  }

  landmarkAt(x: number, z: number): Landmark | null {
    const cell = this.landmarkCellAt(x, z);
    if (Math.abs(x - cell.x) > cell.radius || Math.abs(z - cell.z) > cell.radius) return null;
    return {
      ...cell,
      baseY: this.rawHeightAt(cell.x, cell.z),
    };
  }

  getNaturalBlock(x: number, y: number, z: number): BlockId {
    if (y < WORLD_MIN_Y) return BlockId.Bedstone;
    if (y > WORLD_MAX_Y) return BlockId.Air;

    const terrainHeight = this.heightAt(x, z);
    if (y >= terrainHeight - 1 && y <= terrainHeight + 16) {
      const feature = this.featureAt(x, y, z, terrainHeight);
      if (feature !== BlockId.Air) return feature;
    }

    if (y > terrainHeight) {
      if (y > SEA_LEVEL) return BlockId.Air;
      if (y === SEA_LEVEL && this.biomeAt(x, z) === "frostveil") return BlockId.Ice;
      return BlockId.Water;
    }
    if (y === WORLD_MIN_Y) return BlockId.Bedstone;

    if (y < terrainHeight - 3 && y > WORLD_MIN_Y + 1) {
      const caveA = valueNoise3D(x / 20, y / 14, z / 20, this.seed ^ 0xcafe);
      const caveB = valueNoise3D(x / 9, y / 8, z / 9, this.seed ^ 0x74d1);
      if (caveA > 0.68 && caveB > 0.51) return BlockId.Air;
    }

    const biomeId = this.biomeAt(x, z);
    const biome = BIOMES[biomeId];
    if (y === terrainHeight) return biome.surface;
    if (y >= terrainHeight - 3) return biome.subsurface;

    const oreRoll = hash3(x, y, z, this.seed ^ 0x2a91);
    if (y < 5 && oreRoll > 0.984) return BlockId.EmberOre;
    if (y < 16 && oreRoll > 0.974) return BlockId.GoldOre;
    if (y < 22 && oreRoll > 0.956) return BlockId.IronOre;
    if (y < 30 && oreRoll > 0.946) return BlockId.CopperOre;
    if (y < 34 && oreRoll > 0.925) return BlockId.Coalstone;
    if (y < 14 && oreRoll > 0.967) return BlockId.PrismOre;
    if (biomeId === "crystalhighlands" && y > 19 && oreRoll > 0.955) return BlockId.SkyOre;
    if (biomeId === "ashlands" && y > terrainHeight - 8) return BlockId.Basalt;
    return BlockId.Slate;
  }

  private rawHeightAt(x: number, z: number): number {
    const key = `${x},${z}`;
    const cached = this.rawHeightCache.get(key);
    if (cached !== undefined) return cached;
    const broad = fbm2D(x / 104, z / 104, this.seed ^ 0x34a1, 5);
    const detail = fbm2D(x / 34, z / 34, this.seed ^ 0x991c, 4);
    const ridge = ridged2D(x / 152, z / 152, this.seed ^ 0xe21d);
    const biome = this.biomeAt(x, z);
    let height = 6 + broad * 10 + detail * 4 + Math.max(0, ridge - 0.6) * 22;
    if (biome === "amberreach") height -= 1.4;
    if (biome === "frostveil") height += 2.2;
    if (biome === "emberfen") height -= 2.5;
    if (biome === "verdantwilds") height += 1.1;
    if (biome === "crystalhighlands") height += 8.5;
    if (biome === "ashlands") height += 0.5;
    if (biome === "azurecoast") height -= 3.2;
    const result = Math.max(2, Math.min(44, Math.floor(height)));
    this.rawHeightCache.set(key, result);
    return result;
  }

  private featureAt(x: number, y: number, z: number, localHeight: number): BlockId {
    const landmark = this.landmarkAt(x, z);
    if (landmark) return this.landmarkBlock(landmark, x - landmark.x, y - landmark.baseY, z - landmark.z);

    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const tx = x + dx;
        const tz = z + dz;
        if (!this.hasTree(tx, tz)) continue;
        const base = this.heightAt(tx, tz);
        const treeBiome = this.biomeAt(tx, tz);
        const trunkHeight = treeBiome === "verdantwilds" ? 7 : treeBiome === "frostveil" ? 6 : 4 + Math.floor(hash2(tx, tz, this.seed ^ 0x4f31) * 2);
        const relativeY = y - base;
        const trunk = treeBiome === "verdantwilds"
          ? BlockId.AncientWood
          : treeBiome === "frostveil"
            ? BlockId.Frostwood
            : BlockId.Emberwood;
        const leaf = treeBiome === "verdantwilds"
          ? BlockId.VerdantLeaf
          : treeBiome === "frostveil"
            ? BlockId.Frostleaf
            : BlockId.Amberleaf;
        if (x === tx && z === tz && relativeY >= 1 && relativeY <= trunkHeight) return trunk;
        const leafY = relativeY - trunkHeight;
        const distance = Math.abs(x - tx) + Math.abs(z - tz);
        const canopyRadius = treeBiome === "verdantwilds" ? 4 : 3;
        if (leafY >= -1 && leafY <= 2 && distance <= canopyRadius - Math.max(0, leafY)) return leaf;
      }
    }

    const boulder = this.boulderAt(x, y, z);
    if (boulder !== BlockId.Air) return boulder;

    const biome = this.biomeAt(x, z);
    const surfaceRoll = hash2(x, z, this.seed ^ 0xb311);
    if (biome === "amberreach" && y === localHeight + 1 && surfaceRoll > 0.974) return BlockId.Cactus;
    if (biome === "sunmeadow" && y === localHeight + 1 && surfaceRoll > 0.982) return BlockId.LumenCrystal;
    if (biome === "crystalhighlands" && y === localHeight + 1 && surfaceRoll > 0.955) return BlockId.LumenCrystal;
    if (biome === "azurecoast" && y === localHeight && localHeight <= SEA_LEVEL + 1 && surfaceRoll > 0.82) return BlockId.Clay;
    return BlockId.Air;
  }

  private boulderAt(x: number, y: number, z: number): BlockId {
    const cellSize = 13;
    const cellX = floorDiv(x, cellSize);
    const cellZ = floorDiv(z, cellSize);
    for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
      for (let offsetZ = -1; offsetZ <= 1; offsetZ += 1) {
        const cx = cellX + offsetX;
        const cz = cellZ + offsetZ;
        if (hash2(cx, cz, this.seed ^ 0x9173) < 0.76) continue;
        const centerX = cx * cellSize + 3 + Math.floor(hash2(cx, cz, this.seed ^ 0x7139) * 7);
        const centerZ = cz * cellSize + 3 + Math.floor(hash2(cx, cz, this.seed ^ 0x4ac3) * 7);
        const biome = this.biomeAt(centerX, centerZ);
        if (!["sunmeadow", "frostveil", "crystalhighlands", "ashlands"].includes(biome)) continue;
        const baseY = this.heightAt(centerX, centerZ);
        const dx = x - centerX;
        const dz = z - centerZ;
        const relativeY = y - baseY;
        const radius = hash2(cx, cz, this.seed ^ 0xb128) > 0.6 ? 2 : 1;
        const inside = relativeY === 1
          ? dx * dx + dz * dz <= radius * radius
          : relativeY === 2 && radius === 2 && Math.abs(dx) + Math.abs(dz) <= 1;
        if (!inside) continue;
        return biome === "ashlands"
          ? BlockId.Basalt
          : biome === "crystalhighlands"
            ? BlockId.PaleStone
            : BlockId.Cobble;
      }
    }
    return BlockId.Air;
  }

  private hasTree(x: number, z: number): boolean {
    const biome = this.biomeAt(x, z);
    if (biome === "amberreach" || biome === "ashlands" || biome === "azurecoast" || biome === "crystalhighlands") return false;
    if (this.heightAt(x, z) <= SEA_LEVEL + 1) return false;
    const cell = this.landmarkCellAt(x, z);
    if (Math.abs(x - cell.x) <= cell.radius + 3 && Math.abs(z - cell.z) <= cell.radius + 3) return false;
    const threshold =
      biome === "verdantwilds" ? 0.91
        : biome === "sunmeadow" ? 0.94
          : biome === "emberfen" ? 0.966
            : 0.973;
    return hash2(x, z, this.seed ^ 0xf013) > threshold;
  }

  private landmarkCellAt(x: number, z: number): LandmarkCell {
    const cellSize = 56;
    const cellX = floorDiv(Math.floor(x), cellSize);
    const cellZ = floorDiv(Math.floor(z), cellSize);
    const key = `${cellX},${cellZ}`;
    const cached = this.landmarkCache.get(key);
    if (cached) return cached;

    const centerX = cellX * cellSize + 14 + Math.floor(hash2(cellX, cellZ, this.seed ^ 0x193a) * 28);
    const centerZ = cellZ * cellSize + 14 + Math.floor(hash2(cellX, cellZ, this.seed ^ 0x4b27) * 28);
    const biome = this.biomeAt(centerX, centerZ);
    const kindOptions: Record<BiomeId, LandmarkKind[]> = {
      sunmeadow: ["sun_cottage", "sun_village"],
      amberreach: ["amber_temple", "dune_outpost"],
      frostveil: ["frost_watch", "ice_dome"],
      emberfen: ["mire_hut"],
      verdantwilds: ["verdant_temple", "jungle_ruin"],
      crystalhighlands: ["crystal_observatory"],
      ashlands: ["ash_fort"],
      azurecoast: ["azure_lighthouse"],
    };
    const options = kindOptions[biome];
    const kind = options[Math.floor(hash2(cellX, cellZ, this.seed ^ 0x6d3b) * options.length)];
    const radius = kind === "sun_village"
      ? 9
      : kind === "amber_temple" || kind === "verdant_temple" || kind === "jungle_ruin" || kind === "ash_fort"
        ? 7
        : kind === "azure_lighthouse"
          ? 5
          : 6;
    const cell = { kind, name: LANDMARK_NAMES[kind], x: centerX, z: centerZ, radius };
    this.landmarkCache.set(key, cell);
    return cell;
  }

  private landmarkBlock(landmark: Landmark, dx: number, ry: number, dz: number): BlockId {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    switch (landmark.kind) {
      case "sun_cottage": {
        if (ry === 1 && ax <= 4 && az <= 3) return ax === 4 || az === 3 ? BlockId.RoadStone : BlockId.EmberPlank;
        const door = dz === -3 && dx === 0 && ry >= 2 && ry <= 3;
        const window = ry === 3 && ((ax === 4 && az <= 1) || (az === 3 && ax === 2));
        if (door) return BlockId.Air;
        if (window) return BlockId.Glowglass;
        if (ry >= 2 && ry <= 4 && (ax === 4 || az === 3)) return BlockId.Emberwood;
        if (ry === 5 && ax <= 5 && az <= 4) return BlockId.ReedThatch;
        if (ry === 6 && ax <= 3 && az <= 4) return BlockId.ReedThatch;
        if (ry === 2 && ax === 0 && az === 0) return BlockId.LanternStone;
        return BlockId.Air;
      }
      case "sun_village": {
        const field = dx >= 2 && dx <= 8 && dz >= -2 && dz <= 2;
        if (ry === 1 && field) return BlockId.Farmland;
        if (ry === 2 && field && (dx + dz) % 2 === 0) {
          return (dx + dz) % 4 === 0 ? BlockId.SunwheatMature : BlockId.GlowrootMature;
        }
        if (ry === 1 && (ax <= 1 || az <= 1) && ax <= 8 && az <= 8) return BlockId.RoadStone;
        const houses = [[-5, -5], [5, -5], [-5, 5]] as const;
        for (const [houseX, houseZ] of houses) {
          const hx = Math.abs(dx - houseX);
          const hz = Math.abs(dz - houseZ);
          if (ry === 1 && hx <= 2 && hz <= 2) return BlockId.EmberPlank;
          const door = dz - houseZ === 2 && dx === houseX && ry >= 2 && ry <= 3;
          if (door) return BlockId.Air;
          if (ry >= 2 && ry <= 4 && (hx === 2 || hz === 2) && hx <= 2 && hz <= 2) {
            const window = ry === 3 && ((hx === 2 && hz === 0) || (hz === 2 && hx === 1));
            return window ? BlockId.Glowglass : BlockId.Emberwood;
          }
          if (ry === 5 && hx <= 3 && hz <= 3) return BlockId.ReedThatch;
          if (ry === 6 && hx <= 1 && hz <= 3) return BlockId.ReedThatch;
        }
        if (ry === 2 && dx === 0 && dz === 0) return BlockId.FieldBench;
        if (ry === 2 && ((dx === 0 && az === 4) || (dz === 0 && ax === 4))) return BlockId.LanternStone;
        return BlockId.Air;
      }
      case "amber_temple": {
        if (ry === 1 && ax <= 6 && az <= 6) return BlockId.AmberSandstone;
        if (ry === 2 && ax <= 5 && az <= 5 && (ax >= 4 || az >= 4)) return BlockId.AmberSandstone;
        if (ry === 3 && ax <= 4 && az <= 4 && (ax >= 3 || az >= 3)) return BlockId.AmberSandstone;
        const gate = dz === -3 && dx === 0 && ry >= 4 && ry <= 5;
        if (gate) return BlockId.Air;
        if (ry >= 4 && ry <= 7 && (ax === 3 || az === 3) && ax <= 3 && az <= 3) return BlockId.PaleBrick;
        if (ry === 8 && ax <= 3 && az <= 3) return (ax === 0 && az === 0) ? BlockId.LanternStone : BlockId.PaleBrick;
        if ((ax === 6 && az === 6) && ry >= 2 && ry <= 7) return ry === 7 ? BlockId.LanternStone : BlockId.AmberSandstone;
        if (ry === 4 && ax <= 2 && az <= 2) return BlockId.Mosaic;
        return BlockId.Air;
      }
      case "dune_outpost": {
        if (ry === 1 && ax <= 5 && az <= 5) return ax === 5 || az === 5 ? BlockId.RoadStone : BlockId.AmberSandstone;
        const gate = dz === -3 && ax <= 1 && ry >= 2 && ry <= 4;
        if (gate) return BlockId.Air;
        if (ry >= 2 && ry <= 7 && (ax === 3 || az === 3) && ax <= 3 && az <= 3) {
          const slit = ry === 5 && ((ax === 3 && dz === 0) || (az === 3 && dx === 0));
          return slit ? BlockId.ObsidianGlass : BlockId.DarkBrick;
        }
        if (ry === 8 && ax <= 4 && az <= 4) return BlockId.EmberPlank;
        if (ry === 9 && (ax === 4 || az === 4) && ax <= 4 && az <= 4) return BlockId.ReedThatch;
        if (ry === 9 && ax === 0 && az === 0) return BlockId.LanternStone;
        if (ry >= 2 && ry <= 5 && ax === 5 && az === 5) return BlockId.Emberwood;
        return BlockId.Air;
      }
      case "frost_watch": {
        if (ry === 1 && ax <= 4 && az <= 4) return BlockId.CraftedStone;
        const gate = dz === -3 && dx === 0 && ry >= 2 && ry <= 3;
        if (gate) return BlockId.Air;
        if (ry >= 2 && ry <= 8 && (ax === 3 || az === 3) && ax <= 3 && az <= 3) {
          return (ry === 4 || ry === 7) && ((ax === 3 && dz === 0) || (az === 3 && dx === 0)) ? BlockId.Glowglass : BlockId.PaleStone;
        }
        if (ry === 9 && ax <= 4 && az <= 4) return BlockId.Frostwood;
        if (ry === 10 && (ax === 4 || az === 4) && ax <= 4 && az <= 4) return BlockId.Frostleaf;
        if (ry === 10 && ax === 0 && az === 0) return BlockId.LanternStone;
        return BlockId.Air;
      }
      case "ice_dome": {
        const radiusSq = dx * dx + dz * dz;
        if (ry === 1 && radiusSq <= 25) return BlockId.Snow;
        const domeRadius = Math.max(1, 6 - ry);
        const outer = radiusSq <= domeRadius * domeRadius;
        const innerRadius = Math.max(0, domeRadius - 1.4);
        const shell = outer && radiusSq >= innerRadius * innerRadius;
        const door = dz <= -3 && ax <= 1 && ry >= 2 && ry <= 3;
        if (door) return BlockId.Air;
        if (ry >= 2 && ry <= 5 && shell) return (dx + dz + ry) % 5 === 0 ? BlockId.Ice : BlockId.Snow;
        if (ry === 6 && ax === 0 && az === 0) return BlockId.Ice;
        if (ry === 2 && dx === 0 && dz === 0) return BlockId.LanternStone;
        return BlockId.Air;
      }
      case "mire_hut": {
        if (ry >= 1 && ry <= 3 && ax === 4 && az === 3) return BlockId.AncientWood;
        if (ry === 4 && ax <= 4 && az <= 3) return BlockId.EmberPlank;
        const door = dz === -3 && dx === 0 && ry >= 5 && ry <= 6;
        if (door) return BlockId.Air;
        if (ry >= 5 && ry <= 7 && (ax === 4 || az === 3)) {
          return ry === 6 && ((ax === 4 && az === 0) || (az === 3 && ax === 2)) ? BlockId.Glowglass : BlockId.MudBrick;
        }
        if (ry === 8 && ax <= 5 && az <= 4) return BlockId.ReedThatch;
        if (ry === 9 && ax <= 3 && az <= 4) return BlockId.ReedThatch;
        if (ry === 5 && ax === 0 && az === 0) return BlockId.LanternStone;
        return BlockId.Air;
      }
      case "verdant_temple": {
        if (ry === 1 && ax <= 6 && az <= 6) return (dx + dz) % 4 === 0 ? BlockId.MudBrick : BlockId.CraftedStone;
        if (ry === 2 && ax <= 5 && az <= 5 && (ax >= 4 || az >= 4)) return BlockId.MudBrick;
        const gate = dz === -4 && dx === 0 && ry >= 3 && ry <= 5;
        if (gate) return BlockId.Air;
        if (ry >= 3 && ry <= 7 && (ax === 4 || az === 4) && ax <= 4 && az <= 4) return (dx + dz + ry) % 5 === 0 ? BlockId.VerdantLeaf : BlockId.CraftedStone;
        if (ry === 8 && ax <= 5 && az <= 5) return ax === 0 && az === 0 ? BlockId.LumenCrystal : BlockId.CraftedStone;
        if (ry >= 2 && ry <= 9 && ax === 6 && az === 6) return BlockId.AncientWood;
        if (ry === 2 && ax <= 2 && az <= 2) return BlockId.Mosaic;
        return BlockId.Air;
      }
      case "jungle_ruin": {
        if (ry === 1 && ax <= 6 && az <= 6) {
          if ((dx + dz) % 5 === 0) return BlockId.VerdantLeaf;
          return (dx + dz) % 2 === 0 ? BlockId.MudBrick : BlockId.CraftedStone;
        }
        if (ry >= 2 && ry <= 8 && ax >= 4 && az >= 4) {
          if (ry === 8) return BlockId.VerdantLeaf;
          return (ry + dx + dz) % 4 === 0 ? BlockId.VerdantLeaf : BlockId.CraftedStone;
        }
        if (ry >= 2 && ry <= 5 && ((ax === 5 && az <= 2) || (az === 5 && ax <= 2))) {
          return (ry + dx + dz) % 5 === 0 ? BlockId.Air : BlockId.MudBrick;
        }
        if (ry === 2 && ax <= 2 && az <= 2) return BlockId.Mosaic;
        if (ry === 3 && ax === 0 && az === 0) return BlockId.LumenCrystal;
        return BlockId.Air;
      }
      case "crystal_observatory": {
        const radiusSq = dx * dx + dz * dz;
        if (ry === 1 && radiusSq <= 25) return BlockId.CrystalBrick;
        const shell = radiusSq >= 14 && radiusSq <= 23;
        const door = dz <= -3 && ax === 0 && ry >= 2 && ry <= 3;
        if (door) return BlockId.Air;
        if (ry >= 2 && ry <= 7 && shell) return ry === 4 && (dx === 0 || dz === 0) ? BlockId.Glowglass : BlockId.CrystalBrick;
        if (ry === 8 && radiusSq <= 18) return radiusSq < 5 ? BlockId.ObsidianGlass : BlockId.Glowglass;
        if (ry >= 9 && ry <= 11 && ax === 0 && az === 0) return ry === 11 ? BlockId.LumenCrystal : BlockId.ObsidianGlass;
        return BlockId.Air;
      }
      case "ash_fort": {
        if (ry === 1 && ax <= 6 && az <= 6) return BlockId.DarkBrick;
        const gate = dz === -6 && ax <= 1 && ry >= 2 && ry <= 4;
        if (gate) return BlockId.Air;
        if (ry >= 2 && ry <= 6 && (ax === 6 || az === 6)) return (ry === 5 && (dx + dz) % 3 === 0) ? BlockId.ObsidianGlass : BlockId.Basalt;
        if (ry === 7 && (ax === 6 || az === 6) && (dx + dz) % 2 === 0) return BlockId.DarkBrick;
        if (ax >= 4 && az >= 4 && ry >= 2 && ry <= 9) return ry === 9 ? BlockId.LanternStone : BlockId.DarkBrick;
        if (ry === 2 && ax <= 2 && az <= 2) return BlockId.ForgeBlock;
        return BlockId.Air;
      }
      case "azure_lighthouse": {
        if (ry === 1 && ax <= 4 && az <= 4) return BlockId.RoadStone;
        const ring = Math.max(ax, az) === 2;
        const door = dz === -2 && dx === 0 && ry >= 2 && ry <= 3;
        if (door) return BlockId.Air;
        if (ry >= 2 && ry <= 12 && ring) {
          if (ry === 5 || ry === 9) return BlockId.Glowglass;
          return ry % 4 < 2 ? BlockId.PaleBrick : BlockId.CrystalBrick;
        }
        if (ry === 13 && ax <= 3 && az <= 3) return (ax <= 1 && az <= 1) ? BlockId.LanternStone : BlockId.ForgedMetal;
        if (ry === 14 && (ax === 3 || az === 3) && ax <= 3 && az <= 3) return BlockId.Glowglass;
        if (ry === 15 && ax <= 3 && az <= 3) return BlockId.PaleBrick;
        return BlockId.Air;
      }
    }
  }
}
