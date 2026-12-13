import csv,re,sys
src=sys.argv[1]; out=sys.argv[2]
R=[ # (desen, hedef, not)
(r'Sunucu_Secimi|1_server','KALDIRILDI (sunucu seçimi) / Sunucu Bilgileri ayrı → YENİ-11','1_server=Sunucu Bilgileri paneli'),
(r'starterOpen','KALDIRILDI (İlk Alım Paketi)',''),
(r'Ortak_Yukleme|t_yukleme|t_acilis','E001',''),
(r'Ayarlar_Grafik|settings','E006',''),
(r'Menu_Cekmecesi','E006',''),
(r'Karakter_Secme','E003',''),(r'Karakter_Olusturma|t_olustur','E004 (+05 korunur)',''),
(r'Profil|e_x_profile','E005',''),
(r'Yemin_Pazari|b_b_bina2_portal|e_sahne_gateCarsi','E007',''),
(r'Klan_Obasi|c_c_klanbina_portal|e_sahne_goKlan','E008a/b',''),
(r'Baskent_Ana_Ekran|1_hub|2_hotbar','03/04 (korunur)',''),
(r'gateMenu|portalMenu|gatePvp|gateDestan','E009',''),
(r'Diyar_Haritasi|Diyarin_Hali|diyarMap','E010',''),
(r'Kral_Otagi|2_otag|npcKing','E011a/b','npcKing=kral diyaloğu → ayrıca E020 kompozisyonu'),
(r'^Han$','E012',''),(r'Ahir','E013',''),(r'Iksirci','E014',''),(r'Karaborsa|karaborsa','E015',''),(r'Kader_Carki','E016',''),
(r'Tuccar_Halvor|c_sarf','E017',''),(r'c_silah|c_zirh|c_taki','E018',''),(r'Balik|pier','E019',''),
(r'Yashka|yashka','E020',''),(r'Bagimsiz_Canta','E021',''),(r'Basarimlar|achs|g_koleksiyon','E024','Koleksiyon ödülleri penceresi ayrı (YENİ)'),
(r'karakter__tab_unvan','E023',''),(r'Karakter_Ustalik|Yetenekler_Agac|g_yetenek|1_karakter$','06/07/08 (korunur)',''),
(r'questLog|1_quests$','E025',''),(r'quests__tab|calendar','E026/E062',''),
(r'Ogretici|t_adim|t_sonrasi','E027 (savaş adımları: E042)',''),
(r'Vahran_Destani|f_destan','19/20 (korunur)',''),
(r'Ansiklopedi|rehber|g_rehber','18 + E029',''),
(r'Savas_Oncesi_VS|_vs$','E030',''),
(r'PVE_Bolgeler|d_d_bolge','11 + E031',''),(r'PVE_Zindanlar|b07_zindanlar|baskin__tab_dungeons','11 + E031',''),
(r'zindan_depth','E032',''),(r'zindan_kule','E033',''),(r'zindan_rift','E034',''),
(r'Dunya_Baskini|1_baskin$','E036',''),(r'f_avci','E037',''),(r'Tas_Yemini|monument','E038 / 14 (Taş Yemini unvan sekmeleri)','monument=Taş Yemini unvanlar penceresi; E038 baskın ayrı'),
(r'Kristal_Nobeti|1_nobet','E039',''),(r'e_x_kesif','E040',''),
(r'Savas_Ici|savas|boss_savas','09 + E042',''),(r'Savas_Sonucu_Zafer|boss_sonuc|pvp_sonuc','10 (+E043 yenilgi)',''),(r'savas_dokumu','E043',''),
(r'Meydan_Dovus|hall__tab_feud|hall__tab_def|1_hall$','12 + E044',''),(r'Meydan_Marketi|Meydan_San|hall__tab_shop','E045',''),(r'Meydan_Sezonu|season','E046',''),
(r'Siralama|rank__','E047','Sıralama ödülleri penceresi ayrı (YENİ)'),
(r'clanhq|1_clan|c_c_klan_tab_hq|^Klan$','E050',''),(r'klan_tab_(genel|uyeler|hazine)','E051',''),(r'klan_tab_dukkan','E052',''),
(r'k_sancak','E053',''),(r'klan_tab_av','E054',''),(r'k_hisar','E055',''),
(r'Oyuncu_Pazari|1_market','17 + E056',''),(r'Arkadaslar|friends','E057',''),(r'Posta|mail__','E058',''),(r'Sohbet|chatOpen','E059',''),
(r'Premium|1_shop','E060',''),(r'Yakut_Al|yakutMenu','E061',''),(r'Takvim','E062',''),(r'Cevrimici','E063',''),(r'Promosyon','E064',''),
(r'Duyurular|Bildirimler|news|notifs','E065',''),
(r'Buyuk_Ors','15 (korunur; yalnız + Basma)',''),(r'Maden','16 (korunur)',''),(r'zaferAniti|2_anit|f_anit','13/14 + E049',''),
]
w=csv.writer(open(out,'w',newline='',encoding='utf-8'))
w.writerow(['Kare_ID','ZIP_yolu','Halk','Taslak_hedef_Opus','Opus_notu','GEMINI_hedef_dosya','GEMINI_tema','GEMINI_durum','GEMINI_istisna_gerekce'])
n=0;bos=0
for r in csv.reader(open(src,encoding='utf-8-sig'),delimiter=';'):
    if r[0]=='Kare_ID': continue
    p=r[1]; halk='Elentha' if 'elentha' in p.lower() else 'Kragmir' if 'kragmir' in p.lower() else 'Ortak'
    ad=re.sub(r'\.jpg$','',p.split('/')[-1]); ad=re.sub(r'_(Elentha|Kragmir)','',ad)
    hedef=note=''
    for pat,h,nt in R:
        if re.search(pat,ad): hedef,note=h,nt; break
    if not hedef: hedef='EŞLENEMEDİ'; bos+=1
    w.writerow([r[0],p,halk,hedef,note,'','','',''])
    n+=1
print(n,'satır, eşlenemeyen',bos)
