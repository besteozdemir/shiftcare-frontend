# ShiftCare Frontend Final Review — Release 0.1

**Güncelleme** 08.12.2026 · **Depo** `shiftcare-frontend` · **Dal** `feature/local-storage-demo` · **Taban commit** `6e9a724` · **İlgili işler** TK-07, TK-08, TK-09 ve TK-10

**Karar.** Netlify için yayın hedefi LocalStorage kullanan statik frontend paketidir. Express ve PostgreSQL yerel API modunda kullanılır. Üretim paketlerinin ikisi de yerelde Chrome ile doğrulandı. Altı gerçek tarayıcı ekran görüntüsüyle FE-04 kapalı. Canlı site, canlı demo işlemleri ve canlı rota kontrolleri bekliyor. `main` dalına geçiş, dört eğitim projesinin ortak teslimine ertelendi. **0 Critical, 3 High, 4 Medium, 2 Low** kapanmamış bulgu var. FE-01 ertelendi. FE-02 ve FE-03 canlı doğrulamayı bekliyor.

İnceleme `src/` altındaki sayfaları, bileşenleri, hook’ları, servisleri ve yardımcıları, dört test dosyasını, Vite, Tailwind ve ESLint yapılandırmasını, README’yi, Git kurallarını ve eğitim yönergesini kapsadı. Yönergenin ilk sayfası React gibi bir JavaScript kütüphanesi, CSS, dört CRUD işlemi, en az bir ekran görüntüsü, public GitHub ve canlı site bağlantısı istiyor. LocalStorage ve örnek klasör düzeni isteğe bağlı. Yönerge teslim ölçütü olarak kullanıldı. [AGENTS](../AGENTS.md) · [SRS](ShiftCare_SRS_v0.4.md) · [Product Backlog](ShiftCare_Product_Backlog_v0.2.md) · [SAD](ShiftCare_SAD_v0.2.md) · [Database Design](ShiftCare_Database_Design_v0.2.md) · [API Specification](ShiftCare_API_Specification_v0.2.md) · [UI/UX Design](ShiftCare_UI_UX_Design_v0.2.md) · [Test Plan](ShiftCare_Test_Plan_v0.2.md)

## Eğitim teslimini etkileyen bulgular

