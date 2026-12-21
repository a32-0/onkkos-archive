const HONORIA = "Honoria";
const STANCE = /_STANCE$/;
const MARK = / Mk I+$/;
const ORDNANCE = "Railjack Ordnance";
const ARTIFACTS = "Tektolyst Artifact";
const MOD_TYPES = { Primary: "Primary Mod", Secondary: "Secondary Mod", Melee: "Melee Mod" };
const KEY = "Key";
const OFFER_IMAGE = /\{\{SynOfferBoxM\|([^|}]+)\|[^|}]*\|([^|}]+)\|/g;
const WIKI_PAGE = "https://wiki.warframe.com/w/";

const key = (name) => name.toLowerCase();

function tables(value) {
  return Object.values(value ?? {}).filter(
    (entry) => entry && typeof entry === "object" && typeof entry.Name === "string",
  );
}

function knownOf(categories) {
  const entries = Object.values(categories).flat();
  const introduced = new Map();
  for (const entry of entries) {
    for (const alias of entry.introduced?.aliases ?? []) {
      if (!introduced.has(alias)) introduced.set(alias, entry.introduced);
    }
  }
  return {
    ids: new Set(entries.map((entry) => entry.uniqueName)),
    names: new Map(entries.map((entry) => [key(entry.name ?? ""), entry])),
    introduced,
  };
}

function named(honorias, categories) {
  const told = new Map(tables(honorias).map((entry) => [entry.InternalName, entry.Name]));
  return Object.fromEntries(
    (categories[HONORIA] ?? [])
      .filter((entry) => entry.name === HONORIA && told.has(entry.uniqueName))
      .map((entry) => [entry.uniqueName, `${told.get(entry.uniqueName)} ${HONORIA}`]),
  );
}

function dropsOf(rows) {
  const out = new Map();
  for (const row of rows) {
    const list = out.get(key(row.item)) ?? [];
    list.push({
      location: row.place.replace(/<\/?b>/g, ""),
      type: row.item,
      chance: Number(row.chance),
      rarity: row.rarity,
    });
    out.set(key(row.item), list);
  }
  return out;
}

function modType(entry, names) {
  if ((entry.CompatibilityTags ?? []).some((tag) => STANCE.test(tag))) return "Stance Mod";
  return MOD_TYPES[names.get(key(entry.Type ?? ""))?.category] ?? null;
}

export function buildWikiItems({
  categories,
  mods,
  arcanes,
  honorias,
  resources,
  ordnance,
  blueprints,
  artifacts,
  drops,
}) {
  const known = knownOf(categories);
  const dropped = dropsOf(drops);
  const items = {};

  const add = (category, entry, extra) => {
    const introduced = known.introduced.get(String(entry.Introduced ?? ""));
    const found = dropped.get(key(entry.Name));
    (items[category] ??= []).push({
      uniqueName: entry.InternalName ?? "",
      name: entry.Name,
      category,
      ...extra,
      masterable: false,
      wikiImage: entry.Image,
      wikiaUrl: `${WIKI_PAGE}${encodeURI((entry.Link ?? entry.Name).replaceAll(" ", "_"))}`,
      ...(introduced ? { releaseDate: introduced.date, introduced } : {}),
      ...(found ? { drops: found } : {}),
    });
  };
  const lacking = (entry) =>
    !known.ids.has(entry.InternalName) && !known.names.has(key(entry.Name));

  for (const entry of tables(mods).filter(lacking)) {
    const type = modType(entry, known.names);
    if (type === null || !entry.InternalName || entry._IgnoreEntry || entry.IsFlawed) continue;
    add("Mods", entry, {
      type,
      polarity: key(entry.Polarity ?? ""),
      baseDrain: entry.BaseDrain,
      fusionLimit: entry.MaxRank,
      rarity: entry.Rarity,
      ...(type === "Stance Mod" ? {} : { maxStats: [entry.Description] }),
    });
  }
  for (const entry of tables(arcanes).filter(lacking)) {
    add("Arcanes", entry, {
      type: `${entry.Type.replace(/s$/, "")} Arcane`,
      rarity: entry.Rarity,
      maxStats: entry.Description.split(/\r?\n/),
    });
  }
  for (const entry of tables(resources).filter((one) => one.Type === KEY && lacking(one))) {
    add("Misc", entry, { type: KEY });
  }
  for (const entry of tables(ordnance).filter(lacking)) {
    const recipe = blueprints[entry.Name];
    if (entry.Slot !== ORDNANCE || !MARK.test(entry.Name) || !recipe) continue;
    add("Railjack", entry, {
      type: ORDNANCE,
      buildPrice: recipe.credits,
      components: recipe.parts.map((part) => ({ name: part.name, itemCount: part.count })),
    });
  }
  for (const [, image, name] of artifacts.matchAll(OFFER_IMAGE)) {
    if (known.names.has(key(name))) continue;
    add(
      "Misc",
      {
        Name: name,
        Image: image,
        Link: ARTIFACTS,
        Introduced: /\{\{ver\|([\d.]+)\}\}/.exec(artifacts)?.[1],
      },
      { type: ARTIFACTS },
    );
  }
  return { names: named(honorias, categories), items };
}
