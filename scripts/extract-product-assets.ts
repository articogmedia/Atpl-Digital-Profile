import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const root = process.cwd();
const pdfPath = path.join(root, "reference", "AIR TRENDZ PVT LTD PROFILE.pdf");
const outputDirectory = path.join(root, "public", "brochure-assets", "products");

const assets = [
  { page: 2, width: 2259, height: 1506, name: "split-ac.webp" },
  { page: 3, width: 576, height: 576, name: "one-way-cassette-ac.webp" },
  { page: 3, width: 304, height: 310, name: "round-cassette-ac.webp" },
  { page: 4, width: 336, height: 336, name: "four-way-cassette-ac.webp" },
  { page: 4, width: 576, height: 576, name: "ductable-ac.webp" },
];

async function main() {
  if (!fs.existsSync(pdfPath)) throw new Error(`Missing product source PDF: ${pdfPath}`);
  fs.mkdirSync(outputDirectory, { recursive: true });
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const document = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;

  for (const asset of assets) {
    const page = await document.getPage(asset.page);
    const text = await page.getTextContent();
    console.log(`Extracted PDF page ${asset.page} text: ${text.items.map((item) => "str" in item ? item.str : "").join(" ")}`);
    const operators = await page.getOperatorList();
    const matches: string[] = [];

    for (let index = 0; index < operators.fnArray.length; index++) {
      if (operators.fnArray[index] !== pdfjs.OPS.paintImageXObject) continue;
      const [objectId, width, height] = operators.argsArray[index] as [string, number, number];
      if (width === asset.width && height === asset.height) matches.push(objectId);
    }

    if (matches.length !== 1) {
      throw new Error(`Expected one ${asset.width}x${asset.height} image on PDF page ${asset.page}; found ${matches.length}`);
    }

    const image = await new Promise<{ width: number; height: number; data: Uint8ClampedArray }>((resolve) => {
      page.objs.get(matches[0], resolve);
    });
    const channels = image.data.length / (image.width * image.height);
    if (channels !== 3 && channels !== 4) throw new Error(`Unexpected pixel format for ${asset.name}: ${channels} channels`);

    await sharp(Buffer.from(image.data), {
      raw: { width: image.width, height: image.height, channels },
    }).webp({ quality: 90 }).toFile(path.join(outputDirectory, asset.name));
    console.log(`Wrote ${path.relative(root, path.join(outputDirectory, asset.name))} (${image.width}x${image.height})`);
  }
}

main().catch((error: unknown) => {
  console.error("Unable to extract product assets:", error);
  process.exitCode = 1;
});
