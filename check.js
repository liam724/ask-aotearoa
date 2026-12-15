import { services } from "./services.js";
const queue = [...services];
async function check() {
  while (queue.length) {
    const { id, url, hops = 0 } = queue.shift();
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(12000),
        redirect: "manual",
      });
      if (response.status >= 300 && response.status < 400) {
        const next = new URL(response.headers.get("location"), url);
        if (
          hops >= 4 ||
          next.protocol !== "https:" ||
          next.hostname.replace(/^www\./, "") !==
            new URL(url).hostname.replace(/^www\./, "")
        )
          throw Error("Review redirect to " + next.origin);
        console.log(id, "redirect");
        queue.push({ id, url: next.href, hops: hops + 1 });
        continue;
      }
      if ([403, 429].includes(response.status)) {
        console.warn(
          "::warning::Check manually " + id + " HTTP " + response.status,
        );
        continue;
      }
      if (!response.ok) throw Error("HTTP " + response.status);
      const html = await response.text();
      const title = html.match(/<title[^>]*>([^<]+)/i)?.[1]?.trim();
      if (!title) {
        console.warn("::warning::Check manually (no title) " + id);
        continue;
      }
      if (
        /not found|access denied|just a moment|request unsuccessful|page unavailable|^404/i.test(
          title,
        )
      )
        throw Error("Check manually: " + id);
      console.log(id, "reachable");
    } catch (error) {
      console.error(id, url, error.cause?.code || error.message);
      process.exitCode = 1;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, check));
