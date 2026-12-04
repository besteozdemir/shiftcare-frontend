# ShiftCare Frontend

ShiftCare Release 0.1, hemşire kayıtlarını ve manuel vardiya atamalarını yönetmek için tasarlanan bir eğitim demosudur. Web arayüzü React, Vite, JavaScript ve Tailwind CSS kullanacak. Veri erişimi ShiftCare REST API üzerinden gerçekleşecek.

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

## TK-01 teslim durumu

Bu branch yerel ortam şablonunu ve tasarım belgelerini içerir. Paket manifesti, Vite başlangıcı ve tarayıcı doğrulaması TK-05 kapsamında hazırlanacak. Çalıştırma ve derleme komutları frontend başlangıcında README’ye eklenecek.

[Proje çalışma kuralları ve belge sürümleri](AGENTS.md) · [Arayüz tasarımı](docs/ShiftCare_UI_UX_Design_v0.2.md) · [API sözleşmesi](docs/ShiftCare_API_Specification_v0.2.md) · [Test planı](docs/ShiftCare_Test_Plan_v0.2.md)
