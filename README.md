# 🛠️ Smart Tool v9.0 - Browser Console Widget

![Version](https://img.shields.io/badge/version-9.0-blue.svg) ![Tech](https://img.shields.io/badge/technology-JavaScript%20%7C%20Tesseract.js-yellow.svg) ![License](https://img.shields.io/badge/license-MIT-green.svg)

**Smart Tool**, tarayıcı eklentisi kurmaya gerek kalmadan, doğrudan Google Chrome konsolu üzerinden çalışan gelişmiş bir ekran yakalama ve OCR (Resimden Yazıya Çevirme) aracıdır.

Mühendislik odaklı bir yaklaşımla geliştirilen bu araç; sayfaya dinamik olarak kütüphane enjekte eder, yapay zeka motorunu (Tesseract.js) performanslı bir şekilde yönetir ve modern, taşınabilir (floating) bir arayüz sunar.

## 🌟 Özellikler

### 📸 Gelişmiş Ekran Görüntüsü (Screenshot)
*   Sayfa üzerinde dilediğiniz alanı fare ile seçip anında `.png` formatında kaydedebilirsiniz.
*   **Auto-Fit Modal:** Yakalanan görüntü ne kadar büyük olursa olsun, önizleme penceresine orantılı bir şekilde sığdırılır.

### 📝 Yapay Zeka Destekli OCR (Resimden Yazı Alma)
*   **Tesseract.js Entegrasyonu:** Tarayıcı içerisinde çalışan LSTM tabanlı yapay zeka motoru.
*   **Smart Padding (Kenar Düzeltme):** Seçilen alanın etrafına otomatik olarak beyaz boşluk (padding) eklenerek, harflerin kenarda kesilmesi engellenir ve okuma doğruluğu %99'a çıkarılır.
*   **Upscaling:** Seçilen alan işlenmeden önce 2.5 kat büyütülerek (High DPI) yapay zekaya sunulur.
*   **Worker Caching:** Yapay zeka motoru ilk çalıştırmada hafızaya alınır, sonraki taramalarda bekleme süresi ortadan kaldırılır.

### 🎨 UX/UI & Ergonomi
*   **Floating Widget:** Ekranın istenilen yerine sürüklenebilen şık yan çubuk.
*   **Adaptive Positioning:** Araç çubuğu ekranın soluna çekildiğinde ipuçları (tooltips) sağa, sağa çekildiğinde sola açılarak ekran dışına taşmayı engeller.
*   **Progress Feedback:** OCR işlemi sırasında anlık ilerleme çubuğu gösterimi.
*   **İmza:** Özel tasarlanmış "K.Ş" mühür imzası.

## 🚀 Kurulum ve Kullanım

Bu aracı kullanmak için herhangi bir dosya indirmenize veya `exe` kurmanıza gerek yoktur.

1.  Bu repodaki `smart-tool.js` dosyasının içeriğini kopyalayın.
2.  Chrome'da işlem yapmak istediğiniz web sayfasını açın.
3.  **F12** tuşuna basarak Geliştirici Araçlarını (DevTools) açın ve **Console** sekmesine gelin.
4.  Kodu yapıştırın ve **Enter**'a basın.
5.  Ekranda beliren Widget'ı kullanmaya başlayın!

## ⚙️ Teknik Detaylar

Bu proje "Single File Component" mantığıyla tasarlanmıştır.

*   **Dinamik Enjeksiyon:** `html2canvas` ve `tesseract.js` kütüphaneleri CDN üzerinden runtime (çalışma zamanı) sırasında yüklenir.
*   **CSS-in-JS:** Tüm stil dosyaları JavaScript içinde kapsüllenmiştir, dışarıdan CSS dosyası gerektirmez.
*   **Memory Management:** "Kapat" butonuna basıldığında `worker.terminate()` fonksiyonu çağrılarak tarayıcı belleği temizlenir.

## 📂 Dosya Yapısı

smart-tool/
├── smart-tool.js # Konsola yapıştırılacak ana kod
└── README.md # Proje dökümantasyonu

## 📸 Ekran Görüntüleri

*(Buraya projenin çalışırken alınmış ekran görüntülerini ekleyebilirsiniz)*

## 👨‍💻 Geliştirici

**K.Ş** - *Engineer & UX/UI Specialist*

Bu proje, karmaşık web teknolojilerini basit ve erişilebilir hale getirmek amacıyla tasarlanmıştır.

---
*Lisans: MIT*
