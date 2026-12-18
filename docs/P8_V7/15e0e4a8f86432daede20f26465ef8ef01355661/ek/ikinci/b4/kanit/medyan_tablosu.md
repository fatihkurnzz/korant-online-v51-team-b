/tmp/claude-0/s/333146627877/scratchpad/b4ikinci/ozet.js:5
for (const a of f) { const d=JSON.parse(fs.readFileSync('olcum/'+a)); for (const t of ['soguk','sicak']) { const m=d.medyan[t]; const k=d.kosular.map(x=>x[t]);
                                                                                                                           ^

TypeError: Cannot read properties of undefined (reading 'soguk')
    at Object.<anonymous> (/tmp/claude-0/s/333146627877/scratchpad/b4ikinci/ozet.js:5:124)
    at Module._compile (node:internal/modules/cjs/loader:1781:14)
    at Object..js (node:internal/modules/cjs/loader:1913:10)
    at Module.load (node:internal/modules/cjs/loader:1505:32)
    at Function._load (node:internal/modules/cjs/loader:1309:12)
    at wrapModuleLoad (node:internal/modules/cjs/loader:254:19)
    at Function.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:171:5)
    at node:internal/main/run_main_module:36:49

Node.js v22.23.5
