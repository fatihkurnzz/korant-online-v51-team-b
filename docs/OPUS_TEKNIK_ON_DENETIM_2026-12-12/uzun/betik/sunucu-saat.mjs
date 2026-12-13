// UZN denetimi: GERÇEK sunucu süreci (sunucu/sunucu.mjs createServer + makeStore, değişmemiş kod); tek fark saat kaynağı:
// now = Date.now() + SAAT_DOSYA içindeki ms kayması (dosya yoksa 0). Hafta dönümü / ferman aralığı için saat ileri alınır.
// Ortam: PORT, DATABASE_URL (PG), SAAT_DOSYA, DD_BOTS, DD_SWEEP_MS, DD_API_RPS … (sunucu.mjs ile aynı).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { createServer, makeStore } = await import(path.join(KOK, 'sunucu/sunucu.mjs'));
const SD = process.env.SAAT_DOSYA || ''; let m = -1, ofs = 0;
const now = () => { if (SD) { try { const st = fs.statSync(SD); if (st.mtimeMs !== m) { m = st.mtimeMs; ofs = +fs.readFileSync(SD, 'utf8') || 0; } } catch { ofs = 0; } } return Date.now() + ofs; };
const store = await makeStore();
const s = createServer(store, { now }); const port = +(process.env.PORT || 8080);
s.listen(port, () => console.log(`[sunucu] Korant ${s.build} · ${process.env.DATABASE_URL ? 'PostgreSQL' : 'dosya deposu'} · http://localhost:${port}`));
const kapat = async () => { s.close(); await store.close?.(); process.exit(0); };
process.on('SIGINT', kapat); process.on('SIGTERM', kapat);
