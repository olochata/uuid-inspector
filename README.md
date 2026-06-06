# uuid-inspector

A small TypeScript CLI for generating UUID v4 values and inspecting the version, variant, and time fields of an existing UUID. It uses only Node.js built-ins and runs directly from source with type stripping.

## Quick start

```sh
node --experimental-strip-types src/cli.ts --inspect 550e8400-e29b-41d4-a716-446655440000
```

Sample output:

```text
UUID:       550e8400-e29b-41d4-a716-446655440000
Version:    4 (random)
Variant:    RFC 4122 (10xx)
Timestamp:  not present
Node:       446655440000
```

Generate a new value:

```sh
node --experimental-strip-types src/cli.ts --generate
```

## How it works

The parser normalizes the input, removes braces or a `urn:uuid:` prefix, and checks for 32 hexadecimal digits. It then splits the canonical value into the fields defined by RFC 4122. The version is the high nibble of byte 6. The variant is derived from the leading bits of byte 8. Timestamps are decoded only for version 1 and version 7 UUIDs; other versions report no timestamp.

The generator uses `crypto.randomBytes`, sets the version 4 and RFC 4122 variant bits, and formats the result as lowercase canonical text.

## Options

| Flag | Argument | Purpose |
| --- | --- | --- |
| `--inspect` | UUID | Decode one UUID |
| `--generate` | none | Print a fresh UUID v4 |
| `--json` | none | Emit inspection output as JSON |
| `--help` | none | Show usage text |

Exit codes are `0` for success and `2` for invalid input or unsupported arguments.

## Examples

Inspect with machine-readable output:

```sh
node --experimental-strip-types src/cli.ts --inspect 018f3c2a-7b1d-7c4e-8a2f-6d5c4b3a2910 --json
```

Compact and braced forms are accepted, including `{550e8400-e29b-41d4-a716-446655440000}` and `550e8400e29b41d4a716446655440000`.

## Project layout

```text
src/uuid.ts      parsing, generation, field extraction
src/inspect.ts   text and JSON rendering
src/cli.ts       argument parsing and command dispatch
tests/           node:test coverage for parsing and output
```

## Development and tests

```sh
node --experimental-strip-types --test tests/*.test.ts
```

The tests cover valid canonical UUIDs, compact input, version and variant detection, generation, and rejected strings.

## Limitations and license

This tool does not contact a registry, resolve names, or validate ownership. It reports structure only. The code is released under the MIT license; see `LICENSE`.
