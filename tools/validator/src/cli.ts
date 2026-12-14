#!/usr/bin/env node
import { Ajv2020, type ErrorObject } from "ajv/dist/2020.js";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

interface Link {
  url: string;
}

interface RobotSkillManifest {
  source?: Link;
  what_it_does?: string;
  package?: {
    type?: string;
  };
  task?: {
    categories?: string[];
  };
  compatibility?: {
    robots?: Array<{
      vendor?: string;
      models?: string[];
    }>;
    sensors?: Array<{
      type?: string;
      models?: string[];
    }>;
    runtimes?: string[];
  };
  required_hardware?: string[];
  simulation_support?: {
    supported?: boolean;
    status?: string;
    notes?: string;
    evidence?: Link[];
  };
  hardware_tested?: {
    status?: string;
    notes?: string;
    evidence?: Link[];
  };
  ros_interfaces?: {
    topics?: unknown[];
    services?: unknown[];
    actions?: unknown[];
  };
  safety?: {
    risk_grade?: string;
    assumptions?: string[];
  };
  metadata_review?: {
    level?: string;
    evidence?: Link[];
  };
  known_limitations?: string[];
  out_of_scope_use?: string[];
  quickstart?: {
    mode?: string;
    path?: string;
  };
}

function usage(exitCode = 1): never {
  const stream = exitCode === 0 ? process.stdout : process.stderr;
  stream.write(`Usage:
  robot-skill validate path/to/robot_skill.yaml

Commands:
  validate    Validate a robot_skill.yaml file against schemas/robot_skill.schema.json
`);
  process.exit(exitCode);
}

function schemaPath(): string {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  return resolve(currentDir, "../schemas/robot_skill.schema.json");
}

function loadYaml(path: string): unknown {
  const text = readFileSync(path, "utf8");
  return parseYaml(text);
}

function formatErrors(errors: ErrorObject[] | null | undefined): string[] {
  if (!errors?.length) return [];
  return errors.map((error) => {
    const path = error.instancePath || "/";
    const allowed =
      error.params && "allowedValues" in error.params
        ? ` (${(error.params.allowedValues as unknown[]).join(", ")})`
        : "";
    return `- ${path}: ${error.message ?? "invalid"}${allowed}`;
  });
}

function robotModels(manifest: RobotSkillManifest): string {
  const robots = manifest.compatibility?.robots ?? [];
  if (!robots.length) return "none declared";
  return robots
    .map((robot) => {
      const vendor = robot.vendor ?? "unknown";
      const models = robot.models?.length ? robot.models.join(", ") : "unknown";
      return `${vendor} / ${models}`;
    })
    .join("; ");
}

function requiredHardware(manifest: RobotSkillManifest): string {
  return manifest.required_hardware?.length ? manifest.required_hardware.join(", ") : "none declared";
}

function rosInterfaceCount(manifest: RobotSkillManifest): number {
  return (
    (manifest.ros_interfaces?.topics?.length ?? 0) +
    (manifest.ros_interfaces?.services?.length ?? 0) +
    (manifest.ros_interfaces?.actions?.length ?? 0)
  );
}

function hasText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function hasItems(value: unknown[] | undefined): boolean {
  return Array.isArray(value) && value.length > 0;
}

function skillCardCompleteness(manifest: RobotSkillManifest): { percent: number; missing: string[] } {
  const simulationStatus = manifest.simulation_support?.status;
  const hardwareStatus = manifest.hardware_tested?.status;
  const checks: Array<[string, boolean]> = [
    ["what_it_does", hasText(manifest.what_it_does)],
    ["required_hardware", hasItems(manifest.required_hardware)],
    ["simulation_support", typeof manifest.simulation_support?.supported === "boolean" && hasText(simulationStatus) && hasText(manifest.simulation_support?.notes)],
    ["simulation evidence", simulationStatus === "not_tested" || hasItems(manifest.simulation_support?.evidence)],
    ["hardware_tested", hasText(hardwareStatus) && hasText(manifest.hardware_tested?.notes)],
    ["hardware evidence", hardwareStatus === "not_tested" || hasItems(manifest.hardware_tested?.evidence)],
    ["safety.assumptions", hasItems(manifest.safety?.assumptions)],
    ["known_limitations", hasItems(manifest.known_limitations)],
    ["out_of_scope_use", hasItems(manifest.out_of_scope_use)],
    ["quickstart.mode", hasText(manifest.quickstart?.mode)],
    ["quickstart.path", hasText(manifest.quickstart?.path)],
    ["metadata_review", hasText(manifest.metadata_review?.level)],
    ["metadata review evidence", manifest.metadata_review?.level !== "owner_confirmed" || hasItems(manifest.metadata_review?.evidence)],
  ];
  if (manifest.ros_interfaces || manifest.compatibility?.runtimes?.some(
    (runtime) => ["ros2", "isaac_ros", "moveit"].includes(runtime),
  )) {
    checks.push(["ros_interfaces", rosInterfaceCount(manifest) > 0]);
  }
  const passed = checks.filter(([, ok]) => ok).length;
  return {
    percent: Math.round((passed / checks.length) * 100),
    missing: checks.filter(([, ok]) => !ok).map(([label]) => label),
  };
}

