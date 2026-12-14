import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const ASSETS_DIR = path.join(DIST_DIR, "assets");

const BUDGETS = {
  totalJsGzipKb: 220,
  entryJsGzipKb: 140,
  totalCssGzipKb: 45,
  htmlGzipKb: 12,
};

function gzipSize(filePath) {
  const buf = fs.readFileSync(filePath);
  return zlib.gzipSync(buf, { level: 9 }).length;
}

if (!fs.existsSync(DIST_DIR) || !fs.existsSync(ASSETS_DIR)) {
  console.error("dist/ klasörü bulunamadı. Önce `npm run build` çalıştırın.");
  process.exit(1);
}

const files = fs.readdirSync(ASSETS_DIR);
let totalJsGzip = 0;
let entryJsGzip = 0;
let totalCssGzip = 0;

const report = [];

for (const file of files) {
  const full = path.join(ASSETS_DIR, file);
  const rawKb = fs.statSync(full).size / 1024;
  const gz = gzipSize(full);
  const gzKb = gz / 1024;

  if (file.endsWith(".js")) {
    totalJsGzip += gz;
    if (file.startsWith("index-")) {
      entryJsGzip += gz;
    }
    report.push({ file, rawKb, gzKb, type: "JS" });
  } else if (file.endsWith(".css")) {
    totalCssGzip += gz;
    report.push({ file, rawKb, gzKb, type: "CSS" });
  }
}

const htmlPath = path.join(DIST_DIR, "index.html");
const htmlGzipKb = fs.existsSync(htmlPath) ? gzipSize(htmlPath) / 1024 : 0;

const totalJsGzipKb = totalJsGzip / 1024;
const entryJsGzipKb = entryJsGzip / 1024;
const totalCssGzipKb = totalCssGzip / 1024;

console.log("\nBozkırEdu CV Stüdyosu — Performans Bütçesi Raporu\n");
for (const item of report.sort((a, b) => b.gzKb - a.gzKb)) {
  console.log(
    `  [${item.type.padEnd(3)}] ${item.file.padEnd(38)} raw ${item.rawKb.toFixed(1).padStart(6)} kB | gzip ${item.gzKb.toFixed(1).padStart(5)} kB`
  );
}

const checks = [
  { label: "Toplam JS (gzip)", value: totalJsGzipKb, limit: BUDGETS.totalJsGzipKb },
  { label: "Giriş JS (gzip)", value: entryJsGzipKb, limit: BUDGETS.entryJsGzipKb },
  { label: "Toplam CSS (gzip)", value: totalCssGzipKb, limit: BUDGETS.totalCssGzipKb },
  { label: "index.html (gzip)", value: htmlGzipKb, limit: BUDGETS.htmlGzipKb },
];

console.log("\nBütçe Kontrolü:");
let failed = false;
for (const c of checks) {
  const ok = c.value <= c.limit;
  if (!ok) failed = true;
  console.log(
    `  ${ok ? "PASS" : "FAIL"}  ${c.label.padEnd(20)} ${c.value.toFixed(2).padStart(6)} kB / ${c.limit} kB`
  );
}

const requiredPublic = ["robots.txt", "sitemap.xml", "manifest.webmanifest", "sw.js", "_headers"];
for (const req of requiredPublic) {
  const exists = fs.existsSync(path.join(DIST_DIR, req));
  if (!exists) {
    failed = true;
    console.log(`  FAIL  Eksik çıktı dosyası: dist/${req}`);
  }
}

if (failed) {
  console.error("\nPerformans veya dağıtım bütçesi aşıldı.\n");
  process.exit(1);
}

console.log("\nTüm performans ve dağıtım bütçeleri geçti.\n");
