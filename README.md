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

## Ortam değişkeni

Geliştirme ortamını hazırlarken repo kökünde `Copy-Item .env.example .env` ile yerel kopyayı oluştur. `VITE_API_BASE_URL` değeri `/api/v1` yolunu da içeren tam adresi kullanır. Vite değişkenleri tarayıcıya açıktır. Veritabanı bağlantı bilgilerini ve diğer sırları backend’in yerel yapılandırmasında tut.

Backend ayarındaki `CORS_ORIGIN`, web geliştirme adresi olan `http://localhost:5173` ile eşleşir. PowerShell’de npm sürümünü `npm.cmd --version` ile doğrula.

## Kurulum ve çalıştırma

Node.js 22.18.0 veya üzeriyle frontend repo kökünde çalıştır. `.env` dosyan zaten varsa kopyalama adımını atla.

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```

Arayüz `http://localhost:5173` adresinde açılır. Genel Bakış, API bağlantı durumunu, personel sayılarını, İstanbul saatine göre bugünkü vardiya dağılımını ve pazartesi–pazar haftalık dağılımını gösterir. Hızlı işlemler Personel ve Vardiya formlarını veya aylık çizelgeyi açar.

| Rota | Sayfa |
|---|---|
| `/` | Personel’e yönlendirme |
| `/overview` | Genel Bakış |
| `/nurses` | Personel |
| `/shifts` | Vardiya |

## API istemcisi

`src/services/apiClient.js`, `VITE_API_BASE_URL` adresini kullanır. İstek yollarını `/health` gibi API köküne göre ver. Başarıda `{ data, status, location }` döner. `204` yanıtlarında `data` değeri `null` olur. Backend hatalarında `ApiError` üzerinden durum, hata kodu, mesaj ve varsa alan detaylarına erişilir. `signal` ile istek iptal edilebilir.

Personel özetleri `/nurses?status=all` yanıtından hesaplanır. Aktiflik filtresi API üzerinden, ad-soyad araması seçili listenin üzerinde tarayıcıda çalışır. Vardiya geçmişi olan personel silme isteğinde pasife alınır ve düzenleme formundan yeniden etkinleştirilebilir. Yerel incelemede yalnızca sentetik personel verisi kullan.

Vardiya çizelgesi ve liste aynı `/shifts` yanıtını kullanır. Ay, personel, tarih ve vardiya türü filtreleri tarayıcıda uygulanır. Çizelgede boş bir hücreden doğrudan atama başlatılabilir. Pasif personelin mevcut vardiyaları görünür ve yeni atama için yalnızca aktif personel seçilebilir.

## Kontroller ve production build

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Derleme çıktısı `dist/` klasöründedir. Önizlemeden önce geliştirme sunucusunu kapat.

## Canlı yayın yapılandırması

Netlify, [netlify.toml](netlify.toml) üzerinden Node.js 22.18.0 ile `npm run build` çalıştırır ve `dist/` klasörünü yayımlar. [SPA yönlendirme kuralı](public/_redirects) derlemede `dist/_redirects` olarak kopyalanır. Böylece `/overview`, `/nurses` ve `/shifts` doğrudan açıldığında veya yenilendiğinde `index.html` üzerinden çalışır.

Production build ortamında `VITE_API_BASE_URL` değerini erişilebilir HTTPS demo API’sinin `/api/v1` ile biten tam adresine ayarla. `.env.example` yerel geliştirme değerini içerir. Vite bu değişkeni build sırasında tarayıcı paketine ekler. Değiştiğinde yeniden derle ve bağlantı bilgileri veya parola gibi sırları `VITE_` değişkenlerinde saklama. Backend’in CORS ayarında canlı frontend origin’ine izin verilmelidir.

## Teslim ekran görüntüleri

Ekran görüntüleri çalışan uygulamadan sentetik demo verileriyle alındı.

- [Genel Bakış](docs/screenshots/01-genel-bakis.png)
- [Personel listesi](docs/screenshots/02-personel-listesi.png)
- [Personel ekleme formu](docs/screenshots/03-personel-ekleme.png)
- [Aylık vardiya çizelgesi](docs/screenshots/04-aylik-vardiya-cizelgesi.png)
- [Vardiya atama formu](docs/screenshots/05-vardiya-atama.png)
- [Filtrelenmiş vardiya listesi](docs/screenshots/06-vardiya-listesi.png)

[Proje çalışma kuralları ve belge sürümleri](AGENTS.md) · [Arayüz tasarımı](docs/ShiftCare_UI_UX_Design_v0.2.md) · [API sözleşmesi](docs/ShiftCare_API_Specification_v0.2.md) · [Test planı](docs/ShiftCare_Test_Plan_v0.2.md)
