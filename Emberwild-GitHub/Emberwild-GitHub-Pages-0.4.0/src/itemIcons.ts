import { BLOCKS, ITEMS, type ItemDefinition } from "./content";
import type { CreatureDefinition } from "./entities";

const itemCache = new Map<string, string>();
const creatureCache = new Map<string, string>();

function hashText(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function tint(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean.length === 3
    ? clean.split("").map((entry) => entry + entry).join("")
    : clean, 16);
  const channel = (shift: number): number =>
    Math.max(0, Math.min(255, ((value >> shift) & 0xff) + Math.round(amount * 255)));
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

function canvas32(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D ist nicht verfügbar.");
  ctx.imageSmoothingEnabled = false;
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";
  return { canvas, ctx };
}

function polygon(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  color: string,
  stroke = "rgba(5, 8, 12, .75)",
): void {
  ctx.beginPath();
  points.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawBlock(ctx: CanvasRenderingContext2D, item: ItemDefinition): void {
  const definition = BLOCKS[item.blockId!];
  const top = definition.topColor ?? tint(item.color, 0.13);
  polygon(ctx, [[16, 3], [29, 10], [16, 17], [3, 10]], top);
  polygon(ctx, [[3, 10], [16, 17], [16, 30], [3, 23]], tint(item.color, -0.09));
  polygon(ctx, [[29, 10], [16, 17], [16, 30], [29, 23]], tint(item.color, -0.18));

  const seed = hashText(item.id);
  ctx.fillStyle = definition.accent;
  if (["ore", "crystal"].includes(definition.style)) {
    for (let index = 0; index < 5; index += 1) {
      const x = 6 + ((seed >> (index * 3)) & 7);
      const y = 13 + ((seed >> (index * 4)) & 8);
      ctx.fillRect(x, y, 2, 2);
      ctx.fillRect(20 + (index % 2) * 3, 14 + index * 2, 2, 2);
    }
  } else if (["wood", "plank"].includes(definition.style)) {
    ctx.fillRect(5, 15, 10, 1);
    ctx.fillRect(18, 18, 9, 1);
    ctx.fillRect(7, 21, 8, 1);
  } else if (definition.style === "brick") {
    ctx.fillRect(4, 17, 11, 1);
    ctx.fillRect(17, 20, 11, 1);
    ctx.fillRect(9, 17, 1, 5);
    ctx.fillRect(23, 20, 1, 5);
  } else if (definition.style === "leaf") {
    [[7, 15], [11, 20], [20, 16], [24, 21]].forEach(([x, y]) => ctx.fillRect(x, y, 3, 3));
  } else {
    for (let index = 0; index < 4; index += 1) {
      const x = 5 + ((seed >> (index * 4)) & 8);
      const y = 14 + ((seed >> (index * 5)) & 8);
      ctx.fillRect(x, y, 2, 2);
    }
  }
}

function drawTool(ctx: CanvasRenderingContext2D, item: ItemDefinition): void {
  const handle = "#8d5936";
  ctx.strokeStyle = "#302015";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, 27);
  ctx.lineTo(21, 10);
  ctx.stroke();
  ctx.strokeStyle = handle;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = tint(handle, 0.15);
  ctx.fillRect(7, 25, 3, 3);

  const metal = item.color;
  const edge = tint(item.color, 0.2);
  switch (item.tool) {
    case "pick":
      polygon(ctx, [[9, 7], [14, 4], [27, 7], [29, 10], [20, 9], [15, 13]], metal);
      ctx.fillStyle = edge;
      ctx.fillRect(14, 5, 11, 2);
      break;
    case "axe":
      polygon(ctx, [[17, 4], [28, 6], [27, 14], [20, 16], [16, 11]], metal);
      ctx.fillStyle = edge;
      ctx.fillRect(20, 6, 6, 2);
      break;
    case "shovel":
      polygon(ctx, [[18, 3], [26, 7], [24, 15], [19, 17], [15, 12]], metal);
      ctx.fillStyle = edge;
      ctx.fillRect(19, 6, 4, 5);
      break;
    case "blade":
      polygon(ctx, [[22, 2], [26, 5], [15, 20], [11, 16]], metal);
      ctx.fillStyle = edge;
      polygon(ctx, [[8, 17], [18, 20], [16, 23], [7, 20]], tint(item.color, -0.15));
      break;
    case "bow":
      ctx.strokeStyle = "#2a1b14";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(15, 16, 11, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "#e9dfca";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(19, 6);
      ctx.lineTo(23, 16);
      ctx.lineTo(19, 26);
      ctx.stroke();
      break;
    case "hoe":
      polygon(ctx, [[12, 5], [27, 7], [27, 11], [18, 11], [15, 14], [11, 10]], metal);
      ctx.fillStyle = edge;
      ctx.fillRect(17, 7, 9, 2);
      break;
  }
}

function drawArmor(ctx: CanvasRenderingContext2D, item: ItemDefinition): void {
  const main = item.color;
  const light = tint(main, 0.16);
  const dark = tint(main, -0.18);
  if (item.equipSlot === "head") {
    polygon(ctx, [[7, 12], [10, 5], [22, 5], [26, 12], [25, 25], [20, 25], [20, 17], [12, 17], [12, 25], [7, 25]], main);
    ctx.fillStyle = dark;
    ctx.fillRect(12, 12, 8, 4);
  } else if (item.equipSlot === "chest") {
    polygon(ctx, [[8, 6], [13, 4], [16, 8], [19, 4], [24, 6], [28, 15], [24, 18], [23, 28], [9, 28], [8, 18], [4, 15]], main);
    ctx.fillStyle = light;
    ctx.fillRect(14, 9, 4, 13);
  } else if (item.equipSlot === "legs") {
    polygon(ctx, [[8, 4], [24, 4], [23, 15], [21, 28], [15, 28], [15, 17], [11, 28], [5, 28], [8, 15]], main);
    ctx.fillStyle = light;
    ctx.fillRect(10, 6, 12, 3);
  } else {
    polygon(ctx, [[6, 8], [13, 8], [14, 22], [11, 27], [4, 27], [4, 20]], main);
    polygon(ctx, [[19, 8], [26, 8], [28, 20], [28, 27], [21, 27], [18, 22]], main);
  }
  ctx.fillStyle = light;
  ctx.fillRect(9, 7, 3, 2);
  ctx.fillStyle = dark;
  ctx.fillRect(21, 22, 3, 2);
}

function drawSeed(ctx: CanvasRenderingContext2D, item: ItemDefinition): void {
  ctx.strokeStyle = "#3d642e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, 27);
  ctx.lineTo(16, 11);
  ctx.stroke();
  polygon(ctx, [[16, 15], [23, 9], [25, 13], [18, 18]], "#5fa64f");
  polygon(ctx, [[15, 20], [8, 15], [6, 19], [13, 23]], "#72b45b");
  [[12, 8], [18, 6], [22, 20]].forEach(([x, y], index) => {
    ctx.fillStyle = index === 1 ? tint(item.color, 0.16) : item.color;
    ctx.fillRect(x, y, 4, 3);
    ctx.fillStyle = tint(item.color, -0.2);
    ctx.fillRect(x + 1, y + 2, 3, 2);
  });
}

function drawFood(ctx: CanvasRenderingContext2D, item: ItemDefinition): void {
  const id = item.id;
  if (id.includes("bread")) {
    polygon(ctx, [[4, 13], [9, 7], [24, 8], [29, 14], [27, 24], [8, 25]], item.color);
    ctx.strokeStyle = tint(item.color, 0.18);
    ctx.lineWidth = 2;
    [11, 16, 21].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 10);
      ctx.lineTo(x - 2, 15);
      ctx.stroke();
    });
  } else if (id.includes("apple") || id.includes("berry") || id.includes("fruit")) {
    ctx.fillStyle = item.color;
    ctx.fillRect(7, 10, 19, 15);
    ctx.fillRect(10, 7, 13, 21);
    ctx.fillStyle = tint(item.color, 0.2);
    ctx.fillRect(10, 10, 5, 5);
    ctx.fillStyle = "#795132";
    ctx.fillRect(16, 3, 3, 7);
    ctx.fillStyle = "#68a84e";
    ctx.fillRect(19, 5, 6, 3);
  } else if (id.includes("meat") || id.includes("fillet")) {
    polygon(ctx, [[5, 15], [10, 8], [21, 7], [27, 13], [24, 23], [13, 26], [7, 22]], item.color);
    ctx.fillStyle = tint(item.color, 0.18);
    ctx.fillRect(11, 12, 10, 7);
    ctx.fillStyle = "#efe5cf";
    ctx.fillRect(24, 19, 5, 4);
  } else if (id.includes("egg")) {
    polygon(ctx, [[16, 4], [22, 9], [25, 20], [21, 27], [11, 27], [7, 20], [10, 9]], item.color);
    ctx.fillStyle = tint(item.color, -0.12);
    ctx.fillRect(11, 18, 3, 3);
    ctx.fillRect(20, 13, 2, 2);
  } else if (id.includes("milk")) {
    polygon(ctx, [[9, 7], [22, 7], [26, 12], [24, 28], [8, 28], [6, 12]], item.color);
    ctx.fillStyle = "#72c8d4";
    ctx.fillRect(9, 13, 14, 8);
    ctx.fillStyle = "#3e6470";
    ctx.fillRect(12, 15, 8, 2);
  } else if (id.includes("stew") || id.includes("skewer") || id.includes("root")) {
    polygon(ctx, [[5, 17], [27, 17], [24, 27], [8, 27]], tint(item.color, -0.13));
    ctx.fillStyle = item.color;
    ctx.fillRect(7, 13, 18, 7);
    ctx.fillStyle = tint(item.color, 0.2);
    ctx.fillRect(10, 14, 4, 3);
    ctx.fillRect(19, 15, 3, 3);
  } else {
    polygon(ctx, [[6, 14], [12, 6], [23, 8], [27, 18], [22, 26], [10, 25]], item.color);
  }
}

