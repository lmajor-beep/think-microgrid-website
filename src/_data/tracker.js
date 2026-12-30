// Reads the live policy tracker when the site is built, so the front-page map
// matches it. If the tracker can't be reached, the last saved copy is used.
import fs from "node:fs";

const URL = "https://tracker.thinkmicrogrid.org/";
const CACHE = new globalThis.URL("./trackerCache.json", import.meta.url);

export default async function () {
  try {
    const res = await fetch(URL, { signal: AbortSignal.timeout(10000) });
    const match = (await res.text()).match(/var reportData=(\{.*?\});\r?\n/);
    const data = JSON.parse(match[1]);
    const states = [...new Set(data.updates.map((u) => u.state))].filter(Boolean).sort();
    if (!states.length) throw new Error("no states found");
    const out = { states, updates: data.updates.length, asOf: data.month_year };
    const text = JSON.stringify(out);
    if (!fs.existsSync(CACHE) || fs.readFileSync(CACHE, "utf8") !== text) fs.writeFileSync(CACHE, text);
    return out;
  } catch (err) {
    console.warn(`[tracker] using saved copy: ${err.message}`);
    return JSON.parse(fs.readFileSync(CACHE, "utf8"));
  }
}
