import test from "node:test";
import assert from "node:assert/strict";
import {
  UuidError,
  generateUuidV4,
  inspectUuid,
  normalizeUuid,
  uuidToBytes
} from "../src/uuid.ts";
import { renderJson, renderText } from "../src/inspect.ts";
import { run } from "../src/cli.ts";

test("normalizes canonical and compact values", () => {
  const canonical = "550e8400-e29b-41d4-a716-446655440000";
  assert.equal(normalizeUuid(canonical), canonical);
  assert.equal(normalizeUuid("550E8400E29B41D4A716446655440000"), canonical);
  assert.equal(normalizeUuid("{550e8400-e29b-41d4-a716-446655440000}"), canonical);
  assert.equal(uuidToBytes(canonical).length, 16);
});

test("rejects malformed values", () => {
  assert.throws(() => normalizeUuid("not-a-uuid"), UuidError);
  assert.throws(() => normalizeUuid("550e8400-e29b-41d4-a716-44665544000"), UuidError);
});

test("decodes a known version 4 UUID", () => {
  const fields = inspectUuid("550e8400-e29b-41d4-a716-446655440000");
  assert.equal(fields.version, 4);
  assert.equal(fields.versionLabel, "random");
  assert.equal(fields.variant, "RFC 4122");
  assert.equal(fields.timestampMs, null);
  assert.equal(fields.node, "446655440000");
});

test("generates version 4 with the RFC variant", () => {
  for (let i = 0; i < 5; i += 1) {
    const fields = inspectUuid(generateUuidV4());
    assert.equal(fields.version, 4);
    assert.equal(fields.variant, "RFC 4122");
  }
});

test("decodes a version 1 timestamp", () => {
  const fields = inspectUuid("f81d4fae-7dec-11d0-a765-00a0c91e6bf6");
  assert.equal(fields.version, 1);
  assert.equal(fields.versionLabel, "time-based");
  assert.equal(typeof fields.timestampMs, "number");
});

test("decodes a version 7 timestamp", () => {
  const fields = inspectUuid("018f3c2a-7b1d-7c4e-8a2f-6d5c4b3a2910");
  assert.equal(fields.version, 7);
  assert.equal(fields.versionLabel, "Unix time-based");
  assert.equal(typeof fields.timestampMs, "number");
});

test("renders text and JSON output", () => {
  const fields = inspectUuid("550e8400-e29b-41d4-a716-446655440000");
  assert.match(renderText(fields), /Version:\s+4/);
  const parsed = JSON.parse(renderJson(fields));
  assert.equal(parsed.value, fields.value);
});

test("cli help exits cleanly", () => {
  assert.equal(run(["--help"]), 0);
});
