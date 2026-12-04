import EmbeddedPostgres from 'embedded-postgres';
import { mkdtemp, rm } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const databaseDir = await mkdtemp('/tmp/korant-pg-');
const user = 'korant';
const password = randomBytes(24).toString('hex');
const port = Number(process.env.KORANT_PG_PORT || 55432);
const database = 'korant_test';
const postgres = new EmbeddedPostgres({
  databaseDir, user, password, port, autoRehydrateSymlinks: true,
  authMethod: 'scram-sha-256',
  postgresFlags: ['-h', '127.0.0.1', '-k', databaseDir],
  onLog: () => {},
});
let started = false;
try {
  await postgres.initialise();
  await postgres.start();
  started = true;
  await postgres.createDatabase(database);
  const env = { ...process.env, DATABASE_URL: `postgres://${user}:${password}@127.0.0.1:${port}/${database}` };
  process.exitCode = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--test', '--test-concurrency=1', ...process.argv.slice(2)], { env, stdio: 'inherit' });
    child.once('error', reject);
    child.once('close', code => resolve(code ?? 1));
  });
} finally {
  if (started) await postgres.stop();
  await rm(databaseDir, { recursive: true, force: true });
}
