import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

export function mountainDate(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Edmonton', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  return parts.year + parts.month + parts.day;
}

// Only allocates an identity. It never sends a message or alters existing jobs.
export async function allocateDailyJobId({ sender, receiver, stateDir, now = new Date() }) {
  if (![sender, receiver].every(x => typeof x === 'string' && SLUG.test(x))) throw new Error('invalid_agent_name');
  const date = mountainDate(now);
  const prefix = `${sender}-${receiver}-${date}-`;
  if (!ID.test(prefix + '100001')) throw new Error('job_id_too_long');
  await fs.mkdir(stateDir, { recursive: true, mode: 0o700 });
  const stat = await fs.lstat(stateDir);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('unsafe_counter_directory');
  const lockPath = path.join(stateDir, '_daily-job-counters.lock');
  const counterPath = path.join(stateDir, '_daily-job-counters.json');
  let lock;
  const started = Date.now();
  while (!lock) {
    try { lock = await fs.open(lockPath, 'wx', 0o600); }
    catch (err) {
      if (err.code !== 'EEXIST') throw err;
      if (Date.now() - started > 5000) throw new Error('job_counter_busy');
      await new Promise(resolve => setTimeout(resolve, 20));
    }
  }
  let temporary;
  try {
    let counters = { version: 1, counters: {} };
    try {
      const counterStat = await fs.lstat(counterPath);
      if (!counterStat.isFile() || counterStat.isSymbolicLink() || counterStat.size > 1024 * 1024) throw new Error('unreadable_job_counters');
      counters = JSON.parse(await fs.readFile(counterPath, 'utf8'));
    } catch (err) { if (err.code !== 'ENOENT') throw new Error('unreadable_job_counters'); }
    if (counters.version !== 1 || !counters.counters || typeof counters.counters !== 'object' || Array.isArray(counters.counters)) throw new Error('unreadable_job_counters');
    const key = `${sender}|${receiver}|${date}`;
    let last = counters.counters[key] ?? 100000;
    if (!Number.isSafeInteger(last) || last < 100000) throw new Error('invalid_job_counter');
    for (const name of await fs.readdir(stateDir)) {
      if (!name.startsWith(prefix)) continue;
      // Existing native/webhook jobs and retained assignment/rejected copies.
      const match = /^(\d{6,})(?:[-.]|$)/.exec(name.slice(prefix.length));
      if (!match) continue;
      const number = Number(match[1]);
      if (!Number.isSafeInteger(number)) throw new Error('invalid_job_counter');
      last = Math.max(last, number);
    }
    const next = last + 1;
    if (!Number.isSafeInteger(next)) throw new Error('job_counter_exhausted');
    const job = prefix + next;
    if (!ID.test(job)) throw new Error('job_id_too_long');
    counters.counters[key] = next;
    temporary = counterPath + '.' + randomUUID() + '.tmp';
    const file = await fs.open(temporary, 'wx', 0o600);
    try { await file.writeFile(JSON.stringify(counters) + '\n'); await file.sync(); }
    finally { await file.close(); }
    await fs.rename(temporary, counterPath);
    temporary = undefined;
    if (process.platform !== 'win32') {
      const directory = await fs.open(stateDir, 'r');
      try { await directory.sync(); } finally { await directory.close(); }
    }
    return job;
  } finally {
    if (temporary) await fs.unlink(temporary).catch(() => {});
    await lock.close();
    await fs.unlink(lockPath);
  }
}
