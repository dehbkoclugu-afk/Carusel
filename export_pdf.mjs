import { chromium } from "/opt/node22/lib/node_modules/playwright/index.mjs";
import { readFileSync, writeFileSync } from "fs";

const SLIDE_COUNT = 10;
const SIZE = 420;
const OUT = "/home/user/Carusel/bruksizm_carousel.pdf";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.setViewportSize({ width: SIZE, height: SIZE });
  await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });

  // Carousel'in yüklendiğini bekle
  await page.waitForSelector("div[style*='420']");

  // Her slayt için sadece kare carousel alanını screenshot al
  const screenshots = [];
  for (let i = 0; i < SLIDE_COUNT; i++) {
    // Doğrudan progress bar'dan ilgili dot'a tıkla (slayt seç)
    await page.evaluate((idx) => {
      // Progress bar içindeki div'lere tıkla
      const bars = document.querySelectorAll("div[style*='flex: 1']");
      if (bars[idx]) bars[idx].click();
    }, i);
    await page.waitForTimeout(120);

    const el = await page.$("div[style*='aspect-ratio']");
    const buf = await el.screenshot({ type: "png" });
    screenshots.push(buf);
    console.log(`✓ Slayt ${i + 1}/${SLIDE_COUNT}`);
  }

  await browser.close();

  // PDF oluştur: Her slayt bir A4 sayfasına sığdır, kare ortada
  const pdfPages = screenshots.map((png) => {
    const b64 = png.toString("base64");
    return `
<html>
<body style="margin:0;padding:0;background:#000;display:flex;align-items:center;justify-content:center;width:210mm;height:210mm;">
  <img src="data:image/png;base64,${b64}" style="width:210mm;height:210mm;display:block;" />
</body>
</html>`;
  });

  // Tek bir HTML dosyası oluştur, her sayfa için @page break
  const combined = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  @page { size: 210mm 210mm; margin: 0; }
  body { margin: 0; padding: 0; }
  .page {
    width: 210mm; height: 210mm;
    display: flex; align-items: center; justify-content: center;
    background: #000;
    page-break-after: always;
  }
  .page:last-child { page-break-after: auto; }
  img { width: 210mm; height: 210mm; display: block; }
</style>
</head>
<body>
${screenshots.map((png, i) => `
  <div class="page">
    <img src="data:image/png;base64,${png.toString("base64")}" />
  </div>
`).join("")}
</body>
</html>`;

  writeFileSync("/tmp/carousel_preview.html", combined);

  // Playwright ile HTML → PDF
  const browser2 = await chromium.launch();
  const pdfPage = await browser2.newPage();
  await pdfPage.setContent(combined, { waitUntil: "networkidle" });
  await pdfPage.pdf({
    path: OUT,
    width: "210mm",
    height: "210mm",
    printBackground: true,
  });
  await browser2.close();

  console.log(`\n✅ PDF oluşturuldu: ${OUT}`);
})();
