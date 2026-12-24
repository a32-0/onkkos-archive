import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import Items from "@wfcd/items";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { readBountyHubs, relateBounties } from "./bounty-hubs.mjs";
import { parseLuaModule } from "./lua.mjs";

const say = (line) => process.stdout.write(`${line}\n`);

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "vendor");

const DROPS = "https://raw.githubusercontent.com/WFCD/warframe-drop-data/gh-pages/data";
const DE_TABLES = "https://www.warframe.com/droptables";
const WIKI = "https://wiki.warframe.com/index.php";
const WIKI_API = "https://wiki.warframe.com/api.php";

const BOUNTY_PLACES = {
  "cetusBountyRewards.json": "Earth",
  "solarisBountyRewards.json": "Venus",
  "deimosRewards.json": "Deimos",
  "entratiLabRewards.json": "Deimos",
  "zarimanRewards.json": "Zariman",
  "hexRewards.json": "Höllvania",
};

const BOUNTY_NAME = /\bBounty\b/;
const FORNAX = "Fornax";
const FORNAX_TITLE = "Tau Fornax Bounty Rewards:</h3>";
const FORNAX_HUBS = {
  Docks: "Manifold 90-BF",
  Junkyard: "Elder Rustgarden",
  Casino: "Lastbloom Lounge",
};

const ARCANE_NAME = /^\s*Name = "([^"]+)"/gm;
const STEEL_PATH_ROW =
  /\[\[Steel Path\]\] \[\[Fornax\]\] \[\[Bounty\|Bounties\]\]\s*\n\|\s*([\d.]+)%/;

