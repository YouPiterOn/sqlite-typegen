import { resolve } from "node:path";
import { writeTypesFromSqlFile } from "./generator.js";

interface CliArgs {
  input?: string;
  output?: string;
}

function printHelp(): void {
  console.log(
    [
      "sqlite-typegen",
      "",
      "Generate TypeScript types from SQLite schema SQL.",
      "",
      "Usage:",
      "  sqlite-typegen --input schema.sql --output schema.types.d.ts",
      "",
      "Options:",
      "  -i, --input   Path to .sql file (required)",
      "  -o, --output  Path to output .d.ts file (required)",
      "  -h, --help    Show help"
    ].join("\n")
  );
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "-h" || token === "--help") {
      printHelp();
      process.exit(0);
    }
    if (token === "-i" || token === "--input") {
      args.input = argv[i + 1];
      i += 1;
      continue;
    }
    if (token === "-o" || token === "--output") {
      args.output = argv[i + 1];
      i += 1;
      continue;
    }
  }
  return args;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input || !args.output) {
    printHelp();
    process.exit(1);
  }

  const inputPath = resolve(process.cwd(), args.input);
  const outputPath = resolve(process.cwd(), args.output);
  await writeTypesFromSqlFile(inputPath, outputPath);
  console.log(`Generated ${outputPath}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`sqlite-typegen failed: ${message}`);
  process.exit(1);
});
