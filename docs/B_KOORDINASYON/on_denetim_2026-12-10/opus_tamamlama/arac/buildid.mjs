// TECH-04b: buildId() yalnız shared/ mi karmalıyor? Kopyada js/ ve shared/ dosyasına birer satır eklenir, kimlik karşılaştırılır.
import fs from 'node:fs'; const [K, B] = process.argv.slice(2); const { buildId } = await import(K + '/sunucu/sunucu.mjs');
const a = buildId(B); fs.appendFileSync(B + '/js/ui-core.js', '\n// degisti\n'); const b = buildId(B); fs.appendFileSync(B + '/shared/util.js', '\n// degisti\n'); const c = buildId(B);
console.log(JSON.stringify({ ilk: a, js_degisince: b, shared_degisince: c, js_degisikligi_kimligi_degistirdi: a !== b, shared_degisikligi_kimligi_degistirdi: b !== c }));
