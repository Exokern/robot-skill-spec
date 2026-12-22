import type { ErrorObject } from "ajv/dist/2020.js";

// A sentence for the person who wrote the file, and the technical path for
// editors, scripts and bug reports.
export interface Problem {
  text: string;
  path: string;
}

type Fields = Record<string, unknown>;

// Every pattern in the schema needs a sentence. A test compares both lists.
export const patterns: Record<string, string> = {
  "#/$defs/https_url/pattern": "must be a full https:// link",
  "#/$defs/measurement_name/pattern": "must be one line without spaces at the start or end",
  "#/$defs/artifact/properties/sha256/pattern": "must be a SHA-256 hash (64 characters)",
  "#/properties/id/pattern": "must look like org.example.my-skill (lowercase letters, digits, dots, hyphens, underscores)",
  "#/properties/version/pattern": "must look like 1.2.3",
  "#/properties/source/properties/commit/pattern": "must be a Git commit hash (7 to 40 characters)",
};

const types: Record<string, string> = {
  array: "must be a list",
  boolean: "must be true or false",
  integer: "must be a whole number",
  number: "must be a number",
  object: "must be a group of fields",
  string: "must be text",
};

function fields(value: unknown): Fields {
  return value !== null && typeof value === "object" ? (value as Fields) : {};
}

// Repeat short names only. Links and free text can be private and end up in CI logs.
function shortName(value: unknown): string {
  return typeof value !== "object" && /^[\w .-]{1,40}$/.test(String(value)) ? String(value) : "";
}

// "/compatibility/robots/0/vendor" reads as "compatibility.robots.vendor".
export function fieldName(path: string): string {
  return path
    .split("/")
    .filter((part) => part && !/^\d+$/.test(part))
    .map((part) => part.replaceAll("~1", "/").replaceAll("~0", "~"))
    .join(".");
}

const contactFields = ["safety", "known_limitations", "out_of_scope_use", "quickstart"];

// Some rules connect two fields. Name both, because either one can be the mistake.
function brokenRule(error: ErrorObject, manifest: Fields): Problem | undefined {
  const { instancePath: path, keyword, params, data } = error;
  if (!error.schemaPath.startsWith("#/allOf/")) return undefined;
  const [, top = "", field = ""] = path.split("/");
  const claim = fields(manifest[top]);
  const says = `${top} says ${shortName(top === "metadata_review" ? claim.level : claim.status)}`;

  if (params.missingProperty === "evidence" || (field === "evidence" && (keyword === "minItems" || data === null))) {
    return { text: `${says}, but no evidence is linked`, path: `/${top}/evidence` };
  }
  if (top === "simulation_support" && claim.supported === true && data === "not_tested") {
    return { text: `${says}, but supported is true`, path };
  }
  if (top === "simulation_support" && claim.supported === false && ["source_reported", "reproduced"].includes(String(claim.status))) {
    return { text: `${says}, but supported is false`, path: "/simulation_support/supported" };
  }
  if (keyword === "not" || keyword === "false schema") {
    const subject = field === "robots" ? `robot vendor ${shortName(data)}` : fieldName(path);
    return { text: `${subject} needs schema_version 0.3`, path };
  }
  if (contactFields.includes(top || params.missingProperty)) {
    const reason = "task.contact_rich is true";
    if (keyword === "required") return { text: `${reason}, but ${params.missingProperty} is missing`, path: `/${params.missingProperty}` };
    if (keyword === "minItems") return { text: `${reason}, but ${top} is empty`, path };
    if (keyword === "const") return { text: `${reason}, so ${fieldName(path)} must be ${params.allowedValue}`, path };
  }
  return undefined;
}

function wrongType(expected: string, data: unknown): string {
  if (expected === "string" && ["number", "boolean"].includes(typeof data)) return "must be text in quotes";
  if (expected === "array" && data === null) return "must be a list ([] if there is nothing to list)";
  return types[expected] ?? `must be ${expected}`;
}

function plainError(error: ErrorObject): Problem | undefined {
  const { instancePath: path, keyword, params, data } = error;
  const name = fieldName(path);
  const inside = name ? `${name}.` : "";
  const subject = /\/\d+$/.test(path) ? `an entry in ${name}` : name || "the file";
  const say = (text: string): Problem => ({ text: `${subject} ${text}`, path });

  switch (keyword) {
    case "if":
      return undefined; // The errors inside the rule already say what is wrong.
    case "required":
      return { text: `${inside}${params.missingProperty} is missing`, path: `${path}/${params.missingProperty}` };
    case "additionalProperties": {
      const extra = shortName(params.additionalProperty);
      if (!extra) return say("has a field that is not known");
      return { text: `${inside}${extra} is not a known field`, path: `${path}/${extra}` };
    }
    case "type":
      return say(path ? wrongType(params.type, data) : "needs fields such as schema_version and id");
    case "enum": {
      const problem = data === null ? "is empty" : `does not allow ${shortName(data) || "this value"}`;
      return { text: `${name} ${problem} (allowed: ${params.allowedValues.join(", ")})`, path };
    }
    case "const":
      return say(`must be ${params.allowedValue}`);
    case "propertyNames":
      return say("has a name that is empty, too long or not on one line");
    case "pattern":
      return say(patterns[error.schemaPath] ?? "has the wrong format");
    case "minLength":
      return say(params.limit === 1 ? "is empty" : `is too short (at least ${params.limit} characters)`);
    case "maxLength":
      return say(`is too long (at most ${params.limit} characters)`);
    case "minItems":
      return say(`is empty (at least ${params.limit} entry)`);
    case "maxItems":
    case "maxProperties":
      return say(`has too many entries (at most ${params.limit})`);
    case "uniqueItems":
      return say("lists the same entry twice");
    case "minimum":
      return say(`must be at least ${params.limit}`);
    case "maximum":
      return say(`must be at most ${params.limit}`);
    case "exclusiveMinimum":
      return say(`must be greater than ${params.limit}`);
    default:
      return say(error.message ?? "is not valid");
  }
}

// One message per place. A broken rule explains more than the vocabulary error
// beside it, and a wrong type explains more than a wrong value.
export function plainErrors(errors: ErrorObject[], manifest: unknown): Problem[] {
  const found = new Map<string, { rank: number; problem: Problem }>();
  for (const error of errors) {
    if (error.propertyName !== undefined && error.keyword !== "propertyNames") continue;
    const rule = brokenRule(error, fields(manifest));
    const problem = rule ?? plainError(error);
    if (!problem) continue;
    const rank = rule ? 0 : error.keyword === "type" ? 1 : 2;
    const known = found.get(problem.path);
    if (!known || rank < known.rank) found.set(problem.path, { rank, problem });
  }
  return [...found.values()].map(({ problem }) => problem);
}

// Control characters in a name could break out of the line or the terminal.
export function formatProblems(problems: Problem[]): string {
  const clean = (text: string): string => text.replace(/\p{C}/gu, "?");
  return problems.map(({ text, path }) => `- ${clean(text)}\n  ${clean(path) || "/"}\n`).join("");
}
