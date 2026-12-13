export interface GuideSection { heading?: string; body: string[] }
export interface GuideArticle {
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  sections: GuideSection[];
  status: "published" | "draft";
}

/**
 * GEÇİCİ REHBER İÇERİĞİ (Aşama 6'da guide_articles tablosuna taşınır,
 * yönetim panelinden düzenlenir). Metinler genel parfüm bilgisidir; markaya
 * özgü iddia içermez. Yayına çıkmadan önce gözden geçirilmelidir.
 */
export const guideArticles: GuideArticle[] = [
  {
    slug: "mevsimlere-gore-parfum-secimi",
    title: "Mevsimlere göre parfüm seçimi",
    summary: "Sıcakta ferah, soğukta derin: hava koku algısını nasıl değiştirir?",
    image: "/images/ham-madde-gul.webp",
    status: "published",
    sections: [
      { body: ["Koku, ısıyla birlikte daha hızlı yayılır. Sıcak havada aynı parfüm daha güçlü ve yoğun algılanır, soğukta ise tende daha yakın ve yumuşak durur. Bu yüzden mevsim, parfüm seçerken en pratik ölçütlerden biridir."] },
      { heading: "Yaz", body: ["Narenciye, aromatik, deniz ve yeşil notalar sıcakta ferah kalır. Ağır tatlı ya da reçineli kokular fazla sıkılırsa bunaltıcı olabilir."] },
      { heading: "Kış", body: ["Odunsu, baharatlı, oryantal ve gourmand kokular soğukta açılır ve daha uzun hissedilir."] },
      { heading: "İlkbahar ve sonbahar", body: ["İlkbaharda çiçeksi ve hafif odunsu kokular, sonbaharda baharatlı ve sıcak odunsu kokular dengeli bir geçiş sağlar. Bu mevsimlerde kural daha esnektir."] },
    ],
  },
  {
    slug: "gunduz-ve-gece-parfumleri",
    title: "Gündüz ve gece parfümleri",
    summary: "Aynı koku her ortamda aynı yakışmaz. Ortama göre nasıl seçilir?",
    image: "/images/ham-madde-baharat.webp",
    status: "published",
    sections: [
      { heading: "Gündüz", body: ["İş, okul ve günlük kullanımda hafif, temiz ve ferah kokular rahatlık sağlar. Kapalı ortamlarda ölçülü sıkmak önemlidir."] },
      { heading: "Gece", body: ["Akşam ve özel davetlerde daha derin, tatlı, baharatlı ya da odunsu kokular karakter verir. Loş ışık ve serin hava bu kokuların açılmasına yardım eder."] },
      { body: ["Kesin bir kural yoktur: yoğunluk ve miktar, koku ailesinden daha belirleyici olabilir."] },
    ],
  },
  {
    slug: "parfum-notalari",
    title: "Parfüm notaları",
    summary: "Üst, kalp ve dip notalar: bir parfüm zamanla nasıl değişir?",
    image: "/images/atolye-sise.webp",
    status: "published",
    sections: [
      { body: ["Bir parfüm tek bir koku değil, zamanla açılan bir yapıdır. Bu yapıya nota piramidi denir."] },
      { heading: "Üst notalar", body: ["İlk sıkıldığında hissedilen, hafif ve çabuk uçan kokulardır. Genellikle ilk dakikalarda kendini gösterir. Narenciye ve aromatik notalar sık görülür."] },
      { heading: "Kalp notaları", body: ["Parfümün ana karakteridir. Üst notalar çekildikçe belirginleşir. Çiçekler, baharatlar ve meyveler bu katmanda yer alır."] },
      { heading: "Dip notalar", body: ["Parfümün derinliğini ve kalıcı izini oluşturur. Odunlar, amber, misk, vanilya ve reçineler en uzun süre tende kalır."] },
    ],
  },
  {
    slug: "koku-aileleri",
    title: "Koku aileleri",
    summary: "Parfümleri ortak karakterlerine göre gruplayan ana aileler.",
    image: "/images/atolye-parfumor.webp",
    status: "published",
    sections: [
      { body: ["Koku aileleri, bir parfümün genel karakterini tek kelimeyle anlatmanın yoludur."] },
      { heading: "Çiçeksi", body: ["Gül, yasemin, gardenya gibi çiçeklerin hâkim olduğu kokular."] },
      { heading: "Odunsu", body: ["Sedir, sandal, vetiver ve paçuli gibi kuru ve toprağımsı notalar."] },
      { heading: "Oryantal", body: ["Baharat, vanilya, amber ve reçinelerin sıcak, yoğun karışımı."] },
      { heading: "Aromatik", body: ["Lavanta, adaçayı ve biberiye gibi otsu, temiz kokular."] },
      { heading: "Fresh ve narenciye", body: ["Limon, bergamot ve portakal gibi ferah, canlı ve hafif kokular."] },
      { heading: "Gourmand", body: ["Şeker, kahve, karamel ve vanilya gibi yenilebilir tatları hatırlatan, tatlı kokular."] },
    ],
  },
  {
    slug: "parfum-yogunlugu",
    title: "Parfüm yoğunluğu",
    summary: "Eau de Parfum, Eau de Toilette ve diğerleri arasındaki fark.",
    image: null,
    status: "published",
    sections: [
      { body: ["Yoğunluk, formüldeki parfüm yağı oranını anlatır. Oran arttıkça koku genellikle daha güçlü ve kalıcı olur."] },
      { heading: "Başlıca türler", body: [
        "Eau de Cologne en hafif türdür, yaklaşık yüzde 2 ile 5 arası yağ içerir.",
        "Eau de Toilette yaklaşık yüzde 5 ile 15 arasındadır; günlük ve hafif kullanıma uygundur.",
        "Eau de Parfum yaklaşık yüzde 15 ile 20 arasındadır; daha kalıcıdır ve daha derin hissedilir.",
        "Parfum ya da Extrait yaklaşık yüzde 20 ile 30 arasındadır; en yoğun türdür ve az miktarda kullanılır.",
      ] },
      { body: ["Bu oranlar markadan markaya değişebilir, kesin sınırlar değil yaklaşık aralıklardır."] },
    ],
  },
  {
    slug: "kalicilik-ve-yayilim",
    title: "Kalıcılık ve yayılım",
    summary: "İki ayrı kavram: koku ne kadar durur, ne kadar uzağa ulaşır?",
    image: null,
    status: "published",
    sections: [
      { heading: "Kalıcılık", body: ["Kokunun ten ya da kumaş üzerinde ne kadar süre hissedildiğidir. Cilt tipi, hava ve parfümün yapısı süreyi etkiler."] },
      { heading: "Yayılım", body: ["Kokunun kişinin çevresine ne kadar yayıldığıdır. Bir parfüm uzun süre kalabilir ama yakından hissedilebilir; yayılımı düşük olabilir."] },
      { heading: "Koku adaptasyonu", body: ["Burnumuz aynı kokuya kısa sürede alışır. Bu yüzden parfümünüzü artık hissetmiyor olmanız, çevrenizdekilerin de hissetmediği anlamına gelmez. Bazı moleküller ise herkes tarafından aynı şiddette algılanmaz."] },
    ],
  },
  {
    slug: "dogru-parfum-kullanimi",
    title: "Doğru parfüm kullanımı",
    summary: "Nereye, nasıl ve ne kadar sıkmalı; nasıl saklamalı?",
    image: null,
    status: "published",
    sections: [
      { heading: "Nereye sıkılır", body: ["Bilek içi, boyun yanları, kulak arkası ve dirsek içi gibi nabız noktaları ısıyla kokuyu yayar. Nemli cilt kokuyu daha uzun tutar."] },
      { heading: "Nasıl sıkılır", body: ["Şişeyi cildinizden yaklaşık 15 ile 20 santim uzakta tutun. Bileklerinizi birbirine sürterek ovmayın; bu üst notaları çabuk yok edebilir."] },
      { heading: "Ne kadar", body: ["Hafif kokularda 3 ile 4, yoğun kokularda 2 ile 3 sıkım çoğu zaman yeterlidir. Sıcak havada ve kapalı ortamda daha az kullanın."] },
      { heading: "Kıyafete dikkat", body: ["Kumaşta koku uzun süre kalır, ancak bazı parfümler açık renkli ve narin kumaşlarda leke bırakabilir."] },
      { heading: "Saklama", body: ["Parfümü ışıktan, doğrudan güneşten ve sıcaktan uzak, serin bir yerde, kapalı kutusunda saklayın. Banyo gibi nemli ve sıcaklığı değişken yerlerden kaçının."] },
    ],
  },
];
