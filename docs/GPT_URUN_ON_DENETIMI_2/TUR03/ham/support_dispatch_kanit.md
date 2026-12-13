# TUR03 gerçek dispatch ek kanıtı
Kaynak: Drive KORANT_GEMINI_DOGRULANMIS_OYUN_ICERIGI.zip, 1109144 bayt; yerel SHA256 d7dceefe1c3b23f88acb1478809051d479b30d8a63f529bb757f1600aff9cc42; iç 138/138 SHA256 OK (137 JS + 00_OKU). Arşiv tabanı 838032c, güncel pin ile oyun-son ağacı eşliği devir ve koordinasyon kaydında mevcut. Aşağıdaki beş giriş modülü güncel pin üzerinden ayrıca Git blob ile eşlendi; tüm geçişli bağımlılıklara yeni tekil GitHub kontrolü yapılmadı.
[
  {
    "file": "game",
    "local": "8a12c88953914cfcd04e86bd306325d792db4a79",
    "remote": "8a12c88953914cfcd04e86bd306325d792db4a79",
    "equal": true
  },
  {
    "file": "world",
    "local": "5f109e2bab2ae88b16aea7624bbdfe0fa31cc5d5",
    "remote": "5f109e2bab2ae88b16aea7624bbdfe0fa31cc5d5",
    "equal": true
  },
  {
    "file": "account",
    "local": "598df42fda00c96187c283cc2cfac68d51f22315",
    "remote": "598df42fda00c96187c283cc2cfac68d51f22315",
    "equal": true
  },
  {
    "file": "memstore",
    "local": "3e140693e084d205bec5581d91ecbfca9b391ddf",
    "remote": "3e140693e084d205bec5581d91ecbfca9b391ddf",
    "equal": true
  },
  {
    "file": "destekops",
    "local": "de37ba7149e7cec7788e06abb32dc946e9827945",
    "remote": "de37ba7149e7cec7788e06abb32dc946e9827945",
    "equal": true
  }
]
Komut: node --experimental-default-type=module ham/support_dispatch.mjs. Node 22.16.0. RC=0; stderr boş; gerçek world.dispatch ve MemoryStore, iki halk, guard=false, adminDestek yalnız yerel fixture. HTTP/DOM/PG/yetki testi değildir.
Registry: game=90 world=120 account=4; unique=213 (tespit, çalıştırma kapsamı değil).
Ham sonuç:
{"caseId":"initial-empty","actual":0,"expected":0,"status":"PASS"}
{"caseId":"blank-subject","actual":"bad-text","expected":"bad-text","status":"PASS"}
{"caseId":"ticket-created","actual":1,"expected":1,"status":"PASS"}
{"caseId":"other-faction-cannot-read","actual":"no-ticket","expected":"no-ticket","status":"PASS"}
{"caseId":"immediate-reply-rate-limit","actual":"ticket-fast","expected":"ticket-fast","status":"PASS"}
{"caseId":"reply-visible","actual":2,"expected":2,"status":"PASS"}
{"caseId":"unread-badge","actual":1,"expected":1,"status":"PASS"}
{"caseId":"answered-status","actual":"answered","expected":"answered","status":"PASS"}
{"caseId":"read-badge-cleared","actual":0,"expected":0,"status":"PASS"}
{"caseId":"closed-status","actual":"closed","expected":"closed","status":"PASS"}
{"caseId":"closed-cannot-reply","actual":"ticket-closed","expected":"ticket-closed","status":"PASS"}
{"caseId":"news-visible-both","actual":[1,1],"expected":[1,1],"status":"PASS"}
{"caseId":"news-read-per-player","actual":[0,1],"expected":[0,1],"status":"PASS"}
{"type":"summary","pass":13,"scope":"shared dispatch + MemoryStore; admin fixture only; no HTTP/browser; guard false"}
Yerel özgün JSONL (registry dahil) SHA256 e84a4bc4af5d15c531dac820529506c4168f3e0d7d9e504f7e861aed5f6992f5; betik a2a75a2e315473ca77d8904cab06d482dab27c25f4b67a1bf24bd57c427c9c3c; RC 9a271f2a916b0b6ee6cecb2426f0b3206ef074578be55d9bc94f6f3fe3ab86aa. Özgün dosyalar yerel kanıt ZIP'inde. GPT2-001 UI aday kusurunu bu PASS kapatmaz.
