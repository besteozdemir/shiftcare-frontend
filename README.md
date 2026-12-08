# ShiftCare Frontend

ShiftCare Release 0.1, hemşire kayıtlarını ve manuel vardiya atamalarını yönetmek için tasarlanan bir eğitim demosudur. Frontend altyapısı React, Vite, JavaScript, Tailwind CSS, React Router ve Lucide React kullanır.

## Yerel ortam

| Bileşen | TK-01’de doğrulanan değer |
|---|---|
| Geliştirme ortamı | Windows, PowerShell, VS Code |
| Node.js / npm | 22.18.0 LTS / 10.9.3 |
| Git | 2.38.1.windows.1 |
| Vite geliştirme adresi | `http://localhost:5173` |
| API adresi | `http://localhost:3001/api/v1` |

## Çalışma modları

| `VITE_DATA_MODE` | Veri kaynağı |
|---|---|
| `api` (varsayılan) | Yerel Express API ve PostgreSQL. `VITE_API_BASE_URL`, `/api/v1` ile biten tam API adresidir. |
| `demo` | Tarayıcı LocalStorage’ı. Personel ve vardiya işlemleri, aylık çizelge, filtreler ve Genel Bakış sunucu gerektirmeden çalışır. |

Mod, Vite başlatılırken veya derlenirken seçilir. API kesintisinde arayüz bağlantı hatasını gösterir ve API modunda kalır. Vite değişkenleri tarayıcıya açıktır. Veritabanı bağlantı bilgilerini ve diğer sırları backend’in yerel yapılandırmasında tut.

## Kurulum ve çalıştırma

Node.js 22.18.0 veya üzeriyle frontend repo kökünde çalıştır.

```powershell
npm.cmd ci
```

**API modu.** Yerel Express API’yi ve PostgreSQL’i backend README’sine göre başlat. Backend’in `CORS_ORIGIN` değeri `http://localhost:5173` ile eşleşmelidir. Aşağıdaki kopyalama adımını yalnızca `.env` yoksa çalıştır. Mevcut `.env` kullanılıyorsa `VITE_DATA_MODE=api` ve API adresini kontrol et.

```powershell
Copy-Item .env.example .env
npm.cmd run dev
```

**Demo modu.** PowerShell’de repo kökünden çalıştır.

```powershell
$env:VITE_DATA_MODE = 'demo'
npm.cmd run dev
```

API moduna dönmek için geliştirme sunucusunu durdur, bu oturumda `Remove-Item Env:VITE_DATA_MODE` çalıştır ve sunucuyu yeniden başlat. Modu kalıcı olarak seçmek için yerel `.env` dosyasında ilgili değeri kullan.

Arayüz `http://localhost:5173` adresinde açılır. Genel Bakış, seçilen moda göre API bağlantı durumunu veya **Demo Modu** göstergesini, personel sayılarını, İstanbul saatine göre bugünkü vardiya dağılımını ve pazartesi–pazar haftalık dağılımını gösterir. Hızlı işlemler Personel ve Vardiya formlarını veya aylık çizelgeyi açar.

Demo ilk açılışta altı sentetik personel ve o açılışın İstanbul tarihine göre örnek vardiyalar ekler. Veriler tarayıcı profili ve site adresi (protokol, alan adı ve port) bazında saklanır. Sayfa yenilenince düzenlemeler ve silmeler korunur. Bozuk veri veya depolama engeli varsa uygulama hata gösterir ve mevcut veriyi korur. Demoyu sıfırlamak için, demo kayıtlarını silmek istediğinden emin olduktan sonra, tarayıcının geliştirici araçlarında yalnızca ilgili sitenin `shiftcare.demo.v1` LocalStorage anahtarını kaldır ve sayfayı yenile. Demo manuel atamaları eğitim amaçlı taslak olarak kullanır.

| Rota | Sayfa |
|---|---|
| `/` | Personel’e yönlendirme |
| `/overview` | Genel Bakış |
| `/nurses` | Personel |
| `/shifts` | Vardiya |

## API istemcisi

`src/services/apiClient.js`, `VITE_API_BASE_URL` adresini kullanır. İstek yollarını `/health` gibi API köküne göre ver. Başarıda `{ data, status, location }` döner. `204` yanıtlarında `data` değeri `null` olur. Backend hatalarında `ApiError` üzerinden durum, hata kodu, mesaj ve varsa alan detaylarına erişilir. `signal` ile istek iptal edilebilir.

İki mod aynı personel ve vardiya servis sözleşmelerini kullanır. Aktiflik filtresi seçilen veri kaynağında, ad-soyad araması tarayıcıda çalışır. Vardiya geçmişi olan personel silme isteğinde pasife alınır ve düzenleme formundan yeniden etkinleştirilebilir. Her iki modda da yalnızca sentetik personel verisi kullan.

Vardiya çizelgesi ve liste aynı vardiya kayıtlarını kullanır. Ay, personel, tarih ve vardiya türü filtreleri tarayıcıda uygulanır. Çizelgede boş bir hücreden doğrudan atama başlatılabilir. Pasif personelin mevcut vardiyaları görünür ve yeni atama için yalnızca aktif personel seçilebilir.

## Kontroller ve production build

```powershell
npm.cmd run lint
npm.cmd test
$env:VITE_DATA_MODE = 'demo'
npm.cmd run build
npm.cmd run preview
```

Derleme çıktısı `dist/` klasöründedir. Komutlar demo paketini `http://localhost:4173` adresinde önizler. Yerel API paketi için derlemeden önce `VITE_DATA_MODE=api` ve `VITE_API_BASE_URL` değerlerini ayarla.

## Canlı yayın yapılandırması

Netlify, Node.js 22.18.0 ve `VITE_DATA_MODE=demo` ile `npm run build` çalıştırır ve `dist/` klasörünü yayımlar. Derlemede `dist/_redirects` olarak kopyalanan SPA kuralı `/overview`, `/nurses` ve `/shifts` rotalarının doğrudan açılmasını ve yenilenmesini sağlar. [Netlify yapılandırması](netlify.toml) · [SPA yönlendirme kuralı](public/_redirects) · [Netlify Vite rehberi](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)

Canlı eğitim demosu yalnızca statik frontend paketini kullanır. Express ve PostgreSQL yerel API modu için kullanılır.

## Teslim ekran görüntüleri

Ekran görüntüleri çalışan uygulamadan sentetik demo verileriyle alındı.

- [Genel Bakış](docs/screenshots/01-genel-bakis.png)
- [Personel listesi](docs/screenshots/02-personel-listesi.png)
- [Personel ekleme formu](docs/screenshots/03-personel-ekleme.png)
- [Aylık vardiya çizelgesi](docs/screenshots/04-aylik-vardiya-cizelgesi.png)
- [Vardiya atama formu](docs/screenshots/05-vardiya-atama.png)
- [Filtrelenmiş vardiya listesi](docs/screenshots/06-vardiya-listesi.png)

[Proje çalışma kuralları ve belge sürümleri](AGENTS.md) · [Arayüz tasarımı](docs/ShiftCare_UI_UX_Design_v0.2.md) · [API sözleşmesi](docs/ShiftCare_API_Specification_v0.2.md) · [Test planı](docs/ShiftCare_Test_Plan_v0.2.md)
