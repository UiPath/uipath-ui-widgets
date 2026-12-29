import { describe, it, expect } from "vitest";
import {
  buildFieldReasoning,
  buildReasoning,
} from "../reasoning/fieldCorrections";

const field = (id: string, value: string, notes?: string) => ({
  FieldId: id,
  Values: [{ Value: value }],
  ...(notes === undefined ? {} : { ValidatorNotes: notes }),
});

const result = (...fields: unknown[]) => ({
  ResultsDocument: { Fields: fields },
});

describe("buildFieldReasoning", () => {
  const proposed = result(field("First", "Jordan"), field("Last", "Whitfield"));

  it("returns nothing when no value changed", () => {
    expect(buildFieldReasoning(proposed, proposed)).toEqual({});
  });

  it("lists only the changed field, with no note keys when it has none", () => {
    const final = result(field("First", "Jordan"), field("Last", "Whitfeld"));
    expect(buildFieldReasoning(proposed, final)).toEqual({
      Last: { proposed: "Whitfield", final: "Whitfeld" },
    });
  });

  it("reads tags and rationale from the JSON in ValidatorNotes", () => {
    const notes = JSON.stringify({
      tags: ["Extraction misread"],
      rationale: " OCR dropped an i ",
    });
    const final = result(
      field("First", "Jordan"),
      field("Last", "Whitfeld", notes),
    );
    expect(buildFieldReasoning(proposed, final).Last).toEqual({
      proposed: "Whitfield",
      final: "Whitfeld",
      tags: ["Extraction misread"],
      rationale: "OCR dropped an i",
    });
  });

  it("reads plain note text as the rationale", () => {
    const final = result(field("Last", "Whitfeld", "typed letter"));
    expect(buildFieldReasoning(proposed, final).Last?.rationale).toBe(
      "typed letter",
    );
  });

  it("keeps a brace-led note that is not JSON as the rationale", () => {
    const final = result(field("Last", "Whitfeld", "{oops"));
    expect(buildFieldReasoning(proposed, final).Last?.rationale).toBe("{oops");
  });

  it("reads a note kept on the value", () => {
    const final = result({
      FieldId: "Last",
      Values: [
        {
          Value: "Whitfeld",
          ValidatorNotes: JSON.stringify({ tags: ["A"], rationale: "" }),
        },
      ],
    });
    expect(buildFieldReasoning(proposed, final).Last?.tags).toEqual(["A"]);
  });

  it("skips table and group fields, new fields and non-DU results", () => {
    const final = result(
      { FieldId: "Table", Values: [{ Value: "x", Components: [{}] }] },
      field("Extra", "new"),
    );
    expect(
      buildFieldReasoning(
        result({ FieldId: "Table", Values: [{ Value: "y" }] }),
        final,
      ),
    ).toEqual({});
    expect(buildFieldReasoning({ output: {} }, { output: {} })).toEqual({});
    expect(buildFieldReasoning(null, null)).toEqual({});
  });
});

describe("buildReasoning", () => {
  it("drops empty parts", () => {
    expect(buildReasoning({ reasons: [], fields: {} })).toEqual({});
  });

  it("keeps the parts that are filled in", () => {
    const parts = {
      decision: { field: "outcome", final: "Approve" },
      fields: { Last: { proposed: "a", final: "b" } },
    };
    expect(buildReasoning(parts)).toEqual(parts);
  });
});
