# REV04 Fable — GitHub tek devir (12.12.2026)

**Drive kullanılmayacak.** Bu dosya yalnız taşıma yöntemini değiştirir. Özgün görev ZIP'i ve altı grafik ZIP'i bayt düzeyinde aynıdır. Görev ZIP'i içindeki Drive URL'leri ve erişim yönergeleri tarihsel; bu GitHub yönergesi §1'e üstündür. Diğer bütün ürün kararları, danışmanlık hükümleri, entegrasyon ve kabul koşulları aynen geçerlidir.

Ürün dalı: `team-b/batu-devam`. Bu dal yalnız kaynak devri; merge etme, yayın kümesine ekleme. Mevcut GitHub deposundan devir dalını fetch et, ilgili dizini geçici bir klasöre çıkar ve betiği çalıştır:

```bash
git fetch origin refs/heads/team-b/rev04-fable-devir
DEVIR=$(mktemp -d)
git archive FETCH_HEAD docs/B_KOORDINASYON/varlik_devir/rev04_fable_2026-12-12 | tar -x -C "$DEVIR"
python3 "$DEVIR/docs/B_KOORDINASYON/varlik_devir/rev04_fable_2026-12-12/01_GERI_KUR.py" "$DEVIR/REV04_GERI_KURULAN"
```

Betiğin 6/6 ZIP, 75/75 parça, 2340/2340 kaynak, görev ZIP doğrulaması PASS olmadan entegrasyona başlama. Ardından `$DEVIR/REV04_GERI_KURULAN/GOREV/00_BASLA.md` ve bütün eklerini oku. Kaynak kökleri TABAN, EK_URETIM, KAPANIS ayrı tutulur. Drive veya başka dosya gerekmez; önceki GitHub kaynakları görev belgesinde zaten bağlantılı. Ürün dalında kaldığın yerden devam et. Yeni pilot, ara onay, danışmanlık turu yok. Önce oynanabilirlik, sonra performans. P7–P10 planı değişmez. Bu aktarım ürün kabulü değildir.
