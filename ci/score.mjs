// Score this repository's component files on the Dextractor grid and compare
// with baseline.json. Run from a checkout of the demo repo with a Dextractor
// checkout at $DEXTRACTOR_DIR (default /tmp/dextractor) and its engine running
// on $DEX_ENGINE (default http://127.0.0.1:4317).
//
//   node ci/score.mjs            prints a Markdown table and writes comment.md
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dex = process.env.DEXTRACTOR_DIR ?? "/tmp/dextractor";
const E = process.env.DEX_ENGINE ?? "http://127.0.0.1:4317";
const repo = process.cwd();
const LIB = join(dex, "app/src/generated/library");

const tool = async (name, input = {}) => {
  const res = await fetch(`${E}/tool/${name}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
  const j = await res.json();
  if (!j.ok) throw new Error(`${name}: ${j.error}`);
  return j.result;
};

// The site the component is scored against: the locked reference A.
const REF = process.env.DEX_REF ?? "https://justinperea.com";
const SLUG = process.env.DEX_SLUG ?? "justinperea";

await tool("extract_source", { ref: REF, sourceId: SLUG });
await tool("build_system", { sources: [{ sourceId: SLUG }] });
await tool("generate_library");

// Mount this repository's adapter files into the library row they replace.
for (const name of ["Button"]) {
  const src = join(repo, "adapters/mantine", `${name}.tsx`);
  if (existsSync(src)) copyFileSync(src, join(LIB, name, "function.tsx"));
  const css = join(repo, "adapters/mantine", "look.module.css");
  if (existsSync(css)) copyFileSync(css, join(LIB, name, "look.module.css"));
}

// The engine reads look files when its pages start; ask it to reload.
const reload = await fetch(`${E}/reload`, { method: "POST" });
if (!reload.ok) throw new Error("engine reload failed");

const grid = await tool("run_grid");
const scores = Object.fromEntries(grid.tiles.map((t) => [t.id, t.score]));
const baseline = existsSync(join(repo, "baseline.json")) ? JSON.parse(readFileSync(join(repo, "baseline.json"), "utf8")) : {};

const rows = [];
let regressed = 0;
for (const id of Object.keys(scores).sort()) {
  const now = scores[id];
  const was = baseline[id];
  if (was === undefined) continue;
  if (now === was) continue;
  if (now > was) regressed++;
  rows.push(`| ${id} | ${was} | ${now} | ${now > was ? "worse" : "better"} |`);
}
const redNow = Object.values(scores).filter((s) => s > 0).length;
const redWas = Object.values(baseline).filter((s) => s > 0).length;
const md = [
  "## Dextractor score",
  "",
  `Scored \`adapters/mantine\` against ${REF}: **${redNow} tiles red** (baseline ${redWas}).`,
  "",
  rows.length ? ["| Tile | Baseline | This PR | |", "| --- | --- | --- | --- |", ...rows].join("\n") : "No tile changed against the baseline.",
  "",
  regressed ? `**${regressed} tile(s) got worse.**` : "No tile got worse.",
].join("\n");
writeFileSync(join(repo, "comment.md"), md + "\n");
console.log(md);
process.exitCode = regressed ? 1 : 0;
