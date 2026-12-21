import { existsSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const categories = ["games", "apps", "tools", "guides", "heart"];

export function validateCatalog({ items, guides, root }) {
  const errors = [];
  if (!Array.isArray(items)) return ["assets/catalog.js: položky nejsou pole."];
  if (!Array.isArray(guides)) return ["assets/guides.js: návody nejsou pole."];

  const ids = new Set();
  const guideIds = new Set(guides.map((guide) => guide?.id).filter(Boolean));

  for (const [index, item] of items.entries()) {
    const label = typeof item?.id === "string" && item.id.trim()
      ? item.id
      : `položka ${index + 1}`;

    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${label}: karta musí být objekt.`);
      continue;
    }

    if (typeof item.id !== "string" || !item.id.trim()) {
      errors.push(`${label}: chybí neprázdné id.`);
    } else if (ids.has(item.id)) {
      errors.push(`${label}: id je v katalogu použito vícekrát.`);
    } else {
      ids.add(item.id);
    }

    if (!categories.includes(item.category)) {
      errors.push(`${label}: neplatná kategorie "${item.category}".`);
    }

    for (const field of ["title", "description"]) {
      if (typeof item[field] !== "string" || !item[field].trim()) {
        errors.push(`${label}: pole ${field} nesmí být prázdné.`);
      }
    }

    if (item.date !== undefined && !isValidDate(item.date)) {
      errors.push(`${label}: date musí být platné datum YYYY-MM-DD, nebo pole vynech.`);
    }

    for (const field of ["post", "appUrl"]) {
      if (item[field] !== undefined && !isNonEmptyString(item[field])) {
        errors.push(`${label}: odkaz ${field} nesmí být prázdný.`);
      }
    }

    if (item.image !== undefined) {
      if (!isNonEmptyString(item.image)) {
        errors.push(`${label}: image nesmí být prázdný.`);
      } else if (!isExternalUrl(item.image)) {
        const imagePath = resolve(root, item.image);
        const pathFromRoot = relative(root, imagePath);
        if (isAbsolute(item.image) || pathFromRoot.startsWith("..") || !existsSync(imagePath)) {
          errors.push(`${label}: lokální obrázek "${item.image}" neexistuje v repozitáři.`);
        }
      }
    }

    if (item.guideId !== undefined && !guideIds.has(item.guideId)) {
      errors.push(`${label}: guideId "${item.guideId}" neodkazuje na existující návod.`);
    }

    if (item.links !== undefined) {
      if (!Array.isArray(item.links)) {
        errors.push(`${label}: links musí být pole odkazů.`);
      } else {
        item.links.forEach((link, linkIndex) => {
          if (!Array.isArray(link) || !isNonEmptyString(link[0]) || !isNonEmptyString(link[1])) {
            errors.push(`${label}: odkaz č. ${linkIndex + 1} musí mít neprázdný popisek a URL.`);
          }
        });
      }
    }
  }

  return errors;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isExternalUrl(value) {
  return /^https?:\/\//i.test(value);
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((argument) => argument !== "--list")) {
    console.error("Použití: node tools/check-catalog.mjs [--list]");
    process.exitCode = 2;
    return;
  }

  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const [{ items }, { guides }] = await Promise.all([
    import(pathToFileURL(resolve(projectRoot, "assets/catalog.js")).href),
    import(pathToFileURL(resolve(projectRoot, "assets/guides.js")).href)
  ]);
  const errors = validateCatalog({ items, guides, root: projectRoot });

  if (errors.length) {
    console.error(errors.map((error) => `- ${error}`).join("\n"));
    process.exitCode = 1;
    return;
  }

  console.log(`OK, ${items.length} karet.`);
  if (args.includes("--list")) {
    console.log(`Kategorie: ${categories.join(", ")}`);
    console.log(`ID: ${items.map((item) => item.id).join(", ")}`);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await main();
}
