import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateCatalog } from "./check-catalog.mjs";

const temporaryRoots = new Set();

afterEach(() => {
  for (const root of temporaryRoots) rmSync(root, { recursive: true, force: true });
  temporaryRoots.clear();
});

function createRoot() {
  const root = mkdtempSync(join(tmpdir(), "pipap-catalog-"));
  temporaryRoots.add(root);
  mkdirSync(join(root, "assets"));
  writeFileSync(join(root, "assets", "preview.jpg"), "image");
  return root;
}

function validItem(overrides = {}) {
  return {
    id: "sample-card",
    category: "apps",
    title: "Ukázková karta",
    description: "Popis karty.",
    image: "assets/preview.jpg",
    guideId: "sample-guide",
    ...overrides
  };
}

test("accepts a card with an omitted unknown date and valid local references", () => {
  const errors = validateCatalog({
    items: [validItem()],
    guides: [{ id: "sample-guide" }],
    root: createRoot()
  });

  assert.deepEqual(errors, []);
});

test("reports duplicate IDs, unsupported categories, and invalid calendar dates", () => {
  const root = createRoot();
  const errors = validateCatalog({
    items: [
      validItem({ date: "2025-02-29" }),
      validItem({ category: "unknown", date: "" })
    ],
    guides: [{ id: "sample-guide" }],
    root
  });

  assert.ok(errors.some((error) => error.includes("id je v katalogu použito vícekrát")));
  assert.ok(errors.some((error) => error.includes('neplatná kategorie "unknown"')));
  assert.ok(errors.some((error) => error.includes("date musí být platné datum")));
});

test("reports missing images, missing guides, and empty links", () => {
  const errors = validateCatalog({
    items: [validItem({
      image: "assets/missing.jpg",
      guideId: "missing-guide",
      links: [["Prázdný odkaz", " "]]
    })],
    guides: [],
    root: createRoot()
  });

  assert.ok(errors.some((error) => error.includes('lokální obrázek "assets/missing.jpg" neexistuje')));
  assert.ok(errors.some((error) => error.includes('guideId "missing-guide"')));
  assert.ok(errors.some((error) => error.includes("odkaz č. 1")));
});