function drawMaterial(ctx: CanvasRenderingContext2D, item: ItemDefinition): void {
  const id = item.id;
  if (id.includes("ingot")) {
    polygon(ctx, [[5, 19], [10, 10], [25, 10], [28, 19], [23, 25], [8, 25]], item.color);
    polygon(ctx, [[10, 10], [25, 10], [21, 15], [8, 16]], tint(item.color, 0.16));
  } else if (id.includes("coin")) {
    ctx.fillStyle = tint(item.color, -0.2);
    ctx.fillRect(7, 7, 18, 18);
    ctx.fillStyle = item.color;
    ctx.fillRect(5, 9, 22, 14);
    ctx.fillRect(9, 5, 14, 22);
    ctx.fillStyle = tint(item.color, 0.2);
    ctx.fillRect(12, 9, 8, 3);
    ctx.fillRect(14, 12, 4, 11);
  } else if (/(crystal|shard|core|flint|gel)/.test(id)) {
    polygon(ctx, [[16, 3], [26, 10], [23, 24], [16, 29], [7, 22], [6, 11]], item.color);
    polygon(ctx, [[16, 3], [16, 25], [7, 22], [6, 11]], tint(item.color, -0.12));
    ctx.fillStyle = tint(item.color, 0.24);
    ctx.fillRect(18, 8, 3, 10);
  } else if (id.includes("feather")) {
    polygon(ctx, [[7, 26], [9, 13], [18, 4], [26, 5], [25, 13], [15, 24]], item.color);
    ctx.strokeStyle = tint(item.color, -0.26);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(7, 28);
    ctx.lineTo(22, 8);
    ctx.stroke();
  } else if (id.includes("bone")) {
    ctx.strokeStyle = "#463f35";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(8, 24);
    ctx.lineTo(24, 8);
    ctx.stroke();
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 4;
    ctx.stroke();
    [[6, 25], [10, 27], [22, 6], [26, 9]].forEach(([x, y]) => {
      ctx.fillStyle = item.color;
      ctx.fillRect(x - 2, y - 2, 5, 5);
    });
  } else if (id.includes("string") || id.includes("fiber")) {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2;
    for (let index = 0; index < 4; index += 1) {
      ctx.beginPath();
      ctx.arc(16, 17, 5 + index * 2, index * 0.7, Math.PI * 1.6 + index * 0.35);
      ctx.stroke();
    }
  } else if (id.includes("stick")) {
    ctx.strokeStyle = "#2b1a10";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(7, 27);
    ctx.lineTo(25, 5);
    ctx.stroke();
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    const seed = hashText(id);
    polygon(ctx, [[7, 18], [11, 8], [22, 6], [27, 15], [24, 25], [12, 27]], item.color);
    ctx.fillStyle = tint(item.color, 0.18);
    for (let index = 0; index < 4; index += 1) {
      ctx.fillRect(10 + ((seed >> (index * 3)) & 9), 10 + ((seed >> (index * 5)) & 9), 3, 3);
    }
  }
}

