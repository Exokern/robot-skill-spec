const themeButtons = document.querySelectorAll("[data-theme-option]");
const scheme = matchMedia("(prefers-color-scheme: dark)");

function applyTheme(choice) {
  const dark = choice === "system" ? scheme.matches : choice === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themePreference = choice;
  document.querySelector('meta[name="theme-color"]').content = dark ? "#171717" : "#ffffff";
  for (const button of themeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.themeOption === choice));
  }
}

for (const button of themeButtons) {
  button.addEventListener("click", () => {
    const choice = button.dataset.themeOption;
    applyTheme(choice);
    try {
      localStorage.setItem("exokern-theme", choice);
    } catch {
      // The selection still works for this page.
    }
  });
}
scheme.addEventListener("change", () => {
  if (document.documentElement.dataset.themePreference === "system") applyTheme("system");
});
applyTheme(document.documentElement.dataset.themePreference || "system");

const menu = document.querySelector(".menu-toggle");
const projects = document.querySelector("#projects");
function setMenu(open) {
  projects.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => {
  setMenu(!projects.classList.contains("is-open"));
  if (projects.classList.contains("is-open")) projects.querySelector("a").focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && projects.classList.contains("is-open")) {
    setMenu(false);
    menu.focus();
  }
});
for (const type of ["click", "focusin"]) {
  document.addEventListener(type, (event) => {
    if (!menu.contains(event.target) && !projects.contains(event.target)) setMenu(false);
  });
}
matchMedia("(min-width: 48rem)").addEventListener("change", () => setMenu(false));

function icon(id) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", `icon ${id}`);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}


const elements = {
  schemaStat: document.querySelector("#schema-stat"),
  select: document.querySelector("#example-select"),
  status: document.querySelector("#example-status"),
  card: document.querySelector("#skill-card"),
  list: document.querySelector("#example-list"),
  kind: document.querySelector("#card-kind"),
  metadataReview: document.querySelector("#card-metadata-review"),
  name: document.querySelector("#card-name"),
  summary: document.querySelector("#card-summary"),
  action: document.querySelector("#card-action"),
  package: document.querySelector("#card-package"),
  target: document.querySelector("#card-target"),
  runtime: document.querySelector("#card-runtime"),
  criterion: document.querySelector("#card-criterion"),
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

// Short navigation labels only. The manifest remains the source of each claim.
const labels = new Map([
  ["isaac-lab-franka-lift", "Isaac Lab · Franka lift"],
  ["franka-panda-example", "MoveIt 2 · Panda pick and place"],
  ["realsense-ros2-camera", "RealSense · D435 and D455"],
  ["ur5e-pick-place", "robosuite · UR5e pick and place"],
  ["universal-robots-ros2-driver", "Universal Robots · UR5e driver"],
  ["laundry-folding-research-policy", "Laundry folding"],
  ["ur10e-gear-insertion-template", "UR10e gear insertion"],
]);
const names = new Map([
  ["panda", "Franka Panda"], ["franka_hand", "Franka Hand"], ["ur5e", "UR5e"], ["ur10e", "UR10e"],
  ["2f_85", "Robotiq 2F-85"], ["2f_140", "Robotiq 2F-140"],
  ["realsense_d435", "RealSense D435"], ["realsense_d455", "RealSense D455"],
  ["agentview", "agentview camera"], ["overhead_rgb", "overhead RGB camera"],
  ["pytorch", "PyTorch"], ["ros2", "ROS 2"], ["mujoco", "MuJoCo"], ["moveit", "MoveIt"],
  ["isaac_lab", "Isaac Lab"], ["python_sdk", "Python SDK"],
  ["manifest_validated", "Validated"], ["ai_indexed", "AI indexed"], ["source_reported", "Reported upstream"],
]);
const driverQueries = new Map([
  ["universal-robots-ros2-driver", "UR5e"],
  ["realsense-ros2-camera", "RealSense"],
]);

function words(value) {
  const label = String(value ?? "not declared").replaceAll("_", " ");
  return names.get(value) ?? label.charAt(0).toUpperCase() + label.slice(1);
}

function targetLabel(example) {
  const targets = [...example.robots, ...example.grippers, ...example.sensors];
  return targets.flatMap((target) => (target.models ?? []).map((model) =>
    words(model) + (target.required === false ? " (optional)" : ""))).join(", ") || "Not specified";
}

function list(element, items) {
  element.replaceChildren(...(items.length ? items : ["None declared"]).map((item) => {
    const row = document.createElement("li");
    row.append(item);
    return row;
  }));
}

function showEvidence(items) {
  document.querySelector("#source-count").textContent = `Sources (${items.length})`;
  list(elements.evidence, items.map((item) => {
    const link = document.createElement("a");
    link.href = item.url;
    link.append(`${item.axis} · ${item.label}`, icon("external"));
    return link;
  }));
}

function renderCard(index, updateUrl = true) {
  const example = examples[index];
  if (!example) return;
  selectedIndex = index;
  elements.select.value = example.slug;
  for (const [position, button] of document.querySelectorAll(".example-button").entries()) {
    button.setAttribute("aria-selected", String(position === index));
    button.tabIndex = position === index ? 0 : -1;
  }
  for (const details of elements.card.querySelectorAll("details")) details.open = false;
  elements.kind.textContent = words(example.kind);
  elements.name.textContent = example.name;
  elements.summary.textContent = example.summary.split(/(?<=\.)\s+/)[0];
  elements.action.textContent = example.what_it_does;
  elements.package.textContent = words(example.package_type);
  elements.target.textContent = targetLabel(example);
  elements.runtime.textContent = example.runtimes.map(words).join(", ") || "Not specified";
  const rules = example.success_criterion?.rules;
  elements.criterion.textContent = rules ? rules.map((rule) => {
    const op = { lt: "<", le: "≤", eq: "=", ge: "≥", gt: ">" }[rule.op];
    const bound = rule.absolute_error ? " ± " + rule.absolute_error : "";
    return words(rule.signal) + bound + " " + op + " " + rule.threshold + " " + rule.unit
      + " from " + rule.from_ms + " to " + rule.through_ms + " ms";
  }).join(" and ") : "Not declared";
  elements.metadataReview.textContent = words(example.metadata_review_level);
  elements.hardware.textContent = words(example.hardware_status);
  elements.simulation.textContent = words(example.simulation_status);
  elements.risk.textContent = words(example.risk_grade);
  showEvidence(example.evidence);
  list(elements.limitations, example.limitations);
  list(elements.outOfScope, example.out_of_scope);

  elements.source.hidden = !example.source_url;
  elements.source.removeAttribute("href");
  if (example.source_url) {
    const pinned = example.source_commit && /^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(example.source_url);
    elements.source.href = pinned ? `${example.source_url}/tree/${example.source_commit}` : example.source_url;
    elements.source.querySelector("span").textContent = pinned ? "Reviewed revision" : "Template source";
  }
  const driver = driverQueries.get(example.slug);
  elements.driver.hidden = !driver;
  elements.driver.removeAttribute("href");
  if (driver) {
    elements.driver.href = `https://exokern.github.io/awesome-ros2-robot-drivers/?q=${encodeURIComponent(driver)}#directory`;
  }

  const path = `examples/${example.slug}/robot_skill.yaml`;
  elements.yaml.href = path;
  elements.raw.textContent = example.raw;
  elements.command.textContent = [
    "git clone https://github.com/Exokern/robot-skill-spec.git",
    "cd robot-skill-spec",
    "npm ci",
    "npm run build",
    `node dist/cli.js validate ${path}`,
  ].join("\n");
  elements.copy.textContent = "Copy";
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set("example", example.slug);
    url.hash = "manifest-explorer";
    history.replaceState(null, "", url);
  }
}

