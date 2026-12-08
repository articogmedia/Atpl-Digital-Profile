import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import * as XLSX from "xlsx";

type Client = {
  name: string;
  location: string;
  category: string;
  logo: string | null;
};

const root = process.cwd();
const csvPath = path.join(root, "public", "client-logos", "Logo index.csv");
const xlsxPath = path.join(root, "reference", "SITE REFERENCES.xlsx");
const sourceLogosPath = path.join(root, "reference", "Client Logos", "Client Logos");
const publicLogosPath = path.join(root, "public", "client-logos");
const outPath = path.join(root, "data", "clients.json");

const categoryOrder = [
  "Residences",
  "Outdoor Air Conditioning",
  "Hospital",
  "Pharma",
  "Function Hall",
  "Super Markets",
  "Showrooms",
  "Offices",
  "Co-working Spaces",
  "Factories",
  "Hotels",
  "Educational Institutes",
];

const categoryLabels = new Map([
  ["RESIDENCES", "Residences"],
  ["OUTDOOR AIR CONDITIONING", "Outdoor Air Conditioning"],
  ["HOSPITAL", "Hospital"],
  ["PHARMA", "Pharma"],
  ["FUNCTION HALL", "Function Hall"],
  ["SUPER MARKETS", "Super Markets"],
  ["SHOWROOMS", "Showrooms"],
  ["OFFICES", "Offices"],
  ["CO WORKING SPACES", "Co-working Spaces"],
  ["FACTORIES", "Factories"],
  ["HOTELS", "Hotels"],
  ["EDUCATIONAL INSTITUTES", "Educational Institutes"],
]);

const logoNameOverrides = new Map([
  ["platina hotel", "The Platinum Hotel"],
  ["kingdom pub", "Kingdome Klub and Kitchen"],
  ["hotel alexandria", "Alexander Luxury Hotel"],
  ["gvk bio", "Aragen Life Sciences (formerly GVK Bio)"],
  ["dr reddy labs", "Dr Reddy's Labs"],
]);

const logoLookupAliases = new Map([
  ["dr reddy labs", "dr reddys labs"],
  ["dr reddy s labs", "dr reddys labs"],
]);

const clientNameOverrides = new Map([
  ["suvarna durga constructions corporate nanakramguda", "Suvarna Durga Constructions"],
]);

async function main() {
  await syncSourceLogos();

  const csv = fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
  const csvRows = parseCsv(csv);
  const headers = csvRows.shift() ?? [];
  const logoBySite = new Map<string, Record<string, string>>();

  for (const values of csvRows) {
    const record = Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() ?? ""]));
    const site = record["Site (as in sheet)"] ?? "";
    if (!site) continue;
    logoBySite.set(logoLookupKey(site), record);
    logoBySite.set(logoLookupKey(site.split(",")[0]), record);
  }

  const workbook = XLSX.readFile(xlsxPath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const sheetRows = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, { defval: "", header: 1 });
  const grouped = new Map(categoryOrder.map((category) => [category, [] as Client[]]));
  let leftCategory = "";
  let rightCategory = "";

  for (const row of sheetRows) {
    if (typeof row[0] === "string" && row[0].trim()) leftCategory = normalizeCategory(row[0]);
    if (typeof row[4] === "string" && row[4].trim()) rightCategory = normalizeCategory(row[4]);

    addRecord(leftCategory, String(row[1] ?? "").trim());
    addRecord(rightCategory, String(row[5] ?? "").trim());
  }

  const clients = categoryOrder.flatMap((category) => grouped.get(category) ?? []);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(clients, null, 2) + "\n", "utf8");
  console.log(`Generated ${clients.length} clients in ${path.relative(root, outPath)}`);

  function addRecord(category: string, site: string) {
    if (!category || !site) return;
    const csvRow = logoBySite.get(logoLookupKey(site)) ?? logoBySite.get(logoLookupKey(site.split(",")[0]));
    const siteText = fixTypos(site);
    const comma = siteText.indexOf(",");
    let sourceName = (comma >= 0 ? siteText.slice(0, comma) : siteText).trim().replace(/[.,;]+$/, "");
    let locationText = comma >= 0 ? siteText.slice(comma + 1).trim() : "";
    const hyphenLocation = sourceName.match(/^(.+?)\s+-\s+([A-Z][A-Z\s]+)$/);
    if (!locationText && hyphenLocation) {
      sourceName = hyphenLocation[1].trim();
      locationText = hyphenLocation[2].trim();
    }
    const nameKey = normalize(sourceName);
    const fullNameKey = normalize(siteText);
    const logoField = csvRow?.["Logo file(s)"] ?? "";
    const logoCandidate = logoField
      .split(";")
      .map((item) => item.trim())
      .find((item) => item && !item.includes("(white)") && fs.existsSync(path.join(publicLogosPath, item.replace(/\.png$/i, ".webp"))));
    const name = logoNameOverrides.get(nameKey) ?? clientNameOverrides.get(fullNameKey) ?? titleCase(sourceName);
    grouped.get(category)?.push({
      name,
      location: titleCase(fixTypos(locationText)),
      category,
      logo: logoCandidate ? logoCandidate.replace(/\.png$/i, ".webp") : null,
    });
  }
}

