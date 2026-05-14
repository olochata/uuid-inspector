import type { UuidFields } from "./uuid.ts";

function formatTimestamp(ms: number | null): string {
  if (ms === null) {
    return "not present";
  }
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) {
    return `raw ${ms}`;
  }
  return `${date.toISOString()} (${ms} ms)`;
}

export function renderText(fields: UuidFields): string {
  const lines = [
    `UUID:       ${fields.value}`,
    `Version:    ${fields.version} (${fields.versionLabel})`,
    `Variant:    ${fields.variant} (${fields.variantBits})`,
    `Timestamp:  ${formatTimestamp(fields.timestampMs)}`,
    `Time low:   ${fields.timeLow}`,
    `Time mid:   ${fields.timeMid}`,
    `Time high:  ${fields.timeHighAndVersion}`,
    `Clock seq:  ${fields.clockSeq}`,
    `Node:       ${fields.node}`
  ];
  return `${lines.join("\n")}\n`;
}

export function renderJson(fields: UuidFields): string {
  return `${JSON.stringify(fields, null, 2)}\n`;
}

export function renderError(message: string): string {
  return `uuidtool: ${message}\n`;
}
