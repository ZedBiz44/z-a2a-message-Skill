import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { allocateDailyJobId, mountainDate } from '../scripts/daily-job-id.mjs';

const first = new Date('2026-11-29T18:00:00Z');
const second = new Date('2026-11-30T18:00:00Z');
async function setup() { return fs.mkdtemp(path.join(os.tmpdir(), 'a2a-daily-test-')); }
test('concurrent allocations are unique and persisted; next day and reverse pair reset', async () => {
  const stateDir = await setup();
  const args = { sender: 'marsha', receiver: 'hannibal', stateDir, now: first };
  const jobs = await Promise.all(Array.from({length: 12}, () => allocateDailyJobId(args)));
  assert.equal(new Set(jobs).size, 12);
  assert.equal(await allocateDailyJobId(args), 'marsha-hannibal-20261129-100013');
  assert.equal(await allocateDailyJobId({...args, now: second}), 'marsha-hannibal-20261130-100001');
  assert.equal(await allocateDailyJobId({...args, sender: 'hannibal', receiver: 'marsha'}), 'hannibal-marsha-20261129-100001');
});
test('existing same-day saved files win over counter and older dates do not', async () => {
  const stateDir = await setup();
  await fs.writeFile(path.join(stateDir, 'marsha-hannibal-20261129-100021.json'), '{}');
  await fs.writeFile(path.join(stateDir, 'marsha-hannibal-20261128-100999.json'), '{}');
  assert.equal(await allocateDailyJobId({ sender:'marsha', receiver:'hannibal', stateDir, now:first }), 'marsha-hannibal-20261129-100022');
});
test('malformed counter and unsafe slugs fail closed', async () => {
  const stateDir = await setup();
  await fs.writeFile(path.join(stateDir, '_daily-job-counters.json'), 'broken');
  await assert.rejects(allocateDailyJobId({sender:'marsha',receiver:'hannibal',stateDir,now:first}), /unreadable/);
  await assert.rejects(allocateDailyJobId({sender:'../bad',receiver:'hannibal',stateDir,now:first}), /invalid_agent/);
});
test('date boundary uses Mountain calendar day', () => {
  assert.equal(mountainDate(new Date('2026-11-30T02:00:00Z')), '20261129');
  assert.equal(mountainDate(new Date('2026-11-30T18:00:00Z')), '20261130');
});