async function syncSourceLogos() {
  for (const sourcePath of findFiles(sourceLogosPath, ".png")) {
    const relative = path.relative(sourceLogosPath, sourcePath);
    if (path.dirname(relative) === ".") continue;
    const targetPng = path.join(publicLogosPath, relative);
    const targetWebp = targetPng.replace(/\.png$/i, ".webp");
    fs.mkdirSync(path.dirname(targetPng), { recursive: true });
    if (!fs.existsSync(targetPng)) fs.copyFileSync(sourcePath, targetPng);
    if (!fs.existsSync(targetWebp)) {
      await sharp(sourcePath).webp({ quality: 90 }).toFile(targetWebp);
    }
  }
}

function findFiles(directory: string, extension: string): string[] {
  if (!fs.existsSync(directory)) throw new Error(`Missing logo source directory: ${directory}`);
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return findFiles(fullPath, extension);
    return entry.isFile() && path.extname(entry.name).toLowerCase() === extension ? [fullPath] : [];
  });
}

function normalizeCategory(value: string): string {
  const key = normalize(value).toUpperCase();
  const category = categoryLabels.get(key);
  if (!category) throw new Error(`Unrecognized client category in workbook: ${value}`);
  return category;
}

function fixTypos(value: string): string {
  return value
    .replace(/SPEICALITY/gi, "Speciality")
    .replace(/CORPORTE/gi, "Corporate")
    .replace(/MARKTETS/gi, "Markets")
    .replace(/BANJARAHILLS|BANAJRAHILLS/gi, "Banjara Hills")
    .replace(/MARKETTING/gi, "Marketing")
    .replace(/ANANATHPUR/gi, "Anantapur")
    .replace(/ANANTHAPUR/gi, "Anantapur")
    .replace(/JUBILEEHILLS/gi, "Jubilee Hills")
    .replace(/COHART/gi, "Cohort")
    .replace(/DR GVS RAU/gi, "Dr GVS Rao");
}

function titleCase(value: string): string {
  const titled = value.toLowerCase().replace(/(^|[\s/-])([a-z])/g, (_, boundary: string, letter: string) => boundary + letter.toUpperCase());
  return titled
    .replace(/\bAtpl\b/g, "ATPL")
    .replace(/\bItc\b/g, "ITC")
    .replace(/\bGmp\b/g, "GMP")
    .replace(/\bGvs\b/g, "GVS")
    .replace(/\bKims\b/g, "KIMS")
    .replace(/\bKia\b/g, "KIA")
    .replace(/\bNit\b/g, "NIT")
    .replace(/\bBkc\b/g, "BKC")
    .replace(/\bPnr\b/g, "PNR")
    .replace(/\bLbrce\b/g, "LBRCE")
    .replace(/\bKphb\b/g, "KPHB")
    .replace(/\bIvf\b/g, "IVF")
    .replace(/\bEnt\b/g, "ENT")
    .replace(/\bAmc\b/g, "AMC")
    .replace(/\bYp\b/g, "YP")
    .replace(/\bBn\b/g, "BN")
    .replace(/\bSr\b/g, "SR")
    .replace(/\bYs\b/g, "YS");
}

function normalize(value: string): string {
  return fixTypos(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function logoLookupKey(value: string): string {
  const key = normalize(value);
  return logoLookupAliases.get(key) ?? key;
}

function parseCsv(input: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"' && quoted && input[i + 1] === '"') {
      field += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((value) => value.length)) result.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  row.push(field);
  if (row.some((value) => value.length)) result.push(row);
  return result;
}

main().catch((error: unknown) => {
  console.error("Unable to rebuild client data:", error);
  process.exitCode = 1;
});