function navigate(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  if (event.key === "Home") selectedIndex = 0;
  if (event.key === "End") selectedIndex = examples.length - 1;
  if (event.key === "ArrowDown") selectedIndex = (selectedIndex + 1) % examples.length;
  if (event.key === "ArrowUp") selectedIndex = (selectedIndex - 1 + examples.length) % examples.length;
  renderCard(selectedIndex);
  document.querySelector(`.example-button[data-index="${selectedIndex}"]`).focus();
}

function renderList() {
  const fragment = document.createDocumentFragment();
  let group;
  let mobileGroup;
  examples.forEach((example, index) => {
    if (group !== example.kind) {
      group = example.kind;
      mobileGroup = document.createElement("optgroup");
      mobileGroup.label = group === "illustrative_template" ? "Templates" : "Upstream references";
      elements.select.append(mobileGroup);
      if (group === "illustrative_template") {
        const heading = document.createElement("div");
        heading.className = "group-name";
        heading.setAttribute("aria-hidden", "true");
        heading.textContent = "Templates";
        fragment.append(heading);
      }
    }
    const title = labels.get(example.slug) || example.name;
    mobileGroup.append(new Option(title, example.slug));
    const button = document.createElement("button");
    button.className = "example-button";
    button.type = "button";
    button.role = "option";
    button.dataset.index = String(index);
    button.setAttribute("aria-label", `${title}, ${words(example.kind)}`);
    const name = document.createElement("span");
    name.textContent = title;
    button.append(name, icon("arrow"));
    button.addEventListener("click", () => renderCard(index));
    button.addEventListener("keydown", navigate);
    fragment.append(button);
  });
  elements.select.disabled = false;
  elements.select.addEventListener("change", () => renderCard(elements.select.selectedIndex));
  elements.list.replaceChildren(fragment);
  elements.list.setAttribute("aria-busy", "false");
}

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(elements.command.textContent);
    elements.copy.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(elements.command);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    elements.copy.textContent = "Text selected";
  }
  window.setTimeout(() => { elements.copy.textContent = "Copy"; }, 1800);
}

async function start() {
  try {
    const response = await fetch("data/examples.json");
    if (!response.ok) throw new Error(`Manifest request failed with HTTP ${response.status}`);
    const data = await response.json();
    examples = data.examples;
    if (!examples.length) throw new Error("No examples found");
    elements.schemaStat.textContent = data.schema_version;
    renderList();
    const slug = new URLSearchParams(location.search).get("example");
    const match = examples.findIndex((example) => example.slug === slug);
    renderCard(match < 0 ? 0 : match, false);
    elements.status.hidden = true;
    elements.card.hidden = false;
    elements.copy.addEventListener("click", copyCommand);
  } catch (error) {
    console.error(error);
    elements.list.setAttribute("aria-busy", "false");
    document.querySelector(".selector").hidden = true;
    document.querySelector("#quickstart").hidden = true;
    const link = document.createElement("a");
    link.href = "https://github.com/Exokern/robot-skill-spec/tree/main/examples";
    link.textContent = "Browse examples on GitHub";
    elements.status.replaceChildren("Examples unavailable. ", link);
  }
}

start();
