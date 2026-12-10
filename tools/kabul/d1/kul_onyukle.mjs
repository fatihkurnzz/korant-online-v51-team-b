// D-1 / S1 üçüncü deneme (Kül Öfkesi) ölçüm ön yükleyicisi. Ön kayıt: docs/B_KOORDINASYON/kanit_fable/b6/D1_S1_ON_KAYIT_3.md.
// BASKIN.ofke değerini YALNIZ ölçüm sürecinde değiştirir (kaynağa yazmaz): aday taraması ve "kapalı" taban karşılaştırması için.
//   S1K=kapali                      → BASKIN.ofke = null (taban; kaynakta seçili değer olsa da)
//   S1K=from,full,turn,step,cap,hit → BASKIN.ofke = { … }     (ör. S1K=50,65,36,0.1,10,0.3)
//   S1K verilmezse dokunmaz (kaynaktaki değer).
//   node --import ./tools/kabul/d1/kul_onyukle.mjs <araç> …     (ortam: S1K, S1_KOK)
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export async function kulUygula(kok, S1K) {
  const { BASKIN } = await import(pathToFileURL(resolve(kok, 'shared', 'baskin.js')));
  if (!('ofke' in BASKIN)) throw Error('BASKIN.ofke yok: kaynak Kül Öfkesi tesisatını taşımıyor');
  if (S1K === undefined || S1K === '') return BASKIN.ofke;
  if (S1K === 'kapali') { BASKIN.ofke = null; return null; }
  const x = String(S1K).split(',').map(Number);
  if (x.length !== 6 || x.some(v => !Number.isFinite(v))) throw Error('S1K = from,full,turn,step,cap,hit olmalı');
  const [from, full, turn, step, cap, hit] = x;
  if (!(full > from) || !Number.isInteger(turn) || turn < 1 || turn >= 60 || !(step > 0) || !Number.isInteger(cap) || cap < 1 || !(hit > 0 && hit < 1)) throw Error('S1K aralık dışı');
  BASKIN.ofke = { from, full, turn, step, cap, hit };
  return BASKIN.ofke;
}

if (process.env.S1K !== undefined && process.env.S1K !== '') {
  const K = await kulUygula(process.env.S1_KOK || 'oyun-son', process.env.S1K);
  process.stderr.write(`kul_onyukle: BASKIN.ofke=${JSON.stringify(K)}\n`);
}
