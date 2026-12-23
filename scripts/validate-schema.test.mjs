/*
SPDX-FileCopyrightText: 2026 Humdek, University of Bern
SPDX-License-Identifier: MPL-2.0
*/
/**
 * CLI coverage for scripts/validate-schema.mjs: valid data, one invalid file,
 * a later invalid file among several, and a missing file.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'validate-schema.mjs');

const SCHEMA = {
  type: 'object',
  required: ['name'],
  properties: { name: { type: 'string' } },
  additionalProperties: false,
};

function run(args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
}

function withTemp(fn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'validate-schema-'));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('valid data gives exit 0', () => {
  withTemp((dir) => {
    const schema = path.join(dir, 'schema.json');
    const data = path.join(dir, 'ok.json');
    writeFileSync(schema, JSON.stringify(SCHEMA), 'utf8');
    writeFileSync(data, JSON.stringify({ name: 'ok' }), 'utf8');
    const result = run([schema, data]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /schema ok/);
  });
});

test('invalid data gives exit 1 and names the file and the path of the error', () => {
  withTemp((dir) => {
    const schema = path.join(dir, 'schema.json');
    const data = path.join(dir, 'bad.json');
    writeFileSync(schema, JSON.stringify(SCHEMA), 'utf8');
    writeFileSync(data, JSON.stringify({ name: 1 }), 'utf8');
    const result = run([schema, data]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /bad\.json/);
    assert.match(result.stderr, /\/name/);
  });
});

test('two files where only the second is invalid give exit 1', () => {
  withTemp((dir) => {
    const schema = path.join(dir, 'schema.json');
    const first = path.join(dir, 'first.json');
    const second = path.join(dir, 'second.json');
    writeFileSync(schema, JSON.stringify(SCHEMA), 'utf8');
    writeFileSync(first, JSON.stringify({ name: 'ok' }), 'utf8');
    writeFileSync(second, JSON.stringify({}), 'utf8');
    const result = run([schema, first, second]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /first\.json/);
    assert.match(result.stderr, /second\.json/);
  });
});

test('a missing file gives exit 2', () => {
  withTemp((dir) => {
    const schema = path.join(dir, 'schema.json');
    writeFileSync(schema, JSON.stringify(SCHEMA), 'utf8');
    const result = run([schema, path.join(dir, 'missing.json')]);
    assert.equal(result.status, 2);
  });
});
