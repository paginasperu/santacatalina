// Verifica que los enlaces y las imágenes referenciadas existan.

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseRows } from "../assets/js/csv.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (["node_modules", ".git", "tools"].includes(entry.name)) return [];
    const full = join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function readCsv(path) {
  const rows = parseRows(readFileSync(join(root, path), "utf8"));
  if (rows.length < 2) return [];
  const headers = rows.shift().map((header) => header.replace(/^\uFEFF/, "").trim());
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, String(values[index] ?? "").trim()])));
}

function validateRows(file, rows, requiredColumns, allowEmpty = false) {
  if (!rows.length) {
    const headers = parseRows(readFileSync(join(root, "data", file), "utf8"))[0]?.map((header) => header.replace(/^\uFEFF/, "").trim()) ?? [];
    if (!allowEmpty || requiredColumns.some((column) => !headers.includes(column))) problems.push(`${file}: faltan datos o encabezados válidos`);
    return;
  }

  const columns = new Set(Object.keys(rows[0]));
  for (const column of requiredColumns) {
    if (!columns.has(column)) problems.push(`${file}: no encuentro la columna obligatoria ${column}`);
  }

  rows.forEach((row, index) => {
    for (const column of requiredColumns) {
      if (file === "negocios.csv" && ["piso", "categoria", "tipo"].includes(column)) continue;
      if (file === "promociones.csv" && row.ejemplo === "1" && ["negocio_id", "vigencia_hasta"].includes(column)) continue;
      if (columns.has(column) && !row[column]) {
        problems.push(`${file}: fila ${index + 2}, campo obligatorio ${column} vacío`);
      }
    }
  });

  const idCounts = new Map();
  rows.forEach((row) => {
    if (row.id) idCounts.set(row.id, (idCounts.get(row.id) || 0) + 1);
  });
  for (const [id, count] of idCounts) {
    if (count > 1) problems.push(`${file}: id ${id} está repetido ${count} veces`);
  }
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}

const htmlFiles = walk(root).filter((file) => file.endsWith(".html"));

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const base = dirname(file);
  const references = [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((url) => !/^(https?:|#|mailto:|tel:|\/\/|data:)/.test(url))
    .map((url) => url.split("?")[0].split("#")[0])
    .filter(Boolean);

  for (const reference of new Set(references)) {
    const target = resolve(reference.startsWith("/") ? root : base, reference.replace(/^\//, ""));
    if (!existsSync(target)) problems.push(`${file.replace(root + "\\", "")} -> ${reference}`);
  }
}

const negocios = readCsv("data/negocios.csv");
const promos = readCsv("data/promociones.csv");

validateRows("negocios.csv", negocios, ["id", "nombre", "piso", "tienda", "categoria", "tipo"]);
validateRows("promociones.csv", promos, ["id", "negocio_id", "titulo", "vigencia_hasta", "categoria", "tipo"], true);

const locations = new Map();
for (const negocio of negocios) {
  const location = `${negocio.piso.toLocaleLowerCase("es-PE")}|${negocio.tienda.toLocaleLowerCase("es-PE")}`;
  if (locations.has(location)) {
    problems.push(`negocios.csv: piso ${negocio.piso}, tienda ${negocio.tienda} está repetido (ids ${locations.get(location)} y ${negocio.id})`);
  } else {
    locations.set(location, negocio.id);
  }

  if (negocio.whatsapp && !/^51\d{9}$/.test(negocio.whatsapp)) {
    problems.push(`negocios.csv: WhatsApp inválido para id ${negocio.id}; se esperaba 51 seguido de 9 dígitos`);
  }

  for (const column of ["instagram", "facebook", "tiktok", "web"]) {
    if (negocio[column] && !isHttpUrl(negocio[column])) {
      problems.push(`negocios.csv: URL inválida en ${column} para id ${negocio.id}`);
    }
  }
}

const negociosIds = new Set(negocios.map((row) => row.id));
for (const promo of promos) {
  if (promo.ejemplo === "1") {
    if (promo.negocio_id) problems.push(`Ejemplo ${promo.id}: no debe asociarse a un negocio`);
  } else if (!negociosIds.has(promo.negocio_id)) {
    problems.push(`promociones.csv: id ${promo.id} apunta a negocio_id ${promo.negocio_id} inexistente`);
  }
}

for (const [file, rows, columns] of [
  ["data/negocios.csv", negocios, ["logo", "banner"]],
  ["data/promociones.csv", promos, ["banner"]],
]) {
  for (const column of columns) {
    if (rows.length ? !(column in rows[0]) : !parseRows(readFileSync(join(root, file), "utf8"))[0]?.includes(column)) {
      problems.push(`${file}: no encuentro la columna ${column}`);
      continue;
    }
    for (const row of rows) {
      const path = row[column];
      const localPath = path.replace(/^data\/images(?=\/)/, "data/img");
      if (path && !existsSync(join(root, localPath))) problems.push(`${file}: falta ${localPath} (CSV: ${path})`);
    }
  }
}

const images = walk(join(root, "data", "img")).length;

if (problems.length) {
  console.error("Problemas encontrados:");
  problems.forEach((problem) => console.error(" -", problem));
  process.exit(1);
}

console.log(`OK: ${htmlFiles.length} páginas, ${negocios.length} negocios, ${promos.length} promociones, ${images} imágenes, 0 referencias rotas.`);