| ID ve önem | Dosya ve satır | Bulgu ve etki | Çözüm önerisi |
|---|---|---|---|
| FE-01 · High · Ertelendi | [README.md:1](../README.md#L1), [Product Backlog:151](ShiftCare_Product_Backlog_v0.2.md#L151) | Depo public. İncelenen uygulama `develop` dalında. Varsayılan `main` dalında uygulama dosyaları bulunmuyor. Kullanıcı dört eğitim projesi birlikte teslim edileceği için `main` dalına geçişi erteledi. [GitHub develop](https://github.com/besteozdemir/shiftcare-frontend/tree/develop) | Ortak teslim sırasında yetkili Git akışıyla teslim edilecek dalı veya etiketi belirle. Son bağlantıdan kaynaklara oturum açmadan erişildiğini doğrula. |
| FE-02 · High · Açık | [.env.example](../.env.example), [netlify.toml](../netlify.toml), [README canlı yayın](../README.md#canlı-yayın-yapılandırması) | `VITE_DATA_MODE=demo` ile üretilen statik paket, yerelde API kapalıyken çalıştı. Netlify canlı URL’si ve canlı demo akışları henüz doğrulanmadı. | Yayın onayından sonra canlı adreste Demo Modu göstergesini, örnek kayıtları, CRUD’u, yenilemede kalıcılığı ve ağ kaydını doğrula. [Netlify Vite rehberi](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) |
| FE-03 · High · Yerel doğrulama tamamlandı, canlı kontrol açık | [src/main.jsx:9](../src/main.jsx#L9), [netlify.toml](../netlify.toml), [public/_redirects](../public/_redirects) | `/* /index.html 200` kuralı `dist/_redirects` içine birebir kopyalanıyor. Bu kuralı uygulayan yerel statik sunucuda Chrome, `/overview`, `/nurses` ve `/shifts` rotalarını doğrudan açtı ve önbelleksiz yeniledi. Netlify üzerindeki dağıtım sonucu henüz doğrulanmadı. | Yayın tamamlandığında üç rotayı canlı adreste ayrı ayrı açıp önbelleksiz yenile. [Netlify SPA dağıtımı](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) |
| FE-04 · High · Closed | [README teslim ekran görüntüleri](../README.md#teslim-ekran-görüntüleri), [Ekran görüntüsü klasörü](screenshots/), [Product Backlog:150](ShiftCare_Product_Backlog_v0.2.md#L150) | Proje sahibinin paylaştığı altı gerçek tarayıcı görüntüsü Genel Bakış, Personel ve Vardiya ekranlarını sentetik demo verileriyle gösteriyor. | Özgün PNG dosyaları eklendi ve README’deki altı göreli dosya bağlantısı doğrulandı. |

## Sonraki geliştirmede ele alınabilecek bulgular

| ID ve önem | Dosya ve satır | Bulgu ve etki | Çözüm önerisi |
|---|---|---|---|
| FE-05 · Medium | [apiClient.js:28](../src/services/apiClient.js#L28), [NurseForm.jsx:43](../src/components/nurses/NurseForm.jsx#L43), [NurseDeleteDialog.jsx:18](../src/components/nurses/NurseDeleteDialog.jsx#L18), [shiftPresentation.js:28](../src/utils/shiftPresentation.js#L28) | Personel yazma isteği bağlantı hatası aldığında genel tekrar deneme mesajını gösteriyor. Sunucu işlemi tamamlamış ve yanıt kaybolmuş olabilir. Özellikle POST tekrarlandığında API’nin izin verdiği aynı ad-soyadla ikinci kayıt oluşabilir. Vardiya akışında bu durum için ayrı mesaj var. | Personel yazma hatalarında işlem sonucunun belirsiz olduğunu belirt ve yeniden göndermeden önce listeyi yenileme eylemi sun. Yanıt kaybı sonrasında POST tekrarını bir regresyon senaryosuyla kapsa. |
| FE-06 · Medium | [ShiftCalendar.jsx:48](../src/components/shifts/ShiftCalendar.jsx#L48), [index.css:12](../src/index.css#L12) | Boş vardiya hücresindeki artı işareti `text-muted/60` ile gösteriliyor. Chrome’un hesapladığı renk beyaz hücre üzerinde yaklaşık **2,88:1** kontrast veriyor. Düşük görme keskinliğinde tıklanabilir boş hücre ayırt edilemeyebilir. | Artı ikonuna tam opak `text-muted` veya `text-primary` uygula. Beyaz ve hafta sonu zemininde etkileşim göstergesi için en az 3:1 kontrastı doğrula. [WCAG 2.2 metin dışı kontrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast) |
| FE-07 · Medium | [WeeklyShifts.jsx:17](../src/components/dashboard/WeeklyShifts.jsx#L17), [WeeklyShifts.jsx:21](../src/components/dashboard/WeeklyShifts.jsx#L21) | Haftalık grafikte toplam sayı görünüyor, ancak M/U/N segmentleri gün bazında görsel olarak yalnız renkle ayrılıyor. Bir segment sıfırsa sabit sıradan türü anlamak da zorlaşıyor. Ekran okuyucu için mevcut günlük metin iyi bir alternatif sağlıyor. | Grafik yanında gün bazında M/U/N sayıları için görünür bir metin görünümü ekle veya segmentlerde renk dışı bir işaret kullan. |
| FE-08 · Medium | [apiClient.js:16](../src/services/apiClient.js#L16), [apiClient.js:28](../src/services/apiClient.js#L28), [ShiftDialog.jsx:45](../src/components/shifts/ShiftDialog.jsx#L45), [NurseForm.jsx:39](../src/components/nurses/NurseForm.jsx#L39) | Okuma hook’ları ayrılırken istekleri iptal ediyor. Merkezi istemcide zaman aşımı yok ve yazma çağrıları sinyal taşımıyor. Bağlantı açılıp yanıt ilerlemezse uzun süre yükleniyor durumu ve kapatılamayan işlem modalı oluşabilir. | Okumalar için süre sınırı ekle. Yazma zaman aşımını sonucu belirsiz işlem olarak ele al ve otomatik tekrar göndermeden önce kullanıcıya kayıt durumunu kontrol ettir. |
| FE-09 · Low | [eslint.config.js:17](../eslint.config.js#L17), [ModulePlaceholder.jsx:1](../src/components/ModulePlaceholder.jsx#L1) | JSX tanımlayıcıları için büyük harfle başlayan tüm değişkenler kullanılmayan değişken kontrolünün dışında. Başlangıç yer tutucu bileşeninin çağrısı kalmadı. Lint geçse de kullanılmayan büyük harfli tanımlar birikebilir. | JSX kullanımını algılayan lint ayarıyla istisnayı daralt. Çağrısız başlangıç bileşenini bakım düzenlemesinde kaldır. |
| FE-10 · Low | [apiClient.js:35](../src/services/apiClient.js#L35), [README API istemcisi](../README.md#api-istemcisi) | API istemcisi `Location` başlığını okumaya çalışıyor, fakat yerel çapraz origin CORS yanıtında `Access-Control-Expose-Headers` görülmedi. `Location` tarayıcıda bu yüzden `null` olabilir. Mevcut akışlar dönen DTO ve HTTP durumuyla çalıştığı için yerel CRUD etkilenmiyor. | `location` alanının opsiyonel olduğunu belgeye yaz. Gelecekte bir işlev bu başlığa dayanırsa API’de `Location` başlığını açığa çıkar ve gerçek tarayıcı testi ekle. |

## Kod ve davranış değerlendirmesi · 06.12.2026

- **React organizasyonu ve okunabilirlik.** Sayfalar kullanıcı akışlarını, alt bileşenler tablo, form ve grafik sunumunu, servisler HTTP çağrılarını üstleniyor. Ortak modal iki CRUD modülünde kullanılıyor. Detay, atama formu ve silme bileşenleri statü koşullarını görünür tutuyor. Vardiya sayfasındaki URL, filtre ve dialog koordinasyonu tek dosyada yoğunlaşıyor, ancak geçişler birbirine yakın ve izlenebilir. Personel ve vardiya modüllerindeki detay yükleme ve yazma kilidi örüntüleri benzer. İki akışın hata ve kapatma davranışları korunarak ortaklaştırma ileride değerlendirilebilir. [NursesPage](../src/pages/NursesPage.jsx) · [ShiftsPage](../src/pages/ShiftsPage.jsx) · [Modal](../src/components/common/Modal.jsx)
- **State, hook ve API.** Hook’lar okuma isteklerini `AbortController` ile temizliyor. Dashboard kaynakları ayrı durumlarda tutuyor, bir kaynak hatasında diğeri kullanılabiliyor. Personel filtresi toplamlar için tüm personeli, seçilen durum için filtreli listeyi okuyor. Vardiya görünümü `/shifts` cevabını ve referans verisini birlikte yüklüyor. `month` yalnız tarayıcı adresi ve istemci filtrelemesinde. Yazma işlemlerinde çift gönderim kilidi var. [useDashboardData:21](../src/hooks/useDashboardData.js#L21) · [useNurses:8](../src/hooks/useNurses.js#L8) · [useShifts:9](../src/hooks/useShifts.js#L9)
- **CRUD sözleşmesi ve kalıcılık.** Personel yaratmada aktiflik varsayılanı API’ye bırakılıyor, `PUT` tüm yazılabilir alanları gönderiyor, 204 silme ve 200 pasife alma ayrı işleniyor. Vardiyada süre sunucunun `shiftType.durationHours` değerinden, uygunluk seçilen personelden geliyor. Atama `POST`/`PUT` gövdesi üç sözleşme alanını taşıyor. Başarısız güncellemede form ve kayıt korunuyor. Silme onayı, referanslı personel geçmişi ve yeniden etkinleştirme, kalıcı veriyle doğrulandı. [nurseService:14](../src/services/nurseService.js#L14) · [nurseForm:13](../src/utils/nurseForm.js#L13) · [shiftService:16](../src/services/shiftService.js#L16) · [ShiftForm:44](../src/components/shifts/ShiftForm.jsx#L44)
- **Tarih ve erişilebilirlik.** Dashboard ve çizelge İstanbul takvim gününü kullanıyor. API’nin `shiftDate` değeri sivil `YYYY-MM-DD` olarak kalıyor. Haftalık hesaplama pazartesi başlıyor ve N vardiyasını başlangıç gününde sayıyor. Chrome’da 1440 px ve 390 px genişlikte üç rota, aktif menü, mobil menü, odak geri yükleme, Escape, tabloların iç kaydırması ve çizelge sabit başlıkları kontrol edildi. FE-06 ve FE-07 görsel erişilebilirliği etkiliyor. Tam ekran okuyucu ve %200 tarayıcı yakınlaştırması denetimi bu incelemede yürütülmedi. [shiftCalendar:14](../src/utils/shiftCalendar.js#L14) · [dashboardStats:16](../src/utils/dashboardStats.js#L16) · [UI/UX Design:173](ShiftCare_UI_UX_Design_v0.2.md#L173)
- **Tailwind, Vite, README ve gizlilik.** CSS global girişten yükleniyor. Tailwind Vite eklentisi etkin ve production asset’i gerekli sınıfları içeriyor. README komutları paket betikleriyle uyumlu. `.env.example` yalnız yerel API örneğini içeriyor. `.env`, `dist`, `node_modules` ve dump dosyaları Git dışında kalıyor. İzlenen 53 metin dosyasında yerel bağlantı dizeleri, taranan parola biçimleri, yaygın gizli anahtar desenleri veya kişisel iletişim bilgisi eşleşmedi. Tek PNG görsel olarak incelendi ve şema bilgisi içeriyor. Kaynak ve test kayıtlarında gerçek personel verisine rastlanmadı. Canlı demo veri kümesi, yayın ortamı kurulunca ayrıca doğrulanmalı. [main.jsx:6](../src/main.jsx#L6) · [index.css:1](../src/index.css#L1) · [vite.config.js:6](../vite.config.js#L6) · [README.md:21](../README.md#L21) · [.gitignore:69](../.gitignore#L69)

## Çalıştırılan kontroller · 06.12.2026

Windows, Node.js 22.18.0 ve npm 10.9.3 kullanıldı. Tarayıcı regresyonlarının yazmaları, bağlantı kimliği doğrulanan `shiftcare_test` veritabanındaki sentetik kayıtlarla sınırlıydı. Testler kendi fixture kayıtlarını temizledi.

| Kontrol | Durum | Sonuç |
|---|---|---|
| `npm.cmd test` | Pass | 20/20, 0 failed, 0 skipped. API istemcisi, personel formu ve araması, İstanbul gün sınırı, haftalık dağılım ve ay/tarih hesapları. |
| `npm.cmd run lint` | Pass | ESLint çıkış kodu 0. |
| `npm.cmd run build` | Pass | Vite production build çıkış kodu 0. Bu çalıştırmada `VITE_API_BASE_URL` yerel API’ye ayarlandı. CSS 24,84 kB, JavaScript 324,56 kB. |
| Temiz `git archive` kopyasında `npm.cmd ci --offline --no-audit --no-fund`, `Copy-Item .env.example .env`, `npm.cmd run build` | Pass | Lockfile’dan 156 paket kuruldu ve README’deki örnek env ile build tamamlandı. |
| Chrome ve gerçek API, Genel Bakış | Pass | Boş veri, sayaçlar, M/U/N, İstanbul günü, haftalık grafik, bağımsız veri hataları, hızlı formlardan gerçek yazma ve aylık çizelgeye geçiş. |
| Chrome ve gerçek API, Personel | Pass | Oluşturma, liste/detay, düzenleme, yenileme sonrası kalıcılık, silme, pasife alma ve yeniden etkinleştirme. Doğrulama, 404, bağlantı hatası, odak ve mobil tablo kontrolü. |
| Chrome ve gerçek API, Vardiya | Pass | Çizelge ve liste, ay geçişi, atama CRUD, filtreler, 404, pasif/uygunsuz personel, mükerrer atama ve iki yönlü dinlenme ihlali. İlk tarayıcı denemesinde yenileme sonrasında test eski DOM’u yakaladı. Yeni belgeyi bekleyen doğrulama tekrarında tüm kontroller geçti. |
| Chrome, 1440 px ve 390 px | Pass | Üç rotada renkler, sistem yazı tipi, grid ve mobil menü. Altı CSS yanıtı `200`, Console’da hata yok. Boş hücre ikonunun kontrast farkı FE-06’da kaydedildi. |
| `npm.cmd audit --cache .npm --json --fetch-retries=0 --fetch-timeout=10000` | Pass | npm kayıt hizmeti 0 bilinen güvenlik açığı bildirdi. |
| Canlı site, canlı CRUD, prod CORS ve yenileme | Not Run | Doğrulanabilir canlı URL bulunamadı ve bu görevde yayın yapılmadı. FE-02 ve FE-03. |

### Yayın hazırlığı sonrası doğrulama · 06.12.2026

| Kontrol | Durum | Sonuç |
|---|---|---|
| `npm.cmd test`, `npm.cmd run lint`, `npm.cmd run build` | Pass | 20/20 test, 0 failed, 0 skipped. Lint ve production build çıkış kodları 0. |
| `_redirects` dosyasının build çıktısı | Pass | `public/_redirects` ve `dist/_redirects` SHA-256 değerleri eşleşti. Kural `/* /index.html 200`. |
| Yerel statik production sunucusu ve Chrome | Pass | Çıktıdaki kuralı uygulayan yerel sunucuda `/overview`, `/nurses` ve `/shifts` doğrudan açılışta ve önbelleksiz yeniden yüklemede HTTP 200 döndürdü. İlgili React ekranları ve derlenmiş CSS yüklendi. Yapılandırılan gerçek test API’sinin okuma uçları da 200 döndürdü. Backend yalnız `shiftcare_test` üzerinde okuma yaptı. |
| `VITE_API_BASE_URL` build-time doğrulaması | Pass | Ayrı production deneme derlemesinde verilen örnek HTTPS adresi JavaScript çıktısında bulundu. Yerel geliştirme API adresi bu pakete eklenmedi. Bu kontrol uzak uçla bağlantı kurmadı. |
| Netlify yayını ve canlı API | Not Run | Sağlayıcı üzerinde deploy, canlı CRUD ve prod CORS doğrulaması bekliyor. FE-02 ve FE-03. |

### LocalStorage Demo Mode doğrulaması · 08.12.2026

Personel ve vardiya servisleri Vite çalışma moduna göre REST veya LocalStorage kullanıyor. Yerel demo tek bir sürümlü anahtara kayıt yapıyor. İlk açılışta altı sentetik personel ve altı vardiya oluşuyor. Kayıtlar silinse de anahtar durduğu sürece örnekler yeniden oluşmuyor. Hatalı veri ve erişim sorunları arayüzde gösteriliyor. Form doğrulaması, filtreler, dashboard ve çizelge iki modda aynı ekranları kullanıyor. [Demo servisleri](../src/services/demoServices.js) · [LocalStorage katmanı](../src/services/demoStore.js)

| Kontrol | Durum | Sonuç |
|---|---|---|
| Frontend `npm.cmd test` ve `npm.cmd run lint` | Pass | 25/25 test, 0 failed, 0 skipped. ESLint çıkış kodu 0. |
| Demo `npm.cmd run build` | Pass | `VITE_DATA_MODE=demo` ile derlendi. `public/_redirects` ve `dist/_redirects` SHA-256 değerleri eşleşti. |
| API `npm.cmd run build -- --outDir dist/api-regression` | Pass | `VITE_DATA_MODE` tanımsız ve test API adresi ayarlı iken varsayılan API paketi derlendi. |
| Chrome 158.0.8127.108 ve production demo paketi | Pass | API 3001 portunda kapalıyken sentetik ilk kayıtlar, personel ve vardiya CRUD, pasife alma ve yeniden etkinleştirme, çakışma ve dinlenme hataları, başarısız düzenlemede formun ve kaydın korunması, takvim, filtreler ve Genel Bakış doğrulandı. Üç rota doğrudan açıldı. Yenileme, boş listeler ve bozuk veri uyarısı doğrulandı. Tarayıcı ağ kaydında backend HTTP isteği görülmedi. |
| Chrome 158.0.8127.108 ve production API paketi | Pass | Express test API’si, kimliği doğrulanan `shiftcare_test` üzerinde health 200 döndürdü. Personel ve vardiya CRUD, 409 hataları, aylık çizelge, filtre ve yenileme doğrulandı. Tarayıcıda API trafiği engellendiğinde bağlantı hatası görüldü, demo verisi oluşmadı. Test kayıtları temizlendi. |
| Backend `npm.cmd test` ve `npm.cmd run test:db` | Pass | 29/29 backend testi ve doğrulanmış `shiftcare_test` bağlantısında 19/19 PostgreSQL testi geçti. |
| Netlify canlı adresi, canlı demo CRUD, kalıcılık ve doğrudan rotalar | Not Run | Canlı yayın yapılmadı. FE-02 ve FE-03 açık. |

## Eğitim teslimi kontrolü

| Gereksinim | Durum |
|---|---|
| Modern JavaScript kütüphanesi | **Karşılandı.** React 19.3.1 ve Vite 8.4.1. [package.json:17](../package.json#L17) |
| CSS | **Karşılandı.** Tailwind CSS 4.3.5, tarayıcı ve production build ile doğrulandı. [package.json:24](../package.json#L24) |
| Ekleme, listeleme, güncelleme ve silme | **Yerelde karşılandı.** Personel ve vardiya işlemleri production demo ve gerçek API paketleriyle doğrulandı. Canlı demo kontrolü TK-07/TK-09’a bağlı. |
| Public GitHub repository | **Kısmen karşılandı.** Depo public, uygulama `develop` dalında. `main` dalına geçiş ortak teslime ertelendi. FE-01. |
| En az bir proje ekran görüntüsü | **Karşılandı.** Altı gerçek tarayıcı ekran görüntüsü README’den erişilebilir. FE-04. |
| Netlify veya muadili canlı yayın | **Doğrulanmadı.** Yapılandırma yerelde doğrulandı. FE-02 ve FE-03. |

## Teslim öncesi kalan işlemler

1. TK-09’da yayın yetkisiyle Netlify’de statik demo paketini yayımla. [Netlify yapılandırması](../netlify.toml)
2. TK-07 ve TK-10 kapanışında canlı bağlantıyla Demo Modu göstergesini, CRUD’u, filtreleri, doğrudan rota açılışını, yenileme sonrası kalıcılığı ve ağ kaydını doğrula. Ortak teslim sırasında son public GitHub ve canlı site bağlantılarını anonim oturumla aç. [Test Plan:156](ShiftCare_Test_Plan_v0.2.md#L156)

Demo kodu, yayın ayarları, README ve rapor çalışma ağacında. Canlı yayın ve Git kaydı bekliyor.
