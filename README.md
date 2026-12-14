<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/bozkiredu-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/bozkiredu-black.png" />
    <img alt="BozkırEdu" src="./public/brand/bozkiredu-black.png" height="44" />
  </picture>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/konplr-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/konplr-black.png" />
    <img alt="KonPLR" src="./public/brand/konplr-black.png" height="40" />
  </picture>
</p>

<h3 align="center">KonPLR — BozkırEdu ücretsiz, çevrimdışı ve ATS uyumlu A4 özgeçmiş, ön yazı ve MTAL staj dosyası stüdyosu</h3>

<p align="center">
  <strong>Canlı Uygulama:</strong> <a href="https://cv.bozkiredu.org">https://cv.bozkiredu.org</a> ·
  <strong>Depo:</strong> <a href="https://github.com/BozkirAI/cv">github.com/BozkirAI/cv</a> ·
  <strong>Geliştirici:</strong> Deniz Çınar Güven (BozkırAI / BozkırEdu)
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%C5%9Eablon-6%20A4%20Dizgi-000000?style=flat-square" alt="6 A4 Dizgi Şablonu" />
  <img src="https://img.shields.io/badge/PDF-Vekt%C3%B6rel%20Metin-000000?style=flat-square" alt="Vektörel Metin PDF" />
  <img src="https://img.shields.io/badge/ATS-%C3%87evrimd%C4%B1%C5%9F%C4%B1%20R%C3%B6ntgen-000000?style=flat-square" alt="Çevrimdışı ATS Röntgeni" />
  <img src="https://img.shields.io/badge/PWA-%C3%87evrimd%C4%B1%C5%9F%C4%B1%20Haz%C4%B1r-000000?style=flat-square" alt="Çevrimdışı PWA" />
  <img src="https://img.shields.io/badge/Lisans-MIT-000000?style=flat-square" alt="MIT Lisansı" />
</p>

<p align="center">
  <img src="./docs/assets/demo.gif" alt="KonPLR — BozkırEdu Özgeçmiş ve Staj Dosyası Stüdyosu canlı önizlemesi" width="960" />
</p>

> **Amaç:** Öğrencilerin, yeni mezunların ve profesyonellerin kart bilgisi vermeden, üyelik açmadan ve filigran görmeden ATS uyumlu A4 özgeçmiş, ön yazı (Cover Letter) ve MTAL 12. sınıf İşletmede Beceri Eğitimi staj dosyası hazırlayabilmesi.

**KonPLR** (`cv.bozkiredu.org`), **Deniz Çınar Güven** tarafından BozkırEdu ekosistemi için geliştirilen MIT lisanslı, sunucusuz bir web uygulamasıdır. Reklam, analitik veya arka uç veritabanı yoktur. Hazırladığınız özgeçmişler, varyantlar ve kırptığınız fotoğraflar yalnızca tarayıcınızda (`IndexedDB` ve `localStorage`) kalır.

Uygulama ilk açılışta tek tıkla incelenebilen 3 gerçekçi hazır profille gelir: **MTAL Bilişim Stajyeri**, **Yazılım Mühendisi** ve **Sağlık / Muhasebe Uzmanı**.

## İçinde neler var

### Bölünmüş canlı A4 dizgi stüdyosu
- Sol panelde Kişisel Bilgiler, Özet, MTAL Staj Bilgileri, Deneyim/Staj, Eğitim, Projeler ve Açık Kaynak, Teknik ve Sosyal Beceriler, Sertifikalar, Yabancı Dil, Referanslar, Ön Yazı ve ATS Röntgeni sekmeleri yer alır.
- Tüm CV bölümleri sürükle-bırak ya da klavye düğmeleriyle yeniden sıralanabilir ve tek tıkla gizlenebilir. Sıralama değiştiğinde hem sol liste hem de sağdaki canlı A4 kâğıdı eşzamanlı FLIP geçişiyle güncellenir.
- Sağ sahne gerçek `210 × 297 mm` A4 sayfa sınırlarını canlı gösterir. İçerik tek sayfayı aştığında 297 mm çizgisinde bakır taşma uyarısı belirir; **Tek Sayfaya Sığdır** düğmesi sayfa yoğunluğunu ve ölçeğini dengeler.
- Üst çubuktan şablon, yazı tipi, vurgu rengi, yoğunluk (`Sıkışık / Dengeli / Ferah`), CV başlık dili (`TR / EN`), BozkırEdu tema paletleri ve **Animasyonsuz / Düşük RAM** modu yönetilir.

### 6 profesyonel A4 dizgi şablonu ve vektörel PDF

| Şablon | Odak | ATS Uyumu |
| :--- | :--- | :--- |
| **Klasik Harvard / Akademik** | Tek sütunlu, sade hiyerarşili akademik ve kurumsal düzen | %100 tek sütun |
| **Modern Yazılım ve Mühendislik** | GitHub bağlantıları, teknoloji etiketleri ve ölçülebilir proje maddeleri | Yüksek |
| **Bozkır Editöryal İki Sütun** | BozkırEdu tipografi diliyle dar yan sütun ve geniş anlatım alanı | Editöryal |
| **MTAL 12. Sınıf Staj Özel** | Okul, Alan/Dal, atölye becerileri ve koordinatör öğretmen referansı | MTAL Staj |
| **Yeni Mezun / İlk İş** | Eğitim, proje ve sertifikaları deneyimin önüne taşıyan akış | Yüksek |
| **Uyumlu Ön Yazı (Cover Letter)** | Seçili CV şablonuyla aynı başlık, yazı tipi ve renkte resmi mektup | CV ile eşli |

