const GIVEN = /(?:\[\[([^\]|]+)\]\]|bounty board) in (?:the )?\[\[([^\]|]+)\]\]/g;
const SECTION = /^==\s*(.+?) Bounties \((.+?)\)\s*==\s*$/gm;
const FIRST_SECTION = /^==/m;

export function readBountyHubs(page, nodes) {
  const intro = page.slice(0, page.search(FIRST_SECTION));
  const areas = new Map([...page.matchAll(SECTION)].map(([, hub, area]) => [hub, area]));
  const hubs = [];
  for (const [, giver, name] of intro.matchAll(GIVEN)) {
    const node = nodes.find((one) => one.Name === name && one.Type === "Hub");
    if (!node) continue;
    hubs.push({ name, place: node.Planet, area: areas.get(name) ?? null, giver: giver ?? null });
  }
  if (hubs.length === 0) throw new Error("the wiki's bounty hubs could not be read");
  return hubs;
}

function namedHub(tier, hubs) {
  return hubs.find((hub) => tier.includes(hub.name) || (hub.area && tier.includes(hub.area)));
}

export function relateBounties(tables, hubs) {
  const read = tables.map(({ place, tiers }) => {
    const local = hubs.filter((hub) => hub.place === place);
    const named = new Map(tiers.map((tier) => [tier, namedHub(tier, local)?.name]));
    return { place, tiers, local, named, claimed: new Set([...named.values()].filter(Boolean)) };
  });
  const bounties = {};
  for (const table of read) {
    const taken = new Set(
      read
        .filter((one) => one !== table && one.place === table.place)
        .flatMap((one) => [...one.claimed]),
    );
    const free = table.local.map((hub) => hub.name).filter((name) => !taken.has(name));
    const rest = table.claimed.size > 0 ? [...table.claimed] : free;
    for (const tier of table.tiers) {
      const own = table.named.get(tier);
      const shared = tier.startsWith(`${table.place} Bounty`) ? free : [];
      const found = own ? [own] : rest.length === 1 ? rest : shared;
      (bounties[table.place] ??= {})[tier] = found;
    }
  }
  return bounties;
}
