import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const output = join(root, "_site");
const exampleRoot = join(root, "examples");
const schema = JSON.parse(readFileSync(join(root, "schemas/robot_skill.schema.json"), "utf8"));

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(join(root, "site"), output, { recursive: true });

// Preserve existing /schema links and the canonical /schemas path in the JSON Schema ID.
for (const folder of ["schema", "schemas"]) {
  mkdirSync(join(output, folder), { recursive: true });
  cpSync(join(root, "schemas/robot_skill.schema.json"), join(output, folder, "robot_skill.schema.json"));
}

mkdirSync(join(output, "docs"), { recursive: true });
for (const file of readdirSync(join(root, "docs")).filter((name) => name.endsWith(".md"))) {
  cpSync(join(root, "docs", file), join(output, "docs", file));
}
cpSync(join(root, "ROADMAP.md"), join(output, "ROADMAP.md"));
cpSync(join(root, "CHANGELOG.md"), join(output, "CHANGELOG.md"));

const examples = readdirSync(exampleRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .filter((entry) => existsSync(join(exampleRoot, entry.name, "robot_skill.yaml")))
  .map((entry) => {
    const slug = entry.name;
    const sourcePath = join(exampleRoot, slug, "robot_skill.yaml");
    const raw = readFileSync(sourcePath, "utf8");
    const manifest = parseYaml(raw);
    const reference = manifest.package?.type !== "template" && Boolean(manifest.source?.url && manifest.source?.commit);

    const evidence = [
      ["Metadata", manifest.metadata_review],
      ["Simulation", manifest.simulation_support],
      ["Hardware", manifest.hardware_tested],
    ].flatMap(([axis, declaration]) => (declaration?.evidence ?? []).map(({ type, url }) => {
      const parsed = new URL(url);
      const filename = parsed.pathname.split("/").filter(Boolean).at(-1);
      const label = type === "commit" ? "commit" : filename || parsed.hostname;
      return { axis, url, label };
    }));

    mkdirSync(join(output, "examples", slug), { recursive: true });
    cpSync(sourcePath, join(output, "examples", slug, "robot_skill.yaml"));

    return {
      slug,
      kind: reference ? "upstream_reference" : "illustrative_template",
      name: manifest.name,
      summary: manifest.summary,
      what_it_does: manifest.what_it_does,
      package_type: manifest.package?.type,
      task_categories: manifest.task?.categories ?? [],
      schema_version: manifest.schema_version,
      success_criterion: manifest.success_criterion ?? null,
      contact_rich: manifest.task?.contact_rich ?? false,
      robots: manifest.compatibility?.robots ?? [],
      grippers: manifest.compatibility?.grippers ?? [],
      sensors: manifest.compatibility?.sensors ?? [],
      runtimes: manifest.compatibility?.runtimes ?? [],
      simulation_supported: manifest.simulation_support?.supported ?? null,
      simulation_status: manifest.simulation_support?.status ?? "not declared",
      hardware_status: manifest.hardware_tested?.status ?? "not declared",
      metadata_review_level: manifest.metadata_review?.level,
      evidence,
      evidence_count: evidence.length,
      risk_grade: manifest.safety?.risk_grade ?? "not declared",
      quickstart_mode: manifest.quickstart?.mode ?? "not declared",
      source_url: manifest.source?.url,
      source_commit: manifest.source?.commit,
      limitations: manifest.known_limitations ?? [],
      out_of_scope: manifest.out_of_scope_use ?? [],
      raw,
    };
  })
  .sort((left, right) => {
    const kindOrder = { upstream_reference: 0, illustrative_template: 1 };
    return kindOrder[left.kind] - kindOrder[right.kind] || left.name.localeCompare(right.name);
  });

mkdirSync(join(output, "data"), { recursive: true });
writeFileSync(
  join(output, "data/examples.json"),
  `${JSON.stringify({
    schema_version: schema.properties.schema_version.enum.at(-1),
    schema_field_count: Object.keys(schema.properties ?? {}).length,
    examples,
  }, null, 2)}\n`,
);
writeFileSync(join(output, ".nojekyll"), "\n");

// Catch broken downloads and README images before publishing to Pages.
const html = readFileSync(join(output, "index.html"), "utf8");
const scripts = ["app.js", "shell.js"].map((file) => readFileSync(join(output, file), "utf8")).join("\n");
for (const file of [
  "exokern.svg", "favicon.png", "favicon.svg", "apple-touch-icon.png", "social-preview.png",
  "readme-light.png", "readme-dark.png", "styles.css", "signet.js", "fonts/Inter-Regular.woff2",
  "fonts/Inter-Medium.woff2", "fonts/Inter-LICENSE.txt", "schema/robot_skill.schema.json",
]) {
  if (!existsSync(join(output, file))) throw new Error(`Missing Pages asset: ${file}`);
}
for (const [, id] of scripts.matchAll(/document\.querySelector\("#([\w-]+)"\)/g)) {
  if (!html.includes(`id="${id}"`)) throw new Error(`Missing element on the page: ${id}`);
}
if (!html.includes('id="manifest-explorer"') || !examples.length) throw new Error("Missing manifest explorer");
for (const { slug, raw } of examples) {
  if (readFileSync(join(output, "examples", slug, "robot_skill.yaml"), "utf8") !== raw) {
    throw new Error(`Download does not match the displayed manifest: ${slug}`);
  }
}

process.stdout.write(`Built documentation with ${examples.length} manifests and ${Object.keys(schema.properties ?? {}).length} top-level schema fields.\n`);
