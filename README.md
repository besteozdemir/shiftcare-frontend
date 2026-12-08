# ShiftCare

ShiftCare, hemşire kayıtlarını ve manuel vardiya atamalarını yönetmek için geliştirilmiş bir eğitim projesidir. Sentetik kayıtlar üzerinden personel uygunluğu ve nöbet sonrası dinlenme kurallarını uygular.

## Canlı Demo

[ShiftCare’i Netlify’de aç](https://shiftcareonline.netlify.app)

İlk açılışta örnek kayıtlar oluşturulur. Değişiklikler tarayıcının LocalStorage alanında saklanır.

## Özellikler

- Personel ve vardiya ekleme, listeleme, detay görüntüleme, düzenleme ve silme
- Vardiya geçmişi olan personeli pasife alma ve yeniden etkinleştirme
- M, U ve N vardiya türleriyle aylık çizelge
- Personel ve vardiya filtreleri, Genel Bakış istatistikleri

## Kullanılan Teknolojiler

JavaScript, React, React Router, Vite, Tailwind CSS, LocalStorage, Node.js, Express ve PostgreSQL.

## Kurulum ve Çalıştırma

Node.js 22.18.0 veya üzeriyle frontend deposunun kökünde PowerShell’den bağımlılıkları kur.

```powershell
npm.cmd ci
```

**LocalStorage modu**

```powershell
$env:VITE_DATA_MODE = 'demo'
npm.cmd run dev
```

**API modu (varsayılan)**

Yerel PostgreSQL’i hazırla ve Express API’yi başlat. Backend’in `CORS_ORIGIN` değeri `http://localhost:5173` olmalı. [Backend kurulum adımları](https://github.com/besteozdemir/shiftcare-backend/tree/chore/backend-release-preparation#kurulum-ve-çalıştırma)

```powershell
$env:VITE_DATA_MODE = 'api'
$env:VITE_API_BASE_URL = 'http://localhost:3001/api/v1'
npm.cmd run dev
```

Her iki modda arayüz `http://localhost:5173` adresinde açılır. Mod değiştirirken geliştirme sunucusunu yeniden başlat.

## Backend

[ShiftCare Backend GitHub deposu](https://github.com/besteozdemir/shiftcare-backend)

## Ekran Görüntüleri

- [Genel Bakış](docs/screenshots/01-genel-bakis.png)
- [Personel listesi](docs/screenshots/02-personel-listesi.png)
- [Personel ekleme formu](docs/screenshots/03-personel-ekleme.png)
- [Aylık vardiya çizelgesi](docs/screenshots/04-aylik-vardiya-cizelgesi.png)
- [Vardiya atama formu](docs/screenshots/05-vardiya-atama.png)
- [Filtrelenmiş vardiya listesi](docs/screenshots/06-vardiya-listesi.png)
