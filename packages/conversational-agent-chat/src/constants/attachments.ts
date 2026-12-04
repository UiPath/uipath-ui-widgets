import type { AutopilotChatAllowedAttachments } from "@uipath/apollo-react/material/components";

/**
 * Default allowed attachment types and size constraints for the chat file upload.
 * Covers the Analyze Files tool formats plus common video containers.
 * @see https://docs.uipath.com/agents/automation-cloud/latest/user-guide/analyze-files
 */
export const DEFAULT_ALLOWED_ATTACHMENTS: AutopilotChatAllowedAttachments = {
  multiple: true,
  types: {
    "application/pdf": [".pdf"],
    "text/csv": [".csv"],
    "application/msword": [".doc"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
      ".docx",
    ],
    "application/vnd.ms-excel": [".xls"],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
      ".xlsx",
    ],
    "text/html": [".html"],
    "text/plain": [".txt"],
    "text/markdown": [".md"],
    "image/gif": [".gif"],
    "image/jpeg": [".jpe", ".jpeg", ".jpg"],
    "image/png": [".png"],
    "image/tiff": [".tiff"],
    "image/webp": [".webp"],
    "video/mp4": [".mp4"],
    "video/mpeg": [".mpeg", ".mpg"],
    "video/quicktime": [".mov"],
    "video/x-msvideo": [".avi"],
    "video/x-flv": [".flv"],
    "video/webm": [".webm"],
    "video/x-ms-wmv": [".wmv"],
    "video/3gpp": [".3gpp"],
    "video/x-matroska": [".mkv"],
  },
  maxSize: 30 * 1024 * 1024,
};
