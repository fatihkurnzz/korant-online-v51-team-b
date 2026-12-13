<div align="center">
  <img src="https://raw.githubusercontent.com/fatihkurnzz/korant-online-v51-team-b/4739e123fb9011b92caf7908481c9573ae96904a/kullanici_kabul/gorsel/varlik/arma/ambl_logo_k.webp" alt="Korant Online logosu" width="120" />
  <h1>KORANT ONLINE</h1>
  <p><strong>Dark Fantasy · Mobile RPG</strong></p>
  <p>İki halk. Sekiz uzmanlık. Tek kader.</p>
  <p>
    <img alt="Sürüm V51" src="https://img.shields.io/badge/Sürüm-V51-b89a62?style=flat-square" />
    <img alt="Geliştirme aşamasında" src="https://img.shields.io/badge/Durum-Geliştirme_aşamasında-555555?style=flat-square" />
    <img alt="Team B" src="https://img.shields.io/badge/Ekip-Team_B-344663?style=flat-square" />
  </p>
  <p><a href="https://korantonline.com.tr">Resmî internet sitesi</a></p>
</div>

---

## Oyun hakkında

**Korant Online**, savaş, karakter gelişimi, strateji, ekonomi ve keşif üzerine kurulu karanlık fantezi temalı bir mobil RPG oyunudur. Vahran'ın dünyasında tarafını seç, karakterini geliştir ve halkının kaderi için mücadele et.

## İki halk

<table align="center">
  <tr>
    <td align="center" width="50%">
      <img src="https://raw.githubusercontent.com/fatihkurnzz/korant-online-v51-team-b/4739e123fb9011b92caf7908481c9573ae96904a/oyun-son/img/v51_armalar/amblem_elentha_g8.webp" alt="Elentha çift başlı kartal arması" width="132" />
      <h3>ELENTHA</h3>
      <p><strong>İnsanlar</strong></p>
    </td>
    <td align="center" width="50%">
      <img src="https://raw.githubusercontent.com/fatihkurnzz/korant-online-v51-team-b/4739e123fb9011b92caf7908481c9573ae96904a/oyun-son/img/v51_armalar/amblem_kragmir_g8.webp" alt="Kragmir alevli göz arması" width="132" />
      <h3>KRAGMİR</h3>
      <p><strong>Orklar</strong></p>
    </td>
  </tr>
</table>

## Oyun özellikleri

| Karakter ve gelişim | Dünya ve savaş |
| :--- | :--- |
| Savaşçı, Büyücü, Rahip, Suikastçı | PvP ve PvE savaşları |
| 4 sınıf ve 8 uzmanlık | Sancak Savaşı ve Anıt Savaşı |
| 12–65 seviye karakter gelişimi | Hisar Kuşatması ve Kristal Nöbeti |
| Eşya geliştirme ve ekonomi | Dünya Baskını ve Avcı Seferi |
| Klanlar ve stratejik ilerleme | Vahran Destanı ve keşif |

## Geliştirme

Korant Online V51 — Team B. Proje aktif geliştirme aşamasındadır.

Koordinasyon dalı: [team-b/integration](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/team-b/integration). Mevcut ürün geliştirme dalı: [team-b/batu-devam](https://github.com/fatihkurnzz/korant-online-v51-team-b/tree/team-b/batu-devam).

Geliştirici ve denetçi görevleri için [güncel bağlayıcı talimat](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/team-b/integration/docs/B_KOORDINASYON/GUNCEL_BAGLAYICI_TALIMAT.md) esas alınır. `main` dalı güncel ürün adayı veya kabul kanıtı değildir.

<details>
<summary>Geliştirici araçları ve kurulum bilgileri</summary>

Claude Code için mevcut skill ve agent koleksiyonları `vendor/` altında git submodule olarak bulunur. `.claude/skills/` ve `.claude/agents/` bağlantıları korunur.

| Araç | Konum |
| :--- | :--- |
| [anthropics/skills](https://github.com/anthropics/skills) | `vendor/anthropic-skills` |
| [obra/superpowers](https://github.com/obra/superpowers) | `vendor/superpowers` |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | `vendor/awesome-gamedev-agent-skills` |
| [donchitos/claude-code-game-studios](https://github.com/donchitos/claude-code-game-studios) | `vendor/claude-code-game-studios` |

```sh
git clone --branch team-b/integration --recurse-submodules https://github.com/fatihkurnzz/korant-online-v51-team-b.git
# veya mevcut klonda:
git submodule update --init
```

Submodule sürümlerini gerekçesiz güncelleme; dondurulmuş bağımlılıkları koru. Yetkili teknik başlangıç ve devir kuralları güncel geliştirme dalındaki belgelerde kayıtlıdır.

</details>

---

<div align="center">
  <strong>KORANT ONLINE</strong><br/>
  <a href="https://korantonline.com.tr">korantonline.com.tr</a><br/>
  <sub>© 2026 Korant Online</sub>
</div>
