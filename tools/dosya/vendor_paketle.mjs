// Dosya sınırı (docs/fable/DOSYA_SINIRI.md): three.js r160 örnek eklentilerinin (examples/jsm, 17 dosya) tek ES modülü:
// oyun-son/vendor/three/addons.js. Kod esbuild ile birleştirilir (küçültme YOK; davranış aynı); three.module.min.js dışarıda kalır.
// Eklentiler açılışta zaten statik import ile (engine3d/skinned/models) yükleniyordu: ağ ve değerlendirme davranışı değişmez.
// Kaynak: oyun-son/_tasarim/arsiv/vendor/three/ (özgün dosyalar + LICENSE). Gereken: esbuild (NODE_PATH=/opt/npm-tools/node_modules).
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/dosya/vendor_paketle.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const esbuild = require('esbuild');
const OY = path.resolve(process.argv[2] || 'oyun-son'), AR = path.join(OY, '_tasarim/arsiv/vendor/three'), CIK = path.join(OY, 'vendor/three/addons.js');
const giris = `export { EffectComposer } from './examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from './examples/jsm/postprocessing/RenderPass.js';
export { UnrealBloomPass } from './examples/jsm/postprocessing/UnrealBloomPass.js';
export { OutputPass } from './examples/jsm/postprocessing/OutputPass.js';
export { FBXLoader } from './examples/jsm/loaders/FBXLoader.js';
export { GLTFLoader } from './examples/jsm/loaders/GLTFLoader.js';
export * as SkeletonUtils from './examples/jsm/utils/SkeletonUtils.js';
`;
const lisans = fs.readFileSync(path.join(AR, 'LICENSE.txt'), 'utf8').trim();
const r = await esbuild.build({ stdin: { contents: giris, resolveDir: AR, sourcefile: 'addons-giris.js', loader: 'js' }, bundle: true, format: 'esm',
  write: false, minify: false, legalComments: 'inline', target: 'es2020', logLevel: 'warning',
  plugins: [{ name: 'three-dis', setup(b) { b.onResolve({ filter: /three\.module\.min\.js$/ }, () => ({ path: './build/three.module.min.js', external: true })); } }] });
const ust = `/*! OTOMATİK ÜRETİLİR (tools/dosya/vendor_paketle.mjs) — elle düzenleme. three.js r160 examples/jsm eklentileri (EffectComposer, RenderPass,\n * UnrealBloomPass, OutputPass, FBXLoader, GLTFLoader, SkeletonUtils ve bağımlılıkları) tek modülde. Özgün dosyalar: _tasarim/arsiv/vendor/three/.\n *\n * three.js LICENSE (vendor/three/LICENSE.txt'nin tam metni):\n *\n${lisans.split('\n').map(x => ' * ' + x).join('\n').replace(/ +$/gm, '')}\n */\n`;
fs.writeFileSync(CIK, ust + r.outputFiles[0].text);
console.log(JSON.stringify({ cikti: path.relative(OY, CIK), bayt: fs.statSync(CIK).size, uyari: r.warnings.length }));
