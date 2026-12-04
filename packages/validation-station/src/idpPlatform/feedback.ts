import type { UiPath } from "@uipath/uipath-typescript/core";
import { createPlatformClient } from "./platformClient.js";
import type { FeedbackAnchor, FeedbackWrite } from "./types.js";

// Writes for one anchor run one at a time: find-then-create is not atomic, so
// two quick saves would otherwise both find no record and both create one.
const writesByAnchor = new Map<string, Promise<unknown>>();

function oneAtATime<T>(key: string, task: () => Promise<T>): Promise<T> {
  const next = (writesByAnchor.get(key) ?? Promise.resolve()).then(task, task);
  writesByAnchor.set(key, next);
  const release = () => {
    if (writesByAnchor.get(key) === next) writesByAnchor.delete(key);
  };
  next.then(release, release);
  return next;
}

/**
 * Records `write` against the anchor's span: edits the span's newest record of
 * the anchor's Feedback type, or creates one, so every writer lands on the
 * record the next load reopens. Writes for one anchor run one at a time.
 *
 * @throws {PlatformCallError} if a platform call fails.
 */
export async function recordFeedback(
  sdk: UiPath,
  anchor: FeedbackAnchor,
  write: FeedbackWrite,
): Promise<void> {
  const client = createPlatformClient(sdk);
  const key = `${anchor.traceId}/${anchor.spanId}/${anchor.feedbackType}`;
  await oneAtATime(key, async () => {
    const existing = await client.findFeedback(anchor);
    await (existing
      ? client.editFeedback(anchor, existing.id, write)
      : client.createFeedback(anchor, write));
  });
}
