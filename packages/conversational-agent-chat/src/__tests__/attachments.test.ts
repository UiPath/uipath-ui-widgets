import { describe, expect, it } from "vitest";
import * as attachments from "../constants/attachments";
import { DEFAULT_ALLOWED_ATTACHMENTS } from "../index";
import storyMeta from "../ConversationalAgentChat.stories";

describe("allowed attachment exports", () => {
  it("exports the same default attachment config from the package entry", () => {
    expect(DEFAULT_ALLOWED_ATTACHMENTS).toBe(
      attachments.DEFAULT_ALLOWED_ATTACHMENTS,
    );
    expect(DEFAULT_ALLOWED_ATTACHMENTS.types["application/pdf"]).toEqual([
      ".pdf",
    ]);
    expect(DEFAULT_ALLOWED_ATTACHMENTS.types["video/mp4"]).toEqual([".mp4"]);
    expect(DEFAULT_ALLOWED_ATTACHMENTS.types["video/quicktime"]).toEqual([
      ".mov",
    ]);
  });

  it("removes the previous attachment constant export", () => {
    expect(attachments).not.toHaveProperty("ALLOWED_ATTACHMENTS");
  });
});

describe("allowed attachments in Storybook", () => {
  it("provides an object control for the attachment config", () => {
    expect(storyMeta.argTypes).toHaveProperty(
      "allowedAttachments.control",
      "object",
    );
  });

  it("leaves the attachment config undefined by default", () => {
    expect(storyMeta.args).toHaveProperty("allowedAttachments", undefined);
  });
});
