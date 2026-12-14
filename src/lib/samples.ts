import type { CVDocument, SectionConfig, SectionId } from "../types/cv";

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: "summary", visible: true },
  { id: "mtal", visible: false },
  { id: "experience", visible: true },
  { id: "education", visible: true },
  { id: "projects", visible: true },
  { id: "skills", visible: true },
  { id: "certificates", visible: true },
  { id: "languages", visible: true },
  { id: "references", visible: true },
];

export function reorderSections(
  sections: SectionConfig[],
  fromIndex: number,
  toIndex: number
): SectionConfig[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= sections.length ||
    toIndex >= sections.length
  ) {
    return sections;
  }
  const copy = [...sections];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function toggleSectionVisibility(
  sections: SectionConfig[],
  id: SectionId
): SectionConfig[] {
  return sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s));
}

export function createSampleProfiles(): CVDocument[] {
  const now = "2026-09-01T09:00:00.000Z";

  const mtalIntern: CVDocument = {
    id: "sample-mtal-bilisim",
    name: "MTAL Bilişim Stajyeri",
    updatedAt: now,
    templateId: "mtal-intern",
    pairedCvTemplateId: "mtal-intern",
    fontId: "sans",
    accentColor: "#111827",
    density: "balanced",
    language: "tr",
    showPhoto: false,
    photoShape: "circle",
    showQr: true,
    qrUrl: "https://github.com/kerem-yilmaz-mtal",
    fitScale: 1,
    sections: [
      { id: "summary", visible: true },
      { id: "mtal", visible: true },
      { id: "projects", visible: true },
      { id: "skills", visible: true },
      { id: "education", visible: true },
      { id: "experience", visible: true },
      { id: "certificates", visible: true },
      { id: "languages", visible: true },
      { id: "references", visible: true },
    ],
    personal: {
      fullName: "Kerem Yılmaz",
      title: "12. Sınıf Bilişim Teknolojileri Öğrencisi · Yazılım Geliştirme Stajyeri",
      email: "kerem.yilmaz@ornek.edu.tr",
      phone: "+90 532 418 72 90",
      location: "Ankara, Türkiye",
      website: "https://keremyilmaz.dev",
      github: "github.com/kerem-yilmaz-mtal",
      linkedin: "linkedin.com/in/kerem-yilmaz-mtal",
      photoDataUrl: "",
      mtalSchool: "Atatürk Mesleki ve Teknik Anadolu Lisesi",
      mtalField: "Bilişim Teknolojileri",
      mtalBranch: "Yazılım Geliştirme Dalı",
      mtalGrade: "12. Sınıf (İşletmede Beceri Eğitimi · Haftada 3 Gün)",
      mtalWorkshopSkills:
        "C# Nesne Tabanlı Programlama, SQL Server & T-SQL sorgu tasarımı, HTML5/CSS3/TypeScript web geliştirme, Git sürüm kontrolü, Cisco Packet Tracer yerel ağ yapılandırması ve bilgisayar donanım bakımı.",
      mtalCoordinatorName: "Öğr. Ahmet Karahan",
      mtalCoordinatorTitle: "Bilişim Teknolojileri Alan Şefi / Staj Koordinatörü",
      mtalCoordinatorContact: "a.karahan@okul.meb.k12.tr · 0312 418 00 24",
    },
    summary:
      "Atatürk MTAL Bilişim Teknolojileri 12. sınıf öğrencisiyim. Okul atölyelerinde C#, SQL Server ve React/TypeScript ile 6 uygulamalı proje geliştirdim. 2026–2027 eğitim yılında haftada 3 gün (Çarşamba–Cuma) İşletmede Beceri Eğitimi kapsamında yazılım geliştirme veya teknik destek ekibine düzenli katkı sunmayı hedefliyorum.",
    experience: [
      {
        id: "exp-mtal-1",
        role: "Okul Bilişim Laboratuvarı Gönüllü Asistanı",
        company: "Atatürk MTAL Bilişim Atölyesi",
        location: "Ankara",
        startDate: "09.2025",
        endDate: "06.2026",
        current: false,
        kind: "internship",
        bullets: [
          "32 öğrenci bilgisayarında Windows/Linux çift önyükleme, Visual Studio Code ve Git kurulumlarını standartlaştırarak ders hazırlık süresini %40 kısalttım.",
          "Yerel ağ anahtarlama (switch) ve IPv4 alt ağ kablolama kontrollerinde 14 bağlantı arızasını gidererek laboratuvar kesintilerini azalttım.",
        ],
      },
    ],
    education: [
      {
        id: "edu-mtal-1",
        school: "Atatürk Mesleki ve Teknik Anadolu Lisesi",
        degree: "Lise Diploması (Devam Ediyor)",
        field: "Bilişim Teknolojileri — Yazılım Geliştirme Dalı",
        location: "Ankara",
        startDate: "2023",
        endDate: "2027",
        gpa: "91.4 / 100",
        highlights: "Web Programcılığı, Veri Tabanı (SQL), Nesne Tabanlı Programlama (C#), Mobil Uygulamalar",
      },
    ],
    projects: [
      {
        id: "proj-mtal-1",
        name: "Okul Kütüphane ve Ödünç Takip Sistemi",
        role: "Geliştirici (Yıl Sonu Atölye Projesi)",
        url: "https://github.com/kerem-yilmaz-mtal/kutuphane-takip",
        techStack: ["C#", ".NET", "SQL Server", "Git"],
        startDate: "02.2026",
        endDate: "05.2026",
        bullets: [
          "Barkod okuyucu uyumlu kitap ödünç alma ve iade modülünü geliştirerek 1.400 kitaplık okul arşivinde kayıt arama süresini 3 saniyenin altına indirdim.",
          "İlişkisel SQL Server şeması ve saklı yordamlar yazarak geciken iadeler için otomatik günlük rapor ürettim.",
        ],
      },
      {
        id: "proj-mtal-2",
        name: "Sınıf Yazılı Takvimi Web Uygulaması",
        role: "Frontend Geliştirici",
        url: "https://github.com/kerem-yilmaz-mtal/sinif-takvimi",
        techStack: ["TypeScript", "React", "Tailwind CSS", "PWA"],
        startDate: "11.2025",
        endDate: "01.2026",
        bullets: [
          "Okul içi 120 öğrencinin aktif kullandığı çevrimdışı çalışabilen sınav geri sayım arayüzünü tasarlayıp yayınladım.",
        ],
      },
    ],
    skills: [
      {
        id: "sk-mtal-1",
        category: "Programlama ve Web",
        items: ["C#", "Python", "HTML5", "CSS3", "JavaScript", "TypeScript", "React"],
      },
      {
        id: "sk-mtal-2",
        category: "Veri Tabanı ve Araçlar",
        items: ["SQL Server", "SQLite", "Git", "GitHub", "VS Code", "Visual Studio", "Cisco Packet Tracer"],
      },
      {
        id: "sk-mtal-3",
        category: "Çalışma Alışkanlıkları",
        items: ["Dokümantasyon Yazımı", "Takım Çalışması", "Hata Ayıklama", "Zaman Yönetimi"],
      },
    ],
    certificates: [
      {
        id: "cert-mtal-1",
        name: "BTK Akademi — Versiyon Kontrolleri: Git ve GitHub",
        issuer: "BTK Akademi",
        date: "03.2026",
        credentialId: "BTK-2026-88412",
        url: "",
      },
      {
        id: "cert-mtal-2",
        name: "İş Sağlığı ve Güvenliği (İSG) Temel Eğitimi",
        issuer: "MEB Hayat Boyu Öğrenme",
        date: "10.2025",
        credentialId: "MEB-ISG-40219",
        url: "",
      },
    ],
    languages: [
      { id: "lang-mtal-1", name: "Türkçe", level: "Anadil" },
      { id: "lang-mtal-2", name: "İngilizce", level: "B1 (Teknik dokümantasyon okuma)" },
    ],
    references: [
      {
        id: "ref-mtal-1",
        name: "Ahmet Karahan",
        title: "Bilişim Teknolojileri Alan Şefi",
        organization: "Atatürk MTAL",
        email: "a.karahan@okul.meb.k12.tr",
        phone: "0312 418 00 24",
        relation: "Staj Koordinatör Öğretmeni",
      },
    ],
    coverLetter: {
      recipientName: "İnsan Kaynakları ve Yazılım Ekibi",
      recipientTitle: "Staj Koordinasyon Birimi",
      companyName: "Anadolu Teknoloji Yazılım A.Ş.",
      companyAddress: "ODTÜ Teknokent, Çankaya / Ankara",
      date: "14.09.2026",
      subject: "12. Sınıf İşletmede Beceri Eğitimi (Yazılım Geliştirme) Staj Başvurusu",
      salutation: "Sayın Yetkili,",
      paragraphs: [
        "Atatürk Mesleki ve Teknik Anadolu Lisesi Bilişim Teknolojileri Alanı Yazılım Geliştirme Dalı 12. sınıf öğrencisiyim. 2026–2027 eğitim öğretim yılında 3308 sayılı Mesleki Eğitim Kanunu kapsamında haftada 3 gün (Çarşamba, Perşembe, Cuma) gerçekleştireceğim İşletmede Beceri Eğitimi stajımı kurumunuzun yazılım ekibinde tamamlamak üzere başvuruyorum.",
        "Okul atölyelerinde C#, SQL Server, HTML/CSS ve TypeScript odaklı projeler geliştirdim. Özellikle 1.400 kitaplık okul arşivi için hazırladığım barkod uyumlu kütüphane takip uygulamasında veri tabanı tasarımı, hata ayıklama ve kullanıcı geri bildirimlerine göre arayüz iyileştirme süreçlerini uçtan uca yürüttüm.",
        "Sorumluluk bilinci yüksek, kod inceleme süreçlerine açık ve dokümantasyon disiplinine önem veren bir stajyer olarak ekibinizin günlük geliştirme ve test süreçlerine hızla uyum sağlayacağıma inanıyorum. Görüşme fırsatı için teşekkür ederim.",
      ],
      closing: "Saygılarımla,",
    },
  };

  const softwareEngineer: CVDocument = {
    id: "sample-software-engineer",
    name: "Yazılım Mühendisi",
    updatedAt: now,
    templateId: "engineering",
    pairedCvTemplateId: "engineering",
    fontId: "mono",
    accentColor: "#1d3557",
    density: "balanced",
    language: "tr",
    showPhoto: false,
    photoShape: "circle",
    showQr: true,
    qrUrl: "https://github.com/defne-kaya-dev",
    fitScale: 1,
    sections: [
      { id: "summary", visible: true },
      { id: "experience", visible: true },
      { id: "projects", visible: true },
      { id: "skills", visible: true },
      { id: "education", visible: true },
      { id: "certificates", visible: true },
      { id: "languages", visible: true },
      { id: "references", visible: false },
      { id: "mtal", visible: false },
    ],
    personal: {
      fullName: "Defne Kaya",
      title: "Kıdemli Frontend ve Full-Stack Yazılım Mühendisi",
      email: "defne.kaya@ornek.dev",
      phone: "+90 544 309 18 65",
      location: "İstanbul, Türkiye (Hibrit / Uzaktan)",
      website: "https://defnekaya.dev",
      github: "github.com/defne-kaya-dev",
      linkedin: "linkedin.com/in/defne-kaya-dev",
      photoDataUrl: "",
      mtalSchool: "",
      mtalField: "",
      mtalBranch: "",
      mtalGrade: "",
      mtalWorkshopSkills: "",
      mtalCoordinatorName: "",
      mtalCoordinatorTitle: "",
      mtalCoordinatorContact: "",
    },
    summary:
      "TypeScript, React 19, Node.js ve Cloudflare Workers ekosisteminde 5+ yıl üretim deneyimine sahip yazılım mühendisiyim. Web performansı (Core Web Vitals), erişilebilir tasarım sistemleri ve yüksek trafikli SaaS mimarilerinde ölçülebilir hız ve dönüşüm kazanımları ürettim.",
    experience: [
      {
        id: "exp-sw-1",
        role: "Kıdemli Frontend Mühendisi",
        company: "Kuzey Bulut Teknolojileri",
        location: "İstanbul",
        startDate: "04.2024",
        endDate: "",
        current: true,
        kind: "work",
        bullets: [
          "42 ekranlık yönetim panelini Vite + React 19 mimarisine taşıyarak ilk yükleme JS paketini %48 küçülttüm ve LCP süresini 3.4 saniyeden 1.2 saniyeye indirdim.",
          "WCAG 2.2 AA uyumlu 38 bileşenlik tasarım sistemini kurarak 3 ürün ekibinin arayüz geliştirme hızını %30 artırdım.",
          "Playwright ve Vitest otomasyon kapılarını CI/CD hattına ekleyerek üretim sonrası kritik arayüz hatalarını %62 azalttım.",
        ],
      },
      {
        id: "exp-sw-2",
        role: "Full-Stack Yazılım Geliştirici",
        company: "VeriYolu Finansal Yazılımlar",
        location: "İstanbul",
        startDate: "07.2021",
        endDate: "03.2024",
        current: false,
        kind: "work",
        bullets: [
          "PostgreSQL indeksleme ve Redis önbellek katmanı tasarlayarak günlük 1.2M istek alan raporlama API'sinde p95 gecikmesini 640 ms'den 115 ms'ye düşürdüm.",
          "Çok kiracılı rol tabanlı yetkilendirme ve faturalama akışını Node.js + TypeScript ile geliştirerek 85 kurumsal müşterinin geçişini sıfır kesintiyle tamamladım.",
        ],
      },
    ],
    education: [
      {
        id: "edu-sw-1",
        school: "İstanbul Teknik Üniversitesi",
        degree: "Lisans",
        field: "Bilgisayar Mühendisliği",
        location: "İstanbul",
        startDate: "2017",
        endDate: "2021",
        gpa: "3.42 / 4.00",
        highlights: "Dağıtık Sistemler, Veri Tabanı Yönetimi, İnsan-Bilgisayar Etkileşimi",
      },
    ],
    projects: [
      {
        id: "proj-sw-1",
        name: "HızlıTablo — Açık Kaynak Sanal Veri Izgarası",
        role: "Kurucu Geliştirici",
        url: "https://github.com/defne-kaya-dev/hizlitablo",
        techStack: ["TypeScript", "React", "Canvas", "Vitest"],
        startDate: "2025",
        endDate: "2026",
        bullets: [
          "100.000 satırlı finansal tabloları 60 FPS akıcılıkta filtreleyip CSV/PDF dışa aktarabilen sıfır bağımlılıklı kütüphane geliştirdim (1.100+ GitHub yıldızı).",
        ],
      },
    ],
    skills: [
      {
        id: "sk-sw-1",
        category: "Frontend ve UI",
        items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "HTML5", "CSS3", "Accessibility (WCAG)"],
      },
      {
        id: "sk-sw-2",
        category: "Backend ve Veri",
        items: ["Node.js", "PostgreSQL", "Redis", "REST API", "GraphQL", "Cloudflare Workers"],
      },
      {
        id: "sk-sw-3",
        category: "Test ve DevOps",
        items: ["Vitest", "Playwright", "Docker", "GitHub Actions", "Git", "Linux"],
      },
    ],
    certificates: [
      {
        id: "cert-sw-1",
        name: "AWS Certified Developer — Associate",
        issuer: "Amazon Web Services",
        date: "05.2025",
        credentialId: "AWS-DVA-74910",
        url: "",
      },
    ],
    languages: [
      { id: "lang-sw-1", name: "Türkçe", level: "Anadil" },
      { id: "lang-sw-2", name: "İngilizce", level: "C1 (İleri düzey sözlü ve yazılı)" },
    ],
    references: [],
    coverLetter: {
      recipientName: "Mühendislik Ekibi",
      recipientTitle: "İşe Alım Yöneticisi",
      companyName: "Bozkır Bulut Yazılım A.Ş.",
      companyAddress: "Levent, Beşiktaş / İstanbul",
      date: "14.12.2026",
      subject: "Kıdemli Frontend Yazılım Mühendisi Başvurusu",
      salutation: "Sayın İşe Alım Ekibi,",
      paragraphs: [
        "Yüksek performanslı ve erişilebilir web uygulamaları geliştirmeye odaklanan Kıdemli Frontend Mühendisi pozisyonunuz için başvuruyorum. Son beş yılda TypeScript, React ve Node.js tabanlı ürünlerde mimari dönüşüm ve Core Web Vitals iyileştirmelerine liderlik ettim.",
        "Kuzey Bulut Teknolojileri'nde 42 ekranlık kurumsal panelin paket boyutunu %48 küçülterek LCP süresini 1.2 saniyeye düşürdüm ve üç ürün ekibinin ortak kullandığı WCAG 2.2 AA uyumlu tasarım sistemini hayata geçirdim. Teknik borcu azaltırken ürün teslim hızını korumak temel çalışma prensibimdir.",
        "Ekibinizin yeni nesil ürün yol haritasına mimari kalite, test otomasyonu ve ölçülebilir performans kültürüyle katkı sağlamaktan memnuniyet duyarım.",
      ],
      closing: "Saygılarımla,",
    },
  };

  const healthAccounting: CVDocument = {
    id: "sample-saglik-muhasebe",
    name: "Sağlık / Muhasebe Uzmanı",
    updatedAt: now,
    templateId: "harvard",
    pairedCvTemplateId: "harvard",
    fontId: "serif",
    accentColor: "#14532d",
    density: "balanced",
    language: "tr",
    showPhoto: false,
    photoShape: "square",
    showQr: false,
    qrUrl: "",
    fitScale: 1,
    sections: [
      { id: "summary", visible: true },
      { id: "experience", visible: true },
      { id: "education", visible: true },
      { id: "skills", visible: true },
      { id: "certificates", visible: true },
      { id: "languages", visible: true },
      { id: "references", visible: true },
      { id: "projects", visible: false },
      { id: "mtal", visible: false },
    ],
    personal: {
      fullName: "Elif Demirtaş",
      title: "Sağlık Kurumları Mali İşler ve Muhasebe Uzmanı",
      email: "elif.demirtas@ornek.com.tr",
      phone: "+90 505 612 48 33",
      location: "İzmir, Türkiye",
      website: "",
      github: "",
      linkedin: "linkedin.com/in/elif-demirtas-mali",
      photoDataUrl: "",
      mtalSchool: "",
      mtalField: "",
      mtalBranch: "",
      mtalGrade: "",
      mtalWorkshopSkills: "",
      mtalCoordinatorName: "",
      mtalCoordinatorTitle: "",
      mtalCoordinatorContact: "",
    },
    summary:
      "Özel hastane ve tıp merkezlerinde 6 yıl muhasebe, SGK/MEDULA faturalama, e-Fatura/e-Defter ve bordro yönetimi deneyimine sahip mali işler uzmanıyım. Logo Tiger, SAP FI ve ileri Excel otomasyonlarıyla aylık kapanış süresini kısaltıp nakit akışı doğruluğunu yükselttim.",
    experience: [
      {
        id: "exp-acc-1",
        role: "Muhasebe ve Mali İşler Uzmanı",
        company: "Ege Yaşam Özel Sağlık Grubu",
        location: "İzmir",
        startDate: "03.2023",
        endDate: "",
        current: true,
        kind: "work",
        bullets: [
          "Aylık 4.500+ özel sigorta ve SGK/MEDULA fatura mutabakatını yöneterek tahsilat hata oranını %3.8'den %0.6'ya düşürdüm.",
          "Logo Tiger ve Excel Power Query şablonlarıyla ay sonu mizan ve KDV/Muhtasar beyanname hazırlık süresini 5 iş gününden 2 iş gününe indirdim.",
          "310 personelin puantaj, SGK bildirge ve bordro tahakkuk süreçlerini yasal mevzuata tam uyumlu biçimde yürüttüm.",
        ],
      },
      {
        id: "exp-acc-2",
        role: "Ön Muhasebe ve Hasta Faturalama Sorumlusu",
        company: "Körfez Tıp Merkezi",
        location: "İzmir",
        startDate: "06.2020",
        endDate: "02.2023",
        current: false,
        kind: "work",
        bullets: [
          "e-Fatura, e-Arşiv ve cari hesap mutabakat süreçlerini dijitalleştirerek tedarikçi ödeme gecikmelerini %45 azalttım.",
          "Tıbbi sarf malzeme stok sayım ve maliyet analiz raporlarını haftalık hale getirerek yıllık stok kaybında %12 tasarruf sağladım.",
        ],
      },
    ],
    education: [
      {
        id: "edu-acc-1",
        school: "Dokuz Eylül Üniversitesi",
        degree: "Lisans",
        field: "İşletme (Muhasebe ve Finansman)",
        location: "İzmir",
        startDate: "2016",
        endDate: "2020",
        gpa: "3.36 / 4.00",
        highlights: "Maliyet Muhasebesi, Vergi Hukuku, Sağlık Kurumları Finansmanı",
      },
    ],
    projects: [],
    skills: [
      {
        id: "sk-acc-1",
        category: "Muhasebe ve Mevzuat",
        items: ["Tek Düzen Hesap Planı", "e-Fatura / e-Defter", "KDV & Muhtasar", "Bordro ve SGK", "MEDULA Faturalama", "Maliyet Analizi"],
      },
      {
        id: "sk-acc-2",
        category: "ERP ve Ofis Yazılımları",
        items: ["Logo Tiger 3", "SAP FI", "Mikro", "İleri Excel (Power Query / Pivot)", "HBYS"],
      },
      {
        id: "sk-acc-3",
        category: "Kurumsal Yetkinlikler",
        items: ["İç Denetim Hazırlığı", "Nakit Akışı Raporlama", "Tedarikçi Mutabakatı", "Süreç İyileştirme"],
      },
    ],
    certificates: [
      {
        id: "cert-acc-1",
        name: "SMMM Staja Başlama Belgesi",
        issuer: "TÜRMOB / TESMER",
        date: "11.2024",
        credentialId: "TESMER-2024-11904",
        url: "",
      },
      {
        id: "cert-acc-2",
        name: "Logo Tiger 3 İleri Finans ve Maliyet Yönetimi",
        issuer: "Logo Akademi",
        date: "04.2023",
        credentialId: "LG-30812",
        url: "",
      },
    ],
    languages: [
      { id: "lang-acc-1", name: "Türkçe", level: "Anadil" },
      { id: "lang-acc-2", name: "İngilizce", level: "B2 (Finansal raporlama ve yazışma)" },
    ],
    references: [
      {
        id: "ref-acc-1",
        name: "Murat Seçkin",
        title: "Mali İşler Müdürü",
        organization: "Ege Yaşam Özel Sağlık Grubu",
        email: "m.seckin@ornek.com.tr",
        phone: "0232 464 11 00",
        relation: "Yönetici",
      },
    ],
    coverLetter: {
      recipientName: "İnsan Kaynakları Müdürlüğü",
      recipientTitle: "Mali İşler Direktörlüğü",
      companyName: "Anadolu Sağlık Hizmetleri A.Ş.",
      companyAddress: "Bayraklı / İzmir",
      date: "14.12.2026",
      subject: "Muhasebe ve Mali İşler Uzmanı Başvurusu",
      salutation: "Sayın Yetkili,",
      paragraphs: [
        "Kurumunuzun Mali İşler ve Muhasebe Uzmanı pozisyonuna altı yıllık sağlık sektörü muhasebe ve faturalama deneyimimle başvuruyorum. Özel hastane süreçlerinde SGK/MEDULA mutabakatı, e-Defter kapanışları ve 300+ kişilik bordro yönetimini mevzuata tam uyumla yürüttüm.",
        "Ege Yaşam Özel Sağlık Grubu'nda Logo Tiger ve Excel Power Query entegrasyonuyla ay sonu kapanış süresini beş günden iki güne düşürdüm ve sigorta faturalama hata oranını %0.6 seviyesine çektim. Düzenli nakit akışı raporlaması ve denetime hazır kayıt disiplini önceliğimdir.",
        "Kurumunuzun mali operasyonlarına hız, doğruluk ve şeffaf raporlama kültürüyle değer katmak üzere görüşme fırsatını bekliyorum.",
      ],
      closing: "Saygılarımla,",
    },
  };

  return [mtalIntern, softwareEngineer, healthAccounting];
}

export function duplicateProfile(source: CVDocument, newName: string): CVDocument {
  const clone: CVDocument = JSON.parse(JSON.stringify(source));
  clone.id = `cv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  clone.name = newName.trim() || `${source.name} (Kopya)`;
  clone.updatedAt = new Date().toISOString();
  return clone;
}
