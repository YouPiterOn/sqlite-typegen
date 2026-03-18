# sqlite-typegen

`sqlite-typegen` is a small TypeScript library + CLI that generates TypeScript types from SQLite schema SQL.

This project is fully vibecoded.

## What It Does

- Parses schema statements from SQL:
  - `CREATE TABLE ...`
  - `ALTER TABLE ... ADD COLUMN ...`
- Generates table-prefixed TypeScript interfaces:
  - `<TableName>Row`
  - `<TableName>Insert`
- Ignores non-schema statements for inference (`SELECT`, `INSERT`, etc.)

## Installation

```bash
npm install sqlite-typegen
```

For local development in this repo:

```bash
npm install
npm run build
```

## CLI Usage

```bash
sqlite-typegen --input schema.sql --output schema.types.d.ts
```

Options:

- `-i, --input` path to input `.sql` file (required)
- `-o, --output` path to output `.d.ts` file (required)
- `-h, --help` show help

## JavaScript / TypeScript API

```ts
import {
  createTypeGenerator,
  generateTypesFromSql,
  writeTypesFromSql,
  generateTypesFromFile,
  writeTypesFromFile
} from "sqlite-typegen";
```

### `createTypeGenerator(options?)`

Creates a stateful generator instance that accumulates schema from multiple sources.

Returns a `TypeGenerator` with methods:

- `addSql(sql: string): this`  
  Parses SQL and merges supported schema statements into in-memory state.

- `addFile(inputPath: string): Promise<this>`  
  Reads SQL from file and merges supported schema statements.

- `generateTypes(): string`  
  Returns the current generated `.d.ts` content.

- `writeToFile(outputPath: string): Promise<string>`  
  Generates and writes type output to a file. Returns written content.

- `reset(): this`  
  Clears all accumulated schema state.

Example:

```ts
const generator = createTypeGenerator();

await generator.addFile("schema.sql");
await generator.addFile("migrations/001_add_users.sql");
await generator.addFile("migrations/002_add_posts.sql");

const dts = generator.generateTypes();
await generator.writeToFile("db.types.d.ts");
```

### `generateTypesFromSql(sql, options?)`

One-shot helper to generate type content directly from a SQL string.

### `writeTypesFromSql(sql, outputPath, options?)`

One-shot helper to generate type content from a SQL string and write it to disk.

### `generateTypesFromFile(inputPath, options?)`

One-shot helper to read SQL from a file and return generated type content.

### `writeTypesFromFile(inputPath, outputPath, options?)`

One-shot helper to read SQL from a file, generate types, and write the output.

## Example Output

Given:

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Generated:

```ts
export interface UsersRow {
  id: number;
  name: string;
  email: string | null;
  created_at: string;
}

export interface UsersInsert {
  id?: number;
  name: string;
  email?: string;
  created_at?: string;
}
```

## Notes

- Type inference is schema-driven, not query-driven.
- SQLite type affinity is mapped to practical TS types (`number`, `string`, `boolean`, `Uint8Array`, `unknown`).
