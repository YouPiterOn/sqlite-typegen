import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";

const libraryInput = "src/index.ts";
const cliInput = "src/cli.ts";
const external = (id) => id.startsWith("node:");

export default [
  {
    input: libraryInput,
    output: [
      {
        file: "dist/index.js",
        format: "esm",
        sourcemap: true
      },
      {
        file: "dist/index.cjs",
        format: "cjs",
        sourcemap: true,
        exports: "named"
      }
    ],
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: "./tsconfig.json",
        declaration: false,
        declarationMap: false
      })
    ]
  },
  {
    input: cliInput,
    output: [
      {
        file: "dist/cli.js",
        format: "esm",
        sourcemap: true,
        banner: "#!/usr/bin/env node"
      }
    ],
    external,
    plugins: [
      resolve(),
      commonjs(),
      typescript({
        tsconfig: "./tsconfig.json",
        declaration: false,
        declarationMap: false
      })
    ]
  },
  {
    input: libraryInput,
    output: [{ file: "dist/index.d.ts", format: "es" }],
    plugins: [dts()]
  }
];
