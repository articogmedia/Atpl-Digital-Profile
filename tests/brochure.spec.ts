import { mkdirSync } from "node:fs";
import { test, expect } from "@playwright/test";
import clients from "../data/clients.json";

const pageCount = 25;
const screenshotsDirectory = "test-results/screenshots";
function expectedCounter(pageNumber: number, singlePage: boolean) {
  if (singlePage || pageNumber === 1) return `${pageNumber} / ${pageCount}`;
  const first = pageNumber % 2 === 0 ? pageNumber : pageNumber - 1;
  return `${first}–${Math.min(first + 1, pageCount)} / ${pageCount}`;
}

const viewports = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
  { name: "360x740", width: 360, height: 740 },
];

mkdirSync(screenshotsDirectory, { recursive: true });

for (const viewport of viewports) {
  test.describe(viewport.name, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test(`all ${pageCount} pages fit the fixed canvas`, async ({ page }) => {
      test.setTimeout(240_000);
      const consoleErrors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") consoleErrors.push(message.text());
      });

      await page.goto("/#page-1");
      await page.waitForTimeout(1000);
      await expect(page.locator(".brochure-page")).toHaveCount(pageCount);

      const isMobile = viewport.width <= 700;
      if (isMobile) {
        await expect(page.locator(".atpl-flipbook")).toBeVisible();
        await page.getByRole("button", { name: "Reading" }).click();
        await expect(page.locator(".reading-view")).toBeVisible();
        const readingCanvas = await page.locator('[data-page-number="1"] .page-canvas').evaluate((element) => {
          const canvas = element as HTMLElement;
          return {
            width: canvas.getBoundingClientRect().width,
            cssWidth: getComputedStyle(canvas).width,
            transform: getComputedStyle(canvas).transform,
            footerPosition: getComputedStyle(canvas.querySelector("footer")!).position,
          };
        });
        expect(readingCanvas.width).toBeLessThan(520);
        expect(readingCanvas.transform).toBe("none");
        expect(readingCanvas.footerPosition).toBe("static");
        await page.getByRole("button", { name: "Flipbook" }).click();
        await expect(page.locator(".atpl-flipbook")).toBeVisible();
      } else {
        await expect(page.locator(".mobile-view-toggle")).toBeHidden();
        await expect(page.locator(".mobile-menu-button")).toBeHidden();
      }

      if (!(await page.evaluate(() => document.fullscreenEnabled))) {
        await expect(page.locator(".fullscreen-button")).toBeHidden();
      }

      const failures: string[] = [];
      const singlePage = viewport.width <= 700
        || (viewport.width <= 900 && viewport.height > viewport.width);
      for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
        if (pageNumber > 1) {
          await page.evaluate((number) => {
            window.location.hash = `#page-${number}`;
          }, pageNumber);
        }
        await expect(page.locator(".page-controls span")).toHaveText(expectedCounter(pageNumber, singlePage));
        await page.waitForTimeout(760);

        const measurements = await page.locator(`[data-page-number="${pageNumber}"]`).evaluate(async (articleElement) => {
          const article = articleElement as HTMLElement;
          const canvas = article.querySelector<HTMLElement>(".page-canvas")!;
          const inner = article.querySelector<HTMLElement>(".page-inner")!;
          const footer = article.querySelector<HTMLElement>("[data-page-footer]")!;
          const canvasRect = canvas.getBoundingClientRect();
          const scale = Number.parseFloat(getComputedStyle(canvas).getPropertyValue("--page-scale")) || 1;
          const imageResults = await Promise.all([...article.querySelectorAll<HTMLImageElement>("img")].map(async (image) => {
            try {
              await image.decode();
            } catch {
              return { alt: image.alt, complete: image.complete, naturalWidth: image.naturalWidth };
            }
            return { alt: image.alt, complete: image.complete, naturalWidth: image.naturalWidth };
          }));
          const content = [...inner.querySelectorAll<HTMLElement>("*")]
            .filter((element) => !element.closest("[data-page-footer]"))
            .map((element) => ({
              name: element.className.toString() || element.tagName,
              bottom: (element.getBoundingClientRect().bottom - canvasRect.top) / scale,
            }));
          const bodyText = inner.innerText;
          const overflowElements = content.filter(({ bottom }) => bottom > 632.5);
          const canvasRectAfter = canvas.getBoundingClientRect();
          const articleRect = article.getBoundingClientRect();
          return {
            scale,
            overflowElements,
            scrollHeight: inner.scrollHeight,
            clientHeight: inner.clientHeight,
            imageResults,
            forbiddenText: /\b(supplied|PDF|TODO|Not specified)\b/i.test(bodyText),
            horizontalPageOverflow: canvasRectAfter.left < articleRect.left - 1
              || canvasRectAfter.right > articleRect.right + 1,
          };
        });

        if (measurements.overflowElements.length) {
          const largest = Math.max(...measurements.overflowElements.map(({ bottom }) => bottom));
          failures.push(`page ${pageNumber}: canvas content bottom ${largest.toFixed(1)}px > 632px`);
        }
        if (measurements.scrollHeight > measurements.clientHeight) {
          failures.push(`page ${pageNumber}: .page-inner scrollHeight ${measurements.scrollHeight}px > clientHeight ${measurements.clientHeight}px`);
        }
        const missingImages = measurements.imageResults.filter((image) => !image.complete || image.naturalWidth <= 0);
        if (missingImages.length) failures.push(`page ${pageNumber}: image(s) failed to load: ${missingImages.map(({ alt }) => alt || "(no alt)").join(", ")}`);
        if (measurements.forbiddenText) failures.push(`page ${pageNumber}: forbidden placeholder/source text`);
        if (measurements.horizontalPageOverflow) failures.push(`page ${pageNumber}: horizontal canvas overflow`);

        const documentOverflow = await page.evaluate(() =>
          document.documentElement.scrollWidth > document.documentElement.clientWidth
          || document.querySelector<HTMLElement>(".shell")!.scrollWidth > document.querySelector<HTMLElement>(".shell")!.clientWidth,
        );
        if (documentOverflow) failures.push(`page ${pageNumber}: horizontal document overflow`);

        const shouldCaptureEveryPage = viewport.name === "1440x900" || viewport.name === "390x844";
        const shouldCaptureRepresentative = [1, 6, 12, pageCount].includes(pageNumber);
        if (shouldCaptureEveryPage || shouldCaptureRepresentative) {
          await page.screenshot({
            path: `${screenshotsDirectory}/${viewport.name}-page-${String(pageNumber).padStart(2, "0")}.png`,
            fullPage: false,
          });
        }
      }

      if (viewport.width > 700) {
        for (const [label, pageNumber] of [
          ["cover", 1],
          ["middle spread", 13],
          ["last spread", 25],
        ] as const) {
          await page.goto(`/?alignment=${pageNumber}#page-${pageNumber}`);
          await expect(page.locator(".page-controls span")).toHaveText(expectedCounter(pageNumber, singlePage));
          await page.waitForTimeout(1000);
          const alignment = await page.evaluate(() => {
            const rects = [...document.querySelectorAll<HTMLElement>(".stf__item")]
              .filter((element) => getComputedStyle(element).display !== "none")
              .map((element) => element.getBoundingClientRect())
              .filter((rect) => rect.width > 1 && rect.height > 1);
            if (!rects.length) throw new Error("No visible flipbook pages found");
            const left = Math.min(...rects.map((rect) => rect.left));
            const right = Math.max(...rects.map((rect) => rect.right));
            const controls = document.querySelector(".page-controls")!.getBoundingClientRect();
            return {
              visibleBookCenter: (left + right) / 2,
              controlsCenter: (controls.left + controls.right) / 2,
            };
          });
          const difference = Math.abs(alignment.visibleBookCenter - alignment.controlsCenter);
          if (difference > 2) failures.push(`${label}: controls center differs from visible book by ${difference.toFixed(1)}px`);
        }
      }

      expect(failures, `${viewport.name} page and alignment failures`).toEqual([]);
      expect(consoleErrors, `${viewport.name} console errors`).toEqual([]);
    });
  });
}

