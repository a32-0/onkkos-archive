const PAGE = "https://wiki.warframe.com/w/";
const FILE = "https://wiki.warframe.com/images/";

function encoded(title: string): string {
  return encodeURIComponent(title.replace(/ /g, "_"));
}

export function wikiUrl(title: string): string {
  const [page = title, section] = title.split("#");
  const url = PAGE + encoded(page).replace(/%2F/g, "/");
  return section ? `${url}#${encoded(section)}` : url;
}

export function wikiFileUrl(file: string): string {
  return FILE + encodeURIComponent(file.replace(/ /g, "_"));
}
