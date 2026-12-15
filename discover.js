// Public guide paths only. No page text is stored. Never follow user input.
import { writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
const origin = "https://www.govt.nz";
async function read(path) {
  const res = await fetch(origin + path, {
    redirect: "manual", signal: AbortSignal.timeout(25000),
    headers: {"User-Agent":"AskAotearoaDirectory/0.2 (+https://github.com/liam724/ask-aotearoa)"}
  });
  if (res.status === 404 || (path.startsWith('/browse/') && [301,302].includes(res.status))) return "";
  if (!res.ok) throw Error(path + " HTTP " + res.status);
  return res.text();
}
const robots = await read("/robots.txt");
if (/html|incapsula/i.test(robots.slice(0,100))) throw Error("robots.txt unavailable");
if (/^Disallow:[ \t]*\/(?:[ \t]*$|sitemap|browse)/im.test(robots)) throw Error("Check robots.txt manually");
const pages = new Set();
function extract(body) {
  for (const [,path] of body.matchAll(/(?:<loc>\s*|href=["'])(?:https:\/\/www\.govt\.nz)?\/?browse\/([a-z0-9-]+(?:\/[a-z0-9-]+)*)\/?(?:["']|<\/loc>)/gi)) {
    if (path.length < 280) pages.add(path);
  }
}
extract(await read("/sitemap.xml"));
if (pages.size < 100) {
  extract(await read("/"));
  const categories=[...pages].filter(p=>!p.includes("/")).slice(0,25);
  console.log("Reading",categories.length,"public category pages");
  for (const category of categories) {
    await wait(1100);
    extract(await read("/browse/"+category+"/"));
  }
}
if (pages.size < 100) throw Error("Incomplete index: "+pages.size);
console.log("Found",pages.size,"Govt.nz guides and topics");
await writeFile("guides.json",JSON.stringify([...pages].sort(),null,2)+"\n");
