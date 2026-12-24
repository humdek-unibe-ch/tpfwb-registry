#!/usr/bin/env node
/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
/**
 * Validate one JSON Schema against one or more JSON data files.
 *
 * Usage: node scripts/validate-schema.mjs <schema.json> <data.json> [more data files]
 *
 * Prints "schema ok    <file>" for a valid file, or
 * "<file>: <instancePath or (root)> <message>" for each error.
 * Exit 0 when every data file is valid, 1 when one is invalid, 2 when an
 * argument is missing or a file cannot be read or parsed.
 */
import { readFileSync } from 'node:fs';
import process from 'node:process';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node scripts/validate-schema.mjs <schema.json> <data.json> [more data files]');
  process.exit(2);
}

const [schemaFile, ...dataFiles] = args;

function loadJson(file) {
  let raw;
  try {
    raw = readFileSync(file, 'utf8');
  } catch (err) {
    console.error(`${file}: cannot be read (${err instanceof Error ? err.message : String(err)})`);
    process.exit(2);
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error(`${file}: cannot be parsed (${err instanceof Error ? err.message : String(err)})`);
    process.exit(2);
  }
}

const schema = loadJson(schemaFile);
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

let validate;
try {
  validate = ajv.compile(schema);
} catch (err) {
  console.error(`${schemaFile}: cannot be compiled (${err instanceof Error ? err.message : String(err)})`);
  process.exit(2);
}

let invalid = false;
for (const dataFile of dataFiles) {
  const data = loadJson(dataFile);
  if (validate(data)) {
    console.log(`schema ok    ${dataFile}`);
    continue;
  }
  invalid = true;
  for (const e of validate.errors ?? []) {
    console.error(`${dataFile}: ${e.instancePath || '(root)'} ${e.message}`);
  }
}

process.exit(invalid ? 1 : 0);