// Parse the full authority as well as checking the portable schema pattern.
// Validation is offline. A parsable URL says nothing about the linked claim.
function invalidLinkPaths(manifest: RobotSkillManifest): string[] {
  const invalid: string[] = [];
  function inspect(link: Link, path: string): void {
    try {
      const url = new URL(link.url);
      if (url.protocol === "https:" && url.hostname && !url.username && !url.password) return;
    } catch {
      // Report paths only. Avoid echoing private link contents in CI logs.
    }
    invalid.push(path);
  }
  if (manifest.source) inspect(manifest.source, "/source/url");
  for (const axis of ["metadata_review", "simulation_support", "hardware_tested"] as const) {
    manifest[axis]?.evidence?.forEach((link, index) => inspect(link, `/${axis}/evidence/${index}/url`));
  }
  return invalid;
}

function printSummary(manifest: RobotSkillManifest): void {
  const simulation = manifest.simulation_support?.supported;
  const completeness = skillCardCompleteness(manifest);
  process.stdout.write(`Package type: ${manifest.package?.type ?? "unknown"}
Task categories: ${manifest.task?.categories?.join(", ") || "none declared"}
Robot models: ${robotModels(manifest)}
Required hardware: ${requiredHardware(manifest)}
Simulation support: ${simulation === undefined ? "unknown" : simulation ? "yes" : "no"}
Simulation evidence: ${manifest.simulation_support?.status ?? "unknown"}
Hardware evidence: ${manifest.hardware_tested?.status ?? "unknown"}
ROS interfaces: ${rosInterfaceCount(manifest)}
Risk: ${manifest.safety?.risk_grade ?? "unknown"}
Metadata review: ${manifest.metadata_review?.level ?? "unknown"}
Review-field coverage: ${completeness.percent}%
Missing review fields: ${completeness.missing.length ? completeness.missing.join(", ") : "none"}
Scope: metadata and URL syntax only. Review the linked evidence separately.
`);
}

function validate(filePath: string): number {
  const schema = JSON.parse(readFileSync(schemaPath(), "utf8")) as object;
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  const validateManifest = ajv.compile(schema);

  let manifest: unknown;
  try {
    manifest = loadYaml(filePath);
  } catch (error) {
    process.stderr.write(`Invalid robot_skill.yaml
Could not read or parse YAML: ${error instanceof Error ? error.message : String(error)}
`);
    return 1;
  }

  if (!validateManifest(manifest)) {
    process.stderr.write(`Invalid robot_skill.yaml
${formatErrors(validateManifest.errors).join("\n")}
`);
    return 1;
  }

  const invalidPaths = invalidLinkPaths(manifest as RobotSkillManifest);
  if (invalidPaths.length) {
    process.stderr.write("Invalid robot_skill.yaml\n");
    for (const path of invalidPaths) process.stderr.write(`- ${path}: expected a valid HTTPS URL\n`);
    return 1;
  }

  process.stdout.write("Valid robot_skill.yaml\n");
  printSummary(manifest as RobotSkillManifest);
  return 0;
}

function main(): never {
  const [, , command, target] = process.argv;
  if (!command || command === "--help" || command === "-h") usage(command ? 0 : 1);
  if (command !== "validate") usage(1);
  if (!target) usage(1);
  process.exit(validate(resolve(process.cwd(), target)));
}

main();