test("one touch tap advances exactly one page in the mobile flipbook", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  await page.goto("/#page-1");
  await expect(page.locator(".atpl-flipbook")).toBeVisible();

  const bounds = await page.locator(".flipbook-positioner").boundingBox();
  expect(bounds).not.toBeNull();
  await page.touchscreen.tap(bounds!.x + bounds!.width * 0.75, bounds!.y + bounds!.height / 2);
  await expect(page.locator(".page-controls span")).toHaveText(`2 / ${pageCount}`);
  await context.close();
});

test("one mouse click advances exactly one page in the laptop flipbook", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#page-1");
  await expect(page.locator(".atpl-flipbook")).toBeVisible();

  const bounds = await page.locator(".flipbook-positioner").boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.click(bounds!.x + bounds!.width * 0.75, bounds!.y + bounds!.height / 2);
  await expect(page.locator(".page-controls span")).toHaveText(`2–3 / ${pageCount}`);
});

test("page navigation selects each page and advances by spread on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#page-1");

  const navigation = page.getByRole("navigation", { name: "Brochure pages" });
  await expect(navigation.locator(".navigation-page-number")).toHaveCount(pageCount);
  await expect(navigation.getByRole("heading")).toHaveText(["Company", "Products", "Clients", "Get in touch"]);
  const selectedRightPage = navigation.getByRole("button", { name: "05 Our installation process" });
  await selectedRightPage.click();
  await expect(selectedRightPage).toHaveAttribute("aria-current", "page");
  await expect(page).toHaveURL(/#page-5$/);
  await expect(page.locator(".page-controls span")).toHaveText(`4–5 / ${pageCount}`);

  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator(".page-controls span")).toHaveText(`6–7 / ${pageCount}`);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".page-controls span")).toHaveText(`4–5 / ${pageCount}`);

  await expect(navigation.getByRole("button", { name: "14 Hospital (1)" })).toBeVisible();
  await expect(navigation.getByRole("button", { name: "15 Hospital (2)" })).toBeVisible();
});

