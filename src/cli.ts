import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { UuidError, generateUuidV4, inspectUuid } from "./uuid.ts";
import { renderError, renderJson, renderText } from "./inspect.ts";

const HELP = `Usage: uuidtool --inspect <uuid> [--json]
       uuidtool --generate [--json]

Generate a UUID v4 or inspect version, variant, and time fields.

Options:
  --inspect <uuid>  Decode one UUID
  --generate        Print a fresh UUID v4
  --json            Emit JSON instead of text
  --help            Show this message
`;

interface CliOptions {
  inspect?: string;
  generate: boolean;
  json: boolean;
  help: boolean;
}

function parseCli(argv: string[]): CliOptions {
  const parsed = parseArgs({
    args: argv,
    options: {
      inspect: { type: "string" },
      generate: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", default: false }
    },
    strict: true,
    allowPositionals: false
  });
  return {
    inspect: parsed.values.inspect,
    generate: parsed.values.generate ?? false,
    json: parsed.values.json ?? false,
    help: parsed.values.help ?? false
  };
}

export function run(argv: string[]): number {
  try {
    const options = parseCli(argv);
    if (options.help) {
      process.stdout.write(HELP);
      return 0;
    }
    if (options.generate) {
      const value = generateUuidV4();
      if (options.json) {
        const payload = { uuid: value, version: 4, variant: "RFC 4122" };
        process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
      } else {
        process.stdout.write(`${value}\n`);
      }
      return 0;
    }
    if (!options.inspect) {
      process.stderr.write(renderError("provide --inspect <uuid> or --generate"));
      return 2;
    }
    const fields = inspectUuid(options.inspect);
    process.stdout.write(options.json ? renderJson(fields) : renderText(fields));
    return 0;
  } catch (error) {
    if (error instanceof UuidError) {
      process.stderr.write(renderError(error.message));
      return 2;
    }
    if (error instanceof Error) {
      process.stderr.write(renderError(error.message));
      return 2;
    }
    process.stderr.write(renderError("unexpected failure"));
    return 2;
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
