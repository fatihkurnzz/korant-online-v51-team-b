import { pathToFileURL } from 'node:url';
globalThis.__S1H = { m: Number(process.env.HM), cd: Number(process.env.HCD) };
if (process.env.HM) {
  const { MODES } = await import(pathToFileURL('/tmp/claude-0/s/353143847047/scratchpad/kesif/oyun-son/shared/modes.js'));
  const asil = MODES.baskin.build;
  MODES.baskin.build = function (...a) { const s = asil.apply(this, a); const u = s.waves[0][0]; return { ...s, waves: [[{ ...u, skills: [...u.skills, 'x_kulcekic'] }]] }; };
}