- **Gerçek seçilebilir metinli PDF:** Çıktı ekran görüntüsü olarak alınmaz. Tarayıcının `@media print` A4 vektörel baskı motoruyla satır satır seçilebilir metin ve tıklanabilir e-posta, telefon, GitHub ve LinkedIn bağlantıları içeren temiz PDF üretilir. İsterseniz CV ve Ön Yazıyı tek başvuru paketi olarak arka arkaya yazdırabilirsiniz.
- **Tarayıcı içi fotoğraf kırpıcı ve vektörel QR:** Fotoğraflı veya fotoğafsız çalışma arasında geçiş yapabilir, fotoğrafınızı yuvarlak veya kare biçimde tarayıcıda kırpabilir ve sağ üst köşeye çevrimdışı üretilen vektörel SVG Portföy/GitHub QR kodu ekleyebilirsiniz.

### Çevrimdışı ATS ilan röntgeni ve çoklu varyantlar
- **Yerel ATS Uyumluluk Denetleyicisi:** Başvuracağınız iş veya staj ilanının metnini ATS Röntgeni sekmesine yapıştırdığınızda yerel Türkçe/İngilizce analiz motoru teknik anahtar kelimeleri çıkarır, 100 üzerinden eşleşme puanını hesaplar, eksik becerileri tek tıkla beceri listenize eklemenize izin verir ve sayısal etki içermeyen zayıf maddeleri işaretler.
- **Çoklu Versiyon Yönetimi:** Tek ana profili kopyalayarak farklı ilanlara özel varyantlar (örneğin `Yazılım Stajı CV`, `Teknik Destek CV`, `İngilizce CV`) oluşturabilirsiniz. Tüm profiller tek `.json` yedeği veya temiz `.md` (Markdown) dosyası olarak indirilebilir.

### İsteğe bağlı ücretsiz OpenRouter BYOK asistanı
- Varsayılan `openrouter/free` yönlendiricisiyle birlikte `nvidia/nemotron-3-ultra-550b-a55b:free`, `google/gemma-4-31b-it:free`, `google/gemma-4-26b-a4b-it:free` ve `nvidia/nemotron-3.5-lightning:free` ücretsiz model önayarları ve **Canlı Yenile** düğmesi bulunur.
- API anahtarı girmek istemeyenler **Anahtarsız İstemi Kopyala** düğmesiyle madde güçlendirme veya ilana özel ön yazı istemini kopyalayıp kendi tercih ettiği yapay zeka aracında kullanabilir.

## Kullanılan teknolojiler

React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Motion (`motion/react`), Lucide ikonları, yerel paketli `@fontsource-variable/plus-jakarta-sans` ve `@fontsource-variable/jetbrains-mono` yazı tipleri, sıfır bağımlılıklı yerel ISO/IEC 18004 QR SVG üreteci, Vitest, IndexedDB, localStorage ve PWA Service Worker.

## Kurulum ve doğrulama

```bash
# Bağımlılıkları kur
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Tip kontrolü
npm run typecheck

# Birim testleri (ATS motoru, bölüm sıralama/gizleme, TR-EN dönüşüm, JSON round-trip)
npm test

# Üretim derlemesi
npm run build

# Paket ve dağıtım bütçesi kontrolü
npm run check:budget
```

## Proje yapısı

```text
├── docs/assets/              # 960x540 uygulama demo GIF'i
├── public/
│   ├── brand/                # BozkırEdu ve KonPLR logoları, favicon ve og-cover.png
│   ├── _headers              # Cloudflare Pages güvenlik ve önbellek başlıkları
│   ├── manifest.webmanifest  # PWA manifesti
│   ├── robots.txt            # Arama motoru yönergeleri
│   ├── sitemap.xml           # Site haritası
│   └── sw.js                 # Çevrimdışı Service Worker
├── scripts/
│   └── check-budget.mjs      # JS/CSS/HTML gzip boyut bütçesi doğrulayıcı
├── src/
│   ├── components/
│   │   ├── editor/           # Sekmeli form editörü, FLIP sıralama, ATS Röntgeni
│   │   ├── preview/          # 6 A4 dizgi şablonu, taşma çizgisi, vektörel QR
│   │   ├── AiAssistantModal.tsx
│   │   ├── LandingPage.tsx
│   │   ├── PhotoCropperModal.tsx
│   │   └── StudioTopBar.tsx
│   ├── lib/                  # ATS motoru, IndexedDB/JSON/MD depo, QR, tema, OpenRouter, testler
│   └── types/                # TypeScript CV ve çalışma alanı tipleri
├── index.html                # Boot mürekkep perdesi, SEO meta, JSON-LD ve noscript
├── LICENSE                   # MIT Lisansı
└── vite.config.ts            # Vite + Vitest ve kod bölme yapılandırması
```

## Gizlilik ve lisans

KonPLR hiçbir kullanıcı verisini toplamaz, izleme çerezi bırakmaz ve harici bir sunucuya kayıt göndermez. İsteğe bağlı OpenRouter özelliği kullanıldığında yalnızca kullanıcının kendi tarayıcısından doğrudan `openrouter.ai` uç noktasına istek atılır.

Kaynak kod [MIT Lisansı](./LICENSE) (`Copyright (c) 2026 Deniz Çınar Güven (BozkırAI / BozkırEdu)`) altında dağıtılır.
