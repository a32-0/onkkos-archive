import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { openingUrl, pageOf } from "../src/last-page.ts";

const ORIGIN = "http://127.0.0.1:4100";
const MAP = `${ORIGIN}/system`;
const KOUMEI = "/item?name=Koumei&from=navigation&view=steps";

describe("the last page (BR-100)", () => {
  it("opens where the app was closed, on whatever port the server has now", () => {
    const page = pageOf(`http://127.0.0.1:4000${KOUMEI}`, "http://127.0.0.1:4000");
    assert.equal(page, KOUMEI);
    assert.equal(openingUrl(encodeURIComponent(KOUMEI), ORIGIN), ORIGIN + KOUMEI);
  });

  it("makes no exception for any page of a connected player", () => {
    for (const page of ["/profile?from=goal", "/search?q=lex", "/goals", "/catch-up?step=resume"])
      assert.equal(openingUrl(encodeURIComponent(page), ORIGIN), ORIGIN + page);
  });

  it("opens the map with nothing kept, or with an address that is not the app's", () => {
    for (const kept of [undefined, "", "system", "%", "//example.com/a", "https://example.com/"])
      assert.equal(openingUrl(kept, ORIGIN), MAP);
    assert.equal(pageOf("https://wiki.warframe.com/w/Koumei", ORIGIN), null);
    assert.equal(pageOf("file:///starting/index.html", ORIGIN), null);
  });

  it("never keeps nor opens the screens that come before an account", () => {
    for (const page of ["/", "/connect", "/connect?reason=down", "/connect/find-your-id"]) {
      assert.equal(pageOf(ORIGIN + page, ORIGIN), null);
      assert.equal(openingUrl(page, ORIGIN), MAP);
    }
  });
});
