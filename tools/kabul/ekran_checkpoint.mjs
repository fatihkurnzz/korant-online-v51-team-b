import { createHash, randomUUID } from 'node:crypto';
import { link, mkdir, readFile, realpath, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';

const sha = value => createHash('sha256').update(value).digest('hex');

function identity({ screen, faction, state, viewport, language, candidate, inputSha }) {
  if (
    typeof screen !== 'string' || !screen || typeof state !== 'string' || !state
    || !['sancak', 'ocak'].includes(faction) || !['tr', 'en'].includes(language)
    || !Array.isArray(viewport) || viewport.length !== 2
    || viewport.some(size => !Number.isSafeInteger(size) || size <= 0)
    || !/^[a-f0-9]{40}$/.test(candidate) || !/^[a-f0-9]{64}$/.test(inputSha)
  ) {
    throw new TypeError('Ekran checkpoint kimliği eksik veya geçersiz');
  }
  return { screen, faction, state, viewport, language, candidate, inputSha };
}

function checkpointPath(root, id) {
  return resolve(root, 'checkpoints', sha(JSON.stringify(id)) + '.json');
}

async function artifactHash(root, artifact) {
  if (typeof artifact !== 'string' || isAbsolute(artifact)) {
    throw new TypeError('Kanıt dosyasının göreli yolu gerekli');
  }
  const path = await realpath(resolve(root, artifact));
  const rel = relative(root, path);
  if (!rel || rel === '..' || rel.startsWith('../') || isAbsolute(rel)) {
    throw new TypeError('Kanıt dosyası çıktı dizini dışında');
  }
  return sha(await readFile(path));
}

export async function readCheckpoint(rootPath, request) {
  const id = identity(request);
  try {
    const root = await realpath(rootPath);
    const record = JSON.parse(await readFile(checkpointPath(root, id), 'utf8'));
    if (JSON.stringify(record.id) !== JSON.stringify(id) || !Object.keys(record.artifacts).length) {
      return null;
    }
    for (const [artifact, hash] of Object.entries(record.artifacts)) {
      if (await artifactHash(root, artifact) !== hash) return null;
    }
    return record;
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError || error instanceof TypeError) return null;
    throw error;
  }
}

export async function saveCheckpoint(rootPath, request, files) {
  const id = identity(request);
  const root = await realpath(rootPath);
  if (!Array.isArray(files) || !files.length || new Set(files).size !== files.length) {
    throw new TypeError('Benzersiz ham kanıt dosyaları gerekli');
  }
  const artifacts = Object.create(null);
  for (const artifact of [...files].sort()) {
    artifacts[artifact] = await artifactHash(root, artifact);
  }
  const text = JSON.stringify({ id, artifacts }, null, 2) + '\n';
  const folder = resolve(root, 'checkpoints');
  await mkdir(folder, { recursive: true });
  const target = checkpointPath(root, id);
  const temp = resolve(folder, randomUUID() + '.tmp');
  await writeFile(temp, text, { flag: 'wx' });
  try {
    await link(temp, target);
  } catch (error) {
    if (error.code !== 'EEXIST' || await readFile(target, 'utf8') !== text) throw error;
  } finally {
    await unlink(temp);
  }
  return target;
}
