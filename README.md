# 🚀 MonicaProject - Gelişmiş Yapay Zeka Destekli Kayıt Altyapısı

![Discord Bot](https://img.shields.io/badge/Discord.js-v14-blue?style=for-the-badge&logo=discord)
![MonicaProject](https://img.shields.io/badge/MonicaProject-Llama3-red?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Geli%C5%9Fmi%C5%9F-green?style=for-the-badge)

MonicaProject, modern Discord sunucuları için tasarlanmış, **Buton + Modal (Form)** tabanlı ve **Groq Llama 3.3** yapay zeka entegrasyonuna sahip profesyonel bir kayıt sistemidir. Üyeler için en kolay, yetkililer için en hızlı kayıt deneyimini sunar.

## ✨ Öne Çıkan Özellikler

- 🤖 **Yapay Zeka (MonicaProject):** Yeni üyelere özel, halis muhalis Türkçe ve yaratıcı hoş geldin mesajları.
- 📝 **Butonlu & Modallı Kayıt:** Üyeler `/kayit-kur` mesajındaki butona tıklar, karşılarına açılan modern formu (isim, yaş) doldurur.
- 🛡️ **Yetkili Onay Paneli:** Başvurular log kanalına düşer. Yetkililer tek tıkla **Erkek**, **Kadın** onayı verebilir veya **Reddedebilir**.
- ⚡ **Otomatik İşlemler:** Onay verildiği an isimlendirme, rol verme ve kayıtsız rolünü alma işlemleri saniyeler içinde yapılır.
- 📊 **İstatistik & Top 10:** Yetkililerin performansını `/istatistik` ve `/top-kayit` komutlarıyla takip edin.
- 🔔 **Sesli Bildirim:** Kayıtsız bir üye teyit kanalına girdiğinde yetkililere MonicaProject tarafından anında bildirim gönderilir.
- 📁 **Sıfır Kurulum Veritabanı:** `croxydb` ile ek bir veritabanı kurulumuna gerek duymadan her şeyi yerel olarak saklar.

## 🛠️ Kurulum

1. **Node.js:** Bilgisayarınızda Node.js v16.x veya üzeri yüklü olmalıdır.
2. **Paketleri Yükleyin:**
   ```bash
   npm install
   ```
3. **Ayarlar:**
   - `.env` dosyasını açın ve `TOKEN` ile `GROQ_API_KEY` bilgilerini girin.
   - `config.json` dosyasını açın ve Sunucu/Rol/Kanal ID'lerini tanımlayın.

### 🔑 Gerekli Anahtarlar Nasıl Alınır?

#### 1. Discord Bot Token Alma
1. [Discord Developer Portal](https://discord.com/developers/applications) adresine gidin.
2. **"New Application"** butonuna tıklayıp bir isim verin.
3. Sol menüden **"Bot"** sekmesine gelin.
4. **"Reset Token"** diyerek botunuzun tokenini kopyalayın (Bu `.env`'deki `TOKEN` kısmına gelecek).
5. Aynı sayfada aşağı inip **"Privileged Gateway Intents"** altındaki tüm seçenekleri (Presence, Server Members, Message Content) aktif edin.

#### 2. Groq API Key Alma
1. [Groq Console](https://console.groq.com/keys) adresine gidin.
2. Varsa hesabınızla giriş yapın yoksa ücretsiz üye olun.
3. **"Create API Key"** butonuna tıklayın.
4. Oluşturulan anahtarı kopyalayın (Bu `.env`'deki `GROQ_API_KEY` kısmına gelecek).
4. **Botu Başlatın:**
   - `baslat.bat` dosyasına çift tıklayın veya `node src/index.js` komutunu kullanın.

## 📜 Komutlar

| Komut | Açıklama | Yetki |
|-------|----------|-------|
| `/yardim` | Botun tüm özelliklerini listeler. | Herkes |
| `/kayit-kur` | Butonlu kayıt sistemini kurar. | Yönetici |
| `/istatistik` | Kişisel kayıt istatistiklerinizi gösterir. | Yetkili |
| `/top-kayit` | Sunucudaki en çok kayıt yapanları listeler. | Yetkili |
| `/kayit` | Manuel (eski usul) kayıt yapmanızı sağlar. | Yetkili |
| `/ping` | Botun gecikme sürelerini ölçer. | Herkes |

## ⚙️ Yapılandırma (config.json)

Botun doğru çalışması için `config.json` içindeki şu alanları doldurduğunuzdan emin olun:
- `roles`: Yetkili, Erkek, Kadın ve Kayıtsız rol ID'leri.
- `channels`: Kayıt, Log, Hoşgeldin ve Teyit Ses kanalı ID'leri.
- `ai_model`: Kullanılacak MonicaProject (Groq) modeli.

---
*Developed with MonicaProject Power 🚀*
