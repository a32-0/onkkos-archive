import { honoriaSeller, sameName, type Wiki } from "@/domain/catalog/wiki";
import type { CatalogEntry } from "@/domain/place/catalog";
import type { AcquisitionVerb, CuratedAcquisition } from "@/domain/place/schema";

const CIRCUIT = "The Circuit";

type HubSources = Pick<Wiki, "incarnons" | "honorias" | "honoriaTags" | "vendors">;

interface HubSource {
  hub: string;
  place?: string | null;
  verb: AcquisitionVerb;
}

function sourceOf(entry: CatalogEntry, wiki: HubSources): HubSource | null {
  if (entry.group === "incarnons") {
    return wiki.incarnons.has(entry.name) ? { hub: CIRCUIT, verb: "drop" } : null;
  }
  if (entry.group === "honoria") {
    const honoria = wiki.honorias.get(entry.name);
    const tags = honoria?.tags ?? [];
    const place = tags.map((tag) => wiki.honoriaTags.get(tag)?.place).find(Boolean);
    if (place) return { hub: place, verb: "vendor" };
    const named = honoriaSeller(honoria)?.vendor;
    const placed = wiki.vendors.find(
      (vendor) => vendor.place && named !== undefined && sameName(vendor.name, named),
    );
    return placed ? soldBy(placed) : sellerOf(entry, wiki);
  }
  if (entry.group === "ephemera") return sellerOf(entry, wiki);
  return null;
}

function sellerOf(entry: CatalogEntry, wiki: HubSources): HubSource | null {
  const sellers = wiki.vendors.filter((vendor) =>
    vendor.offers.some((offer) => sameName(offer.item, entry.name)),
  );
  const seller = sellers.find((vendor) => vendor.place) ?? sellers[0];
  return seller ? soldBy(seller) : null;
}

function soldBy(vendor: HubSources["vendors"][number]): HubSource {
  return { hub: vendor.name, place: vendor.place, verb: "vendor" };
}

export function hubAcquisition(
  entries: ReadonlyMap<string, CatalogEntry>,
  wiki: HubSources,
  hubs: Readonly<Record<string, string>>,
): CuratedAcquisition[] {
  const rows: CuratedAcquisition[] = [];
  for (const entry of entries.values()) {
    const source = sourceOf(entry, wiki);
    const place = source ? (source.place ?? hubs[source.hub]) : undefined;
    if (!source || !place) continue;
    rows.push({ item: entry.name, place, verb: source.verb, from: source.hub, verify: false });
  }
  return rows;
}
