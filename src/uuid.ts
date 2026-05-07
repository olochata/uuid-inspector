import { randomBytes } from "node:crypto";

const HEX_32 = /^[0-9a-f]{32}$/;

export class UuidError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UuidError";
  }
}

export interface VariantInfo {
  name: string;
  bits: string;
}

export interface UuidFields {
  value: string;
  compact: string;
  version: number;
  versionLabel: string;
  variant: string;
  variantBits: string;
  timeLow: string;
  timeMid: string;
  timeHighAndVersion: string;
  clockSeq: string;
  node: string;
  timestampMs: number | null;
}

function compactInput(input: string): string {
  return input
    .trim()
    .replace(/^urn:uuid:/i, "")
    .replace(/[{}]/g, "")
    .replace(/-/g, "")
    .toLowerCase();
}

function canonicalFromHex(hex: string): string {
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20)
  ].join("-");
}

export function normalizeUuid(input: string): string {
  const hex = compactInput(input);
  if (!HEX_32.test(hex)) {
    throw new UuidError(`invalid UUID: ${input}`);
  }
  return canonicalFromHex(hex);
}

export function uuidToBytes(value: string): Uint8Array {
  const hex = compactInput(value);
  if (!HEX_32.test(hex)) {
    throw new UuidError(`invalid UUID: ${value}`);
  }
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function bytesToUuid(bytes: Uint8Array): string {
  if (bytes.length !== 16) {
    throw new UuidError("UUID byte array must contain 16 bytes");
  }
  let hex = "";
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return canonicalFromHex(hex);
}

export function generateUuidV4(): string {
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToUuid(bytes);
}

function variantInfo(byte: number): VariantInfo {
  const bits = byte.toString(2).padStart(8, "0").slice(0, 3);
  if ((byte & 0x80) === 0) {
    return { name: "NCS", bits };
  }
  if ((byte & 0xc0) === 0x80) {
    return { name: "RFC 4122", bits };
  }
  if ((byte & 0xe0) === 0xc0) {
    return { name: "Microsoft", bits };
  }
  return { name: "future", bits };
}

function versionLabel(version: number): string {
  switch (version) {
    case 1: return "time-based";
    case 2: return "DCE security";
    case 3: return "MD5 name-based";
    case 4: return "random";
    case 5: return "SHA-1 name-based";
    case 6: return "reordered time";
    case 7: return "Unix time-based";
    case 8: return "custom";
    default: return "unknown";
  }
}

function timestampMs(version: number, bytes: Uint8Array): number | null {
  if (version === 1) {
    const timeLow = (BigInt(bytes[0]) << 24n)
      | (BigInt(bytes[1]) << 16n)
      | (BigInt(bytes[2]) << 8n)
      | BigInt(bytes[3]);
    const timeMid = (BigInt(bytes[4]) << 8n) | BigInt(bytes[5]);
    const timeHigh = (BigInt(bytes[6] & 0x0f) << 8n) | BigInt(bytes[7]);
    const ticks = (timeHigh << 48n) | (timeMid << 32n) | timeLow;
    const unixMs = (ticks - 122192928000000000n) / 10000n;
    return Number(unixMs);
  }
  if (version === 7) {
    const ms = (BigInt(bytes[0]) << 40n)
      | (BigInt(bytes[1]) << 32n)
      | (BigInt(bytes[2]) << 24n)
      | (BigInt(bytes[3]) << 16n)
      | (BigInt(bytes[4]) << 8n)
      | BigInt(bytes[5]);
    return Number(ms);
  }
  return null;
}

export function inspectUuid(input: string): UuidFields {
  const value = normalizeUuid(input);
  const bytes = uuidToBytes(value);
  const version = bytes[6] >> 4;
  const variant = variantInfo(bytes[8]);
  return {
    value,
    compact: value.replace(/-/g, ""),
    version,
    versionLabel: versionLabel(version),
    variant: variant.name,
    variantBits: variant.bits,
    timeLow: value.slice(0, 8),
    timeMid: value.slice(9, 13),
    timeHighAndVersion: value.slice(14, 18),
    clockSeq: value.slice(19, 23),
    node: value.slice(24),
    timestampMs: timestampMs(version, bytes)
  };
}
