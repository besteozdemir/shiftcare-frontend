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

Arayüz `http://localhost:5173` adresinde açılır. Genel Bakış, backend çalıştığında `GET /api/v1/health` ile gerçek bağlantı durumunu gösterir. Personel sayfası gerçek API üzerinden kayıt ekleme, detay, düzenleme ve silme/pasife alma işlemlerini destekler. Vardiya sayfasında taslak atamalar aylık çizelgede ve filtrelenebilir listede görüntülenir.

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

Derleme çıktısı `dist/` klasöründedir. Önizlemeden önce geliştirme sunucusunu kapat. Production derlemesinden önce hedef API için `VITE_API_BASE_URL` değerini ayarla. Statik sunucuda `/overview`, `/nurses` ve `/shifts` gibi doğrudan adreslerin açılması için SPA fallback’i `index.html` olarak yapılandır.

[Proje çalışma kuralları ve belge sürümleri](AGENTS.md) · [Arayüz tasarımı](docs/ShiftCare_UI_UX_Design_v0.2.md) · [API sözleşmesi](docs/ShiftCare_API_Specification_v0.2.md) · [Test planı](docs/ShiftCare_Test_Plan_v0.2.md)
