import type { PlaceListSystem, PlaceRowView } from "./state";

export interface ShownSection {
  title: string | null;
  label: string;
  rows: PlaceRowView[];
}

export function sectionsFor(
  systems: readonly PlaceListSystem[],
  chosen: string,
  query: string,
): ShownSection[] {
  const typed = query.trim().toLowerCase();
  if (typed) {
    return systems.flatMap((system) => {
      const rows = system.sections
        .flatMap((section) => section.rows)
        .filter((row) => row.name.toLowerCase().includes(typed));
      return rows.length > 0 ? [{ title: system.name, label: system.name, rows }] : [];
    });
  }
  const system = systems.find((one) => one.id === chosen);
  if (!system) return [];
  const sections = system.sections
    .map((section) => ({ ...section, rows: section.rows.filter((row) => row.listed) }))
    .filter((section) => section.rows.length > 0);
  return sections.map((section) => ({
    title: sections.length > 1 ? section.title : null,
    label: section.title ?? system.name,
    rows: section.rows,
  }));
}