test("mobile flipbook and reading mode continue one page at a time", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#page-1");
  await expect(page.locator(".atpl-flipbook")).toBeVisible();

  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator(".page-controls span")).toHaveText(`2 / ${pageCount}`);
  await page.getByRole("button", { name: "Reading" }).click();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator(".page-controls span")).toHaveText(`3 / ${pageCount}`);
});

test("all clients appear in their original group grids with supplied logos or text tiles", async ({ page }) => {
  await page.goto("/#page-12");
  await page.waitForTimeout(1000);

  const expectedLogoClients = clients.filter((client) => client.logo);
  const cards = await page.locator(".client-card").evaluateAll((elements) =>
    elements.map((element) => {
      const card = element as HTMLElement;
      return {
        name: card.querySelector("b")?.textContent?.trim() ?? "",
        location: card.querySelector("small")?.textContent?.trim() ?? "",
        textTile: Boolean(card.querySelector(".client-logo-text")),
      };
    }),
  );
  expect(cards).toHaveLength(clients.length);
  expect(cards.map(({ name, location }) => ({ name, location }))).toEqual(clients.map(({ name, location }) => ({ name, location })));
  expect(cards.filter((card) => card.textTile)).toHaveLength(clients.filter((client) => !client.logo).length);
  expect(await page.locator(".client-grid-page").count()).toBe(13);

  const pageGroups = await page.locator(".client-grid-page").evaluateAll((pages) =>
    pages.map((item) => ({
      category: item.querySelector(".page-heading em")?.textContent?.trim() ?? "",
      clients: item.querySelectorAll(".client-card").length,
    })),
  );
  expect(pageGroups.map(({ category }) => category)).toEqual([
    "Residences",
    "Outdoor Air Conditioning",
    "Hospital",
    "Hospital (continued)",
    "Pharma",
    "Function Hall",
    "Super Markets",
    "Showrooms",
    "Offices",
    "Co-working Spaces",
    "Factories",
    "Hotels",
    "Educational Institutes",
  ]);
  expect(pageGroups.every(({ clients: count }) => count <= 12)).toBe(true);

  const loadedLogos = await page.locator(".client-card img").evaluateAll(async (elements) => {
    const images = elements as HTMLImageElement[];
    await Promise.all(images.map((image) => image.decode()));
    return images.map((image) => ({ alt: image.alt, complete: image.complete, loaded: image.naturalWidth > 0 }));
  });
  expect(loadedLogos).toHaveLength(expectedLogoClients.length);
  expect(loadedLogos.every((image) => image.complete && image.loaded && image.alt.length > 0)).toBe(true);

  const outdoorReferences = await page.locator(".client-grid-page").filter({ has: page.getByText("Outdoor Air Conditioning", { exact: true }) }).locator(".client-card b").allTextContents();
  expect(outdoorReferences).toEqual([
    "Akkineni Nagarjuna Residence",
    "Ram Charan Farm House",
    "Sandeep",
    "Fahad Fazil Residence",
  ]);

  expect(await page.locator(".product-page").count()).toBe(5);
  for (let productPage = 6; productPage <= 10; productPage++) {
    await page.evaluate((number) => { window.location.hash = `#page-${number}`; }, productPage);
    await page.waitForTimeout(700);
    expect(await page.locator(".product-page h3").filter({ hasText: "How it works" }).count()).toBe(5);
    expect(await page.locator(".product-page").getByText("Capacity", { exact: true }).count()).toBe(3);
    expect(await page.locator(".product-page").getByText("Ideal for", { exact: true }).count()).toBe(5);
    expect(await page.locator(".product-page h3").filter({ hasText: "Key Strengths" }).count()).toBe(5);
  }
});

test("pre-built PDF is available", async ({ request }) => {
  const response = await request.get("/atpl-digital-profile.pdf");
  expect(response.ok()).toBeTruthy();
});
