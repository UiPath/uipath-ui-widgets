export type ReasoningCriticality = "high" | "medium" | "low";

export interface ReasoningGuidance {
  nextTime?: string;
  whatWouldChangeTheDecision?: string;
}

// The one decision a task exists for. `final` is the only required value.
export interface ReasoningDecision {
  // "outcome", or the id of the field that holds the decision.
  field: string;
  proposed?: unknown;
  final: unknown;
  proposedBy?: string;
  rationale?: string;
  tags?: string[];
  guidance?: ReasoningGuidance;
}

export interface ReasoningReason {
  // Set at design time for the reasons the process offers.
  id?: string;
  text: string;
  supports?: unknown;
  // Ids of the fields that back the reason.
  evidence?: string[];
  criticality?: ReasoningCriticality;
  // True for a reason the person added.
  custom?: boolean;
}

// One field the person corrected. Untouched fields never appear.
export interface FieldReasoning {
  proposed: unknown;
  final: unknown;
  rationale?: string;
  tags?: string[];
}

export type FieldReasoningMap = Record<string, FieldReasoning>;

// The `reasoning` object a task writes. Only `decision.final` is required.
export interface Reasoning {
  decision?: ReasoningDecision;
  reasons?: ReasoningReason[];
  fields?: FieldReasoningMap;
}
