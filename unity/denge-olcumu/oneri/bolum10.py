# rapor metninden Astra paketinin 10. bölümünü kurar
import json
S='/tmp/claude-0/s/333146627877/scratchpad'; R=open(S+'/denge2/ONERI_10.md').read(); T=json.load(open('/dev/shm/k/m/oneri_c8.json')); Y={'hucum10':'1,2','hancer10':'1,5'}; v=lambda x:f"{x:g}".replace('.',',')
bas="""# 10. Yeniden ölçüm ve iyileştirme önerileri (bilgi, uygulama değil)

**Astra için not:** 27 Aralık 2026 ölçümü. Kullanıcı yalnız ölçüm ve öneri istedi; hiçbiri uygulanmadı, hiçbiri onaylanmadı. **Kendiliğinden uygulama.** 1. önerinin değerleri ilk taslaktır, Sv 60-65'te yeni bir dengesizlik çıkarır. Oyunda geçerli değerler `veri/` klasöründeki ve 1-6. bölümlerdeki değerlerdir. Metindeki "sen" kullanıcıdır. 8. ve 9. bölümle çelişen öneride bu bölüm daha yenidir.

**Kullanıcı kararı (27 Aralık):** Şifacı'nın yalnız yaratığa işleyen altı saldırısı (`kutsama14`, `kutsama15`, `kutsama16`, `lanet14`, `lanet15`, `lanet16`) bilerek böyledir. Hata sayma, oyuncuya açma.

"""
kim="\n## Kimlikler\n\nDenenen vuruş çarpanları (ilk taslak, onaylanmadı).\n\n| Kimlik | Ad | Bugün | Oyuncuya | Yaratığa |\n|---|---|---|---|---|\n"+"\n".join(f"| `{t['kimlik']}` | {t['ad']} | {v(t['eski'])} | {v(t['yeni'])}{', bütün düşmanlar' if t['alan'] else ''} | {Y.get(t['kimlik'],v(t['eski']) if t['yalnizOyuncu'] else v(t['yeni']))}{', bütün düşmanlar' if t['alan'] else ''} |" for t in T)+"\n"
open(S+'/devir/belge/10_ONERI.md','w').write(bas+R+kim)