async function getJson(url) {
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function getText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

function collectRewards(value, into) {
  if (!value) return;
  if (Array.isArray(value)) {
    for (const entry of value) {
      if (entry && typeof entry.itemName === "string") into.push(entry);
      else collectRewards(entry, into);
    }
    return;
  }
  if (typeof value === "object")
    for (const inner of Object.values(value)) collectRewards(inner, into);
}

function rotationRows(rewards) {
  const rows = [];
  if (!rewards) return rows;
  if (Array.isArray(rewards)) {
    for (const entry of rewards) {
      if (entry && typeof entry.itemName === "string") {
        rows.push({
          rotation: null,
          item: entry.itemName,
          chance: entry.chance ?? null,
          rarity: entry.rarity ?? null,
        });
      }
    }
    return rows;
  }
  for (const [rotation, list] of Object.entries(rewards)) {
    const flat = [];
    collectRewards(list, flat);
    for (const entry of flat) {
      rows.push({
        rotation,
        item: entry.itemName,
        chance: entry.chance ?? null,
        rarity: entry.rarity ?? null,
        stage: entry.stage ?? null,
      });
    }
  }
  return rows;
}

function buildMissions(raw) {
  const places = {};
  for (const [place, nodes] of Object.entries(raw.missionRewards)) {
    const entries = [];
    for (const [node, detail] of Object.entries(nodes)) {
      const rows = rotationRows(detail.rewards);
      if (rows.length === 0) continue;
      entries.push({
        node,
        mission: detail.gameMode ?? null,
        isEvent: detail.isEvent === true,
        rewards: rows,
      });
    }
    if (entries.length > 0) places[place] = entries;
  }
  return places;
}

function buildBounty(raw, place) {
  const root = raw[Object.keys(raw)[0]];
  const entries = [];
  for (const tier of root) {
    const rows = rotationRows(tier.rewards);
    if (rows.length === 0) continue;
    entries.push({ node: tier.bountyLevel, mission: "Bounty", isEvent: false, rewards: rows });
  }
  return { place, entries };
}

function buildFornaxBounties(html) {
  const start = html.indexOf(FORNAX_TITLE);
  if (start < 0) throw new Error("DE's drop tables have no Fornax bounties");
  const body = html.slice(start + FORNAX_TITLE.length);
  const end = body.indexOf("<h3");
  const tiers = new Map();
  const entries = [];
  for (const block of (end < 0 ? body : body.slice(0, end)).split('<th colspan="3">').slice(1)) {
    const area = /^Level\s+\d+ - \d+ Tau Fornax (\w+) Bounty</.exec(block)?.[1];
    const hub = FORNAX_HUBS[area];
    if (!hub) throw new Error(`unknown Fornax bounty: ${block.slice(0, 60)}`);
    const rewards = [
      ...block.matchAll(/<td><\/td><td>([^<]+)<\/td><td>([\w ]+) \(([\d.]+)%\)<\/td>/g),
    ].map(([, item, rarity, chance]) => ({
      rotation: null,
      item,
      chance: Number(chance),
      rarity,
    }));
    if (rewards.length < 2) continue;
    const tier = (tiers.get(hub) ?? 0) + 1;
    tiers.set(hub, tier);
    entries.push({
      node: `${hub} Bounty, Tier ${tier}`,
      mission: "Bounty",
      isEvent: false,
      rewards,
    });
  }
  if (entries.length === 0) throw new Error("no Fornax bounty could be read");
  return entries;
}

async function steelPathBounty() {
  const lua = await getText(`${WIKI}?title=Module:Arcane/data&action=raw`);
  const names = [...new Set([...lua.matchAll(ARCANE_NAME)].map(([, name]) => name))];
  if (names.length === 0) throw new Error("the wiki's arcanes could not be read");
  const rewards = [];
  for (let i = 0; i < names.length; i += 40) {
    const titles = encodeURIComponent(names.slice(i, i + 40).join("|"));
    const payload = await getJson(
      `${WIKI_API}?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=${titles}`,
    );
    for (const { title, revisions } of Object.values(payload.query?.pages ?? {})) {
      const chance = STEEL_PATH_ROW.exec(revisions?.[0]?.slots?.main?.["*"] ?? "")?.[1];
      if (chance) {
        rewards.push({ rotation: null, item: title, chance: Number(chance), rarity: null });
      }
    }
  }
  if (rewards.length === 0) return [];
  rewards.sort((a, b) => a.item.localeCompare(b.item));
  return [{ node: `${FORNAX} Bounty (Steel Path)`, mission: "Bounty", isEvent: false, rewards }];
}

function parseRegionResources(lua) {
  const start = lua.indexOf('["RegionResources"]');
  if (start < 0) throw new Error("RegionResources not found");
  const open = lua.indexOf("{", start);
  let depth = 0;
  let end = open;
  for (let i = open; i < lua.length; i += 1) {
    if (lua[i] === "{") depth += 1;
    if (lua[i] === "}") {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const body = lua.slice(open + 1, end);
  const out = {};
  const rowRe = /(?:\[['"](.+?)['"]\]|(\w+))\s*=\s*\{([^}]*)\}/g;
  let match = rowRe.exec(body);
  while (match !== null) {
    const place = (match[1] ?? match[2]).trim();
    const items = [...match[3].matchAll(/"(.*?)"/g)].map((m) => m[1]).filter(Boolean);
    if (items.length > 0) out[place] = items;
    match = rowRe.exec(body);
  }
  return out;
}

function updateNames() {
  const names = new Set();
  const yaml = readFileSync(path.join(ROOT, "data", "grafo.yaml"), "utf8");
  const block = yaml.slice(yaml.indexOf("update_names:"));
  for (const match of block.matchAll(/^\s*name:\s*"(.+?)"/gm)) names.add(match[1]);

  const spine = readFileSync(path.join(ROOT, "data", "narrative_spine.yaml"), "utf8");
  for (const match of spine.matchAll(/^\s*-?\s*quest:\s*"(.+?)"/gm)) names.add(match[1]);
  for (const match of spine.matchAll(/^\s*-?\s*wiki:\s*"(.+?)"/gm)) names.add(match[1]);

  const raw = new Items({ ignoreEnemies: true });
  for (const item of raw) {
    for (const alias of item.introduced?.aliases ?? []) {
      if (typeof alias !== "string") continue;
      if (alias.length <= 3 || /^[0-9]/.test(alias) || /^Update /.test(alias)) continue;
      names.add(alias);
    }
  }
  return [...names];
}

async function updateArt() {
  const names = updateNames();
  const art = {};
  for (let i = 0; i < names.length; i += 40) {
    const batch = names.slice(i, i + 40);
    const url =
      `${WIKI_API}?action=query&prop=pageimages&piprop=original|thumbnail` +
      `&pithumbsize=960&redirects=1&format=json&titles=${encodeURIComponent(batch.join("|"))}`;
    const payload = await getJson(url);
    const back = new Map();
    for (const entry of payload.query?.normalized ?? []) back.set(entry.to, entry.from);
    for (const entry of payload.query?.redirects ?? []) back.set(entry.to, entry.from);
    for (const page of Object.values(payload.query?.pages ?? {})) {
      const source = page.original?.source ?? page.thumbnail?.source ?? null;
      if (source === null) continue;
      art[back.get(page.title) ?? page.title] = source;
    }
  }
  return { art, asked: names.length };
}

async function main() {
  mkdirSync(OUT, { recursive: true });

  const info = await getJson(`${DROPS}/info.json`);
  const missions = buildMissions(await getJson(`${DROPS}/missionRewards.json`));

  const bountyTables = Object.entries(missions).map(([place, entries]) => ({
    place,
    tiers: entries.map((entry) => entry.node).filter((node) => BOUNTY_NAME.test(node)),
  }));

  for (const [file, place] of Object.entries(BOUNTY_PLACES)) {
    const { entries } = buildBounty(await getJson(`${DROPS}/${file}`), place);
    missions[place] = [...(missions[place] ?? []), ...entries];
    bountyTables.push({ place, tiers: entries.map((entry) => entry.node) });
  }

  const fornax = [...buildFornaxBounties(await getText(DE_TABLES)), ...(await steelPathBounty())];
  missions[FORNAX] = [...(missions[FORNAX] ?? []), ...fornax];
  bountyTables.push({ place: FORNAX, tiers: fornax.map((entry) => entry.node) });

  const lua = await getText(`${WIKI}?title=Module:Missions/data&action=raw`);
  const regionResources = parseRegionResources(lua);
  const hubs = readBountyHubs(
    await getText(`${WIKI}?title=Bounty&action=raw`),
    Object.values(parseLuaModule(lua).MissionDetails),
  );
  const bounties = relateBounties(bountyTables, hubs);

  const { art, asked } = await updateArt();

  const placeCount = Object.keys(missions).length;
  const nodeCount = Object.values(missions).reduce((sum, list) => sum + list.length, 0);
  const rewardCount = Object.values(missions).reduce(
    (sum, list) => sum + list.reduce((inner, node) => inner + node.rewards.length, 0),
    0,
  );

  writeFileSync(
    path.join(OUT, "place-rewards.json"),
    `${JSON.stringify({ places: missions }, null, 1)}\n`,
  );
  writeFileSync(
    path.join(OUT, "wiki-bounties.json"),
    `${JSON.stringify({ hubs, bounties }, null, 1)}\n`,
  );
  writeFileSync(
    path.join(OUT, "region-resources.json"),
    `${JSON.stringify({ regions: regionResources }, null, 1)}\n`,
  );
  writeFileSync(
    path.join(OUT, "update-art.json"),
    `${JSON.stringify({ art }, null, 1)}
`,
  );

  writeFileSync(
    path.join(OUT, "manifest.json"),
    `${JSON.stringify(
      {
        dropDataHash: info.hash,
        dropDataModified: new Date(info.modified).toISOString(),
        refreshedAt: new Date().toISOString(),
        places: placeCount,
        nodes: nodeCount,
        rewards: rewardCount,
        regions: Object.keys(regionResources).length,
        updateArt: Object.keys(art).length,
        updateNamesAsked: asked,
      },
      null,
      1,
    )}\n`,
  );

  say(
    `drop tables built ${new Date(info.modified).toISOString().slice(0, 10)} (hash ${info.hash.slice(0, 8)})`,
  );
  say(`${placeCount} places, ${nodeCount} nodes, ${rewardCount} rewards`);
  say(`${Object.keys(regionResources).length} regions with a canonical resource list`);
  say(`${Object.keys(art).length} of ${asked} update names resolved to wiki art`);
}

await main();
