const elements = {
  schemaStat: document.querySelector("#schema-stat"),
  fieldStat: document.querySelector("#field-stat"),
  exampleStat: document.querySelector("#example-stat"),
  list: document.querySelector("#example-list"),
  kind: document.querySelector("#card-kind"),
  metadataReview: document.querySelector("#card-metadata-review"),
  name: document.querySelector("#card-name"),
  summary: document.querySelector("#card-summary"),
  action: document.querySelector("#card-action"),
  package: document.querySelector("#card-package"),
  target: document.querySelector("#card-target"),
  runtime: document.querySelector("#card-runtime"),
  hardware: document.querySelector("#card-hardware"),
  simulation: document.querySelector("#card-simulation"),
  risk: document.querySelector("#card-risk"),
  evidence: document.querySelector("#card-evidence"),
  limitations: document.querySelector("#card-limitations"),
  outOfScope: document.querySelector("#card-out-of-scope"),
  source: document.querySelector("#card-source"),
  driver: document.querySelector("#card-driver"),
  yaml: document.querySelector("#card-yaml"),
  raw: document.querySelector("#card-raw"),
  copy: document.querySelector("#copy-command"),
  command: document.querySelector("#quickstart-command"),
};

let examples = [];
let selectedIndex = 0;

function resolvedTheme(preference) {
  return preference === "system"
    ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : preference;
}

function applyTheme(preference) {
  const theme = resolvedTheme(preference);
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = preference;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#171713" : "#f7f7f4");
  document.querySelectorAll("[data-theme-option]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeOption === preference));
  });
}

function words(value) {
  return String(value ?? "not declared").replaceAll("_", " ");
}

function targetLabel(example) {
  const robots = example.robots.flatMap((robot) => robot.models ?? []);
  const sensors = example.sensors.flatMap((sensor) => sensor.models ?? []);
  const targets = [...robots, ...sensors].map(words);
  return targets.length ? targets.join(", ") : "not hardware-specific";
}

function replaceList(element, items) {
  const nodes = items.length ? items : ["None declared"];
  element.replaceChildren(...nodes.map((item) => {
    const node = document.createElement("li");
    node.textContent = item;
    return node;
  }));
}

const driverQueries = new Map([
  ["universal-robots-ros2-driver", "UR5e"],
  ["realsense-ros2-camera", "RealSense"],
]);

function showEvidence(items) {
  const container = elements.evidence;
  if (!items.length) {
    container.textContent = "No links declared";
    return;
  }
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = `${items.length} source ${items.length === 1 ? "link" : "links"}`;
  details.append(summary);
  for (const item of items) {
    const link = document.createElement("a");
    link.href = item.url;
    link.textContent = `${item.axis} · ${item.label} ↗`;
    link.target = "_blank";
    link.rel = "noreferrer";
    details.append(link);
  }
  container.replaceChildren(details);
}

function renderCard(index, updateUrl = true) {
  selectedIndex = index;
  const example = examples[index];
  if (!example) return;

  document.querySelectorAll(".example-button").forEach((button, buttonIndex) => {
    button.setAttribute("aria-selected", String(buttonIndex === index));
    button.tabIndex = buttonIndex === index ? 0 : -1;
  });

  elements.kind.textContent = words(example.kind);
  elements.metadataReview.textContent = words(example.metadata_review_level);
  elements.name.textContent = example.name;
  elements.summary.textContent = example.summary;
  elements.action.textContent = example.what_it_does;
  elements.package.textContent = words(example.package_type);
  elements.target.textContent = targetLabel(example);
  elements.runtime.textContent = example.runtimes.map(words).join(", ") || "not declared";
  elements.hardware.textContent = words(example.hardware_status);
  elements.simulation.textContent = words(example.simulation_status);
  elements.risk.textContent = words(example.risk_grade);
  showEvidence(example.evidence);
  replaceList(elements.limitations, example.limitations);
  replaceList(elements.outOfScope, example.out_of_scope);
  elements.source.hidden = !example.source_url;
  if (example.source_url) {
    const pinned = example.source_commit && /^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(example.source_url);
    elements.source.href = pinned ? `${example.source_url}/tree/${example.source_commit}` : example.source_url;
    elements.source.textContent = pinned ? "Reviewed revision ↗" : "Open source ↗";
  }
  const driver = driverQueries.get(example.slug);
  elements.driver.hidden = !driver;
  if (driver) {
    elements.driver.href = `https://exokern.github.io/awesome-ros2-robot-drivers/?q=${encodeURIComponent(driver)}#directory`;
  } else {
    elements.driver.removeAttribute("href");
  }
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("example", example.slug);
    url.hash = "manifest-explorer";
    history.replaceState(null, "", url);
  }
  elements.yaml.href = `examples/${example.slug}/robot_skill.yaml`;
  elements.raw.textContent = example.raw;
}

function renderList() {
  const fragment = document.createDocumentFragment();
  examples.forEach((example, index) => {
    const button = document.createElement("button");
    button.className = "example-button";
    button.type = "button";
    button.role = "option";
    button.dataset.index = String(index);
    button.setAttribute("aria-selected", String(index === 0));
    button.tabIndex = index === 0 ? 0 : -1;

    const kind = document.createElement("span");
    kind.textContent = words(example.kind);
    const name = document.createElement("strong");
    name.textContent = example.name;
    button.append(kind, name);
    button.addEventListener("click", () => renderCard(index));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Home") selectedIndex = 0;
      if (event.key === "End") selectedIndex = examples.length - 1;
      if (event.key === "ArrowDown") selectedIndex = (selectedIndex + 1) % examples.length;
      if (event.key === "ArrowUp") selectedIndex = (selectedIndex - 1 + examples.length) % examples.length;
      renderCard(selectedIndex);
      document.querySelector(`.example-button[data-index="${selectedIndex}"]`)?.focus();
    });
    fragment.append(button);
  });
  elements.list.replaceChildren(fragment);
  elements.list.setAttribute("aria-busy", "false");
}

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(elements.command.textContent);
    elements.copy.textContent = "Copied";
    window.setTimeout(() => { elements.copy.textContent = "Copy"; }, 1600);
  } catch {
    elements.copy.textContent = "Select text";
  }
}

async function start() {
  try {
    const response = await fetch("data/examples.json");
    if (!response.ok) throw new Error(`Manifest request failed with HTTP ${response.status}`);
    const data = await response.json();
    examples = data.examples;
    elements.schemaStat.textContent = data.schema_version;
    elements.fieldStat.textContent = String(data.schema_field_count);
    elements.exampleStat.textContent = String(examples.length);
    renderList();
    const slug = new URLSearchParams(location.search).get("example");
    const match = examples.findIndex((example) => example.slug === slug);
    renderCard(match < 0 ? 0 : match, false);
  } catch (error) {
    console.error(error);
    elements.list.setAttribute("aria-busy", "false");
    const message = document.createElement("p");
    message.textContent = "The example manifests could not be loaded. Use the GitHub repository while the explorer is unavailable.";
    elements.list.replaceChildren(message);
  }
}

elements.copy.addEventListener("click", copyCommand);
document.querySelectorAll("[data-theme-option]").forEach((button) => {
  button.addEventListener("click", () => {
    const preference = button.dataset.themeOption;
    try {
      window.localStorage.setItem("exokern-theme", preference);
    } catch {
      // Keep the selection in this document when the browser blocks persistence.
    }
    applyTheme(preference);
  });
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (document.documentElement.dataset.themePreference === "system") applyTheme("system");
});
applyTheme(document.documentElement.dataset.themePreference || "system");
start();