export function itemIconDataUrl(itemId: string): string {
  const cached = itemCache.get(itemId);
  if (cached) return cached;
  const item = ITEMS[itemId];
  if (!item) return "";
  const { canvas, ctx } = canvas32();
  if (item.blockId !== undefined) drawBlock(ctx, item);
  else if (item.tool) drawTool(ctx, item);
  else if (item.equipSlot) drawArmor(ctx, item);
  else if (item.category === "seed") drawSeed(ctx, item);
  else if (item.category === "food") drawFood(ctx, item);
  else drawMaterial(ctx, item);
  const result = canvas.toDataURL("image/png");
  itemCache.set(itemId, result);
  return result;
}

export function creatureIconDataUrl(definition: CreatureDefinition): string {
  const cached = creatureCache.get(definition.id);
  if (cached) return cached;
  const { canvas, ctx } = canvas32();
  const colors = definition.colors.map((color) => `#${color.toString(16).padStart(6, "0")}`) as [string, string, string];
  ctx.fillStyle = definition.category === "hostile" ? "#351d2a" : definition.category === "neutral" ? "#2e302a" : "#20332e";
  ctx.fillRect(1, 1, 30, 30);
  ctx.fillStyle = colors[0];
  if (definition.model === "fish") {
    ctx.fillRect(7, 12, 17, 10);
    polygon(ctx, [[24, 17], [30, 10], [30, 24]], colors[2]);
  } else if (definition.model === "bird" || definition.model === "moth") {
    ctx.fillRect(12, 10, 8, 14);
    polygon(ctx, [[13, 13], [3, 8], [6, 20], [14, 18]], colors[2]);
    polygon(ctx, [[19, 13], [29, 8], [26, 20], [18, 18]], colors[2]);
  } else if (definition.model === "quadruped") {
    ctx.fillRect(6, 13, 20, 10);
    ctx.fillRect(5, 9, 9, 9);
    ctx.fillRect(8, 22, 4, 7);
    ctx.fillRect(21, 22, 4, 7);
  } else if (definition.model === "crawler") {
    ctx.fillRect(9, 11, 14, 13);
    for (let index = 0; index < 4; index += 1) {
      ctx.fillRect(2, 10 + index * 4, 8, 2);
      ctx.fillRect(22, 10 + index * 4, 8, 2);
    }
  } else {
    ctx.fillRect(10, 9, 12, 13);
    ctx.fillRect(8, 20, 6, 9);
    ctx.fillRect(18, 20, 6, 9);
  }
  ctx.fillStyle = colors[1];
  ctx.fillRect(11, 6, 11, 9);
  ctx.fillStyle = colors[2];
  ctx.fillRect(12, 10, 3, 3);
  ctx.fillRect(19, 10, 3, 3);
  const result = canvas.toDataURL("image/png");
  creatureCache.set(definition.id, result);
  return result;
}
