#!/usr/bin/env node
import { Ajv2020, type ErrorObject } from "ajv/dist/2020.js";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

interface RobotSkillManifest {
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
    notes?: string;
  };
  hardware_tested?: {
    status?: string;
    notes?: string;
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
  verification?: {
    level?: string;
    evidence?: unknown[];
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
  const checks: Array<[string, boolean]> = [
    ["what_it_does", hasText(manifest.what_it_does)],
    ["required_hardware", hasItems(manifest.required_hardware)],
    ["simulation_support", typeof manifest.simulation_support?.supported === "boolean" && hasText(manifest.simulation_support?.notes)],
    ["hardware_tested", hasText(manifest.hardware_tested?.status) && hasText(manifest.hardware_tested?.notes)],
    ["ros_interfaces", rosInterfaceCount(manifest) > 0],
    ["safety.assumptions", hasItems(manifest.safety?.assumptions)],
    ["known_limitations", hasItems(manifest.known_limitations)],
    ["out_of_scope_use", hasItems(manifest.out_of_scope_use)],
    ["quickstart.mode", hasText(manifest.quickstart?.mode)],
    ["quickstart.path", hasText(manifest.quickstart?.path)],
    ["verification evidence", hasItems(manifest.verification?.evidence) || ["owner_confirmed", "sim_tested", "lab_tested", "field_tested"].includes(manifest.verification?.level ?? "")],
  ];
  const passed = checks.filter(([, ok]) => ok).length;
  return {
    percent: Math.round((passed / checks.length) * 100),
    missing: checks.filter(([, ok]) => !ok).map(([label]) => label),
  };
}

function printSummary(manifest: RobotSkillManifest): void {
  const completeness = skillCardCompleteness(manifest);
  process.stdout.write(`Package type: ${manifest.package?.type ?? "unknown"}
Task categories: ${manifest.task?.categories?.join(", ") || "none declared"}
Robot models: ${robotModels(manifest)}
Required hardware: ${requiredHardware(manifest)}
Simulation support: ${manifest.simulation_support?.supported ? "yes" : "no"}
Hardware tested: ${manifest.hardware_tested?.status ?? "unknown"}
ROS interfaces: ${rosInterfaceCount(manifest)}
Risk: ${manifest.safety?.risk_grade ?? "unknown"}
Verification: ${manifest.verification?.level ?? "unknown"}
Skill card completeness: ${completeness.percent}%
Missing full-card fields: ${completeness.missing.length ? completeness.missing.join(", ") : "none"}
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
