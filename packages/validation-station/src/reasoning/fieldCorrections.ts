import type { FieldReasoning, FieldReasoningMap, Reasoning } from "./types.js";

// The parts of a Document Understanding result this file reads.
interface ResultField {
  FieldId?: string | null;
  ValidatorNotes?: string | null;
  Values?: Array<{
    Value?: string | null;
    ValidatorNotes?: string | null;
    Components?: unknown[] | null;
  }> | null;
}

const fieldsOf = (result: unknown): ResultField[] => {
  const document = (
    result as { ResultsDocument?: { Fields?: ResultField[] | null } } | null
  )?.ResultsDocument;
  return document?.Fields ?? [];
};

const valueOf = (field: ResultField): string => field.Values?.[0]?.Value ?? "";

// Notes with AllowMultiple or AllowRationale hold {"tags":[],"rationale":""}; other text is the rationale.
function readNote(raw: string): Pick<FieldReasoning, "tags" | "rationale"> {
  if (!raw) return {};
  let tags: string[] = [];
  let rationale = raw;
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as { tags?: unknown; rationale?: unknown };
      tags = Array.isArray(parsed.tags)
        ? parsed.tags.filter((t): t is string => typeof t === "string")
        : [];
      rationale = typeof parsed.rationale === "string" ? parsed.rationale : "";
    } catch {
      // Not JSON: keep the text as the rationale.
    }
  }
  const note: Pick<FieldReasoning, "tags" | "rationale"> = {};
  if (rationale.trim()) note.rationale = rationale.trim();
  if (tags.length) note.tags = tags;
  return note;
}

// One entry per single-valued top-level field whose value changed, with its Validator Notes.
export function buildFieldReasoning(
  proposed: unknown,
  final: unknown,
): FieldReasoningMap {
  const before = new Map(fieldsOf(proposed).map((f) => [f.FieldId, f]));
  const fields: FieldReasoningMap = {};
  for (const field of fieldsOf(final)) {
    const id = field.FieldId;
    const original = before.get(id);
    if (!id || !original || (field.Values?.[0]?.Components?.length ?? 0) > 0)
      continue;
    if (valueOf(original) === valueOf(field)) continue;
    fields[id] = {
      proposed: valueOf(original),
      final: valueOf(field),
      ...readNote(
        field.ValidatorNotes || field.Values?.[0]?.ValidatorNotes || "",
      ),
    };
  }
  return fields;
}

// Drops empty parts, so a task writes only what the person filled in.
export function buildReasoning(parts: Reasoning): Reasoning {
  const reasoning: Reasoning = {};
  if (parts.decision) reasoning.decision = parts.decision;
  if (parts.reasons?.length) reasoning.reasons = parts.reasons;
  if (parts.fields && Object.keys(parts.fields).length > 0) {
    reasoning.fields = parts.fields;
  }
  return reasoning;
}
