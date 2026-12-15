// Read public navigation metadata only. Never follow links from user input.
import { writeFile } from "node:fs/promises";
const origin = "https://www.govt.nz";
async function read(path) {
  const res = await fetch(origin + path, {
    redirect: "error", signal: AbortSignal.timeout(25000),
    headers: {"User-Agent":"AskAotearoaDirectory/0.2 (+https://github.com/liam724/ask-aotearoa)"}
  });
  if (!res.ok) throw Error(path + " HTTP " + res.status);
  return res.text();
}
const robots = await read("/robots.txt");
if (/html|incapsula/i.test(robots.slice(0,100))) throw Error("robots.txt unavailable");
console.log("Crawl guidance",robots.slice(0,1200).replaceAll(/[\r\n]/g," | "));
if (/^Disallow:\s*\/(?:\s*$|sitemap)/im.test(robots)) throw Error("Check robots.txt manually");
const xml = await read("/sitemap.xml");
if (!xml.includes("<urlset")) throw Error("No URL set. Review publisher index.");
const pages = new Set();
for (const [,link] of xml.matchAll(/<loc>\s*(https:\/\/www\.govt\.nz\/browse\/[a-z0-9/-]+)\s*<\/loc>/g)) {
  const path = new URL(link).pathname.slice(8).replace(/\/$/,"");
  if (path.split("/").length >= 3 && path.length < 280) pages.add(path);
}
if (pages.size < 100) throw Error("Incomplete index: "+pages.size);
console.log("Found",pages.size,"Govt.nz guides");
await writeFile("guides.json",JSON.stringify([...pages].sort(),null,2)+"\n");
