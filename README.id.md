# affiliate-product-scout

Mencari produk affiliate yang layak direkomendasikan. Produk yang lemah disingkirkan, sisanya diberi nilai, lalu ulasan terbarunya dibaca untuk mencari keluhan sebelum Anda mempromosikannya.

[Read in English](README.md).

Setiap produk yang ditolak disertai alasannya, misalnya "50% dari 6 ulasan terbaru mengeluhkan produknya". Laporannya ditulis dalam bahasa Inggris.

## Coba dulu

Butuh [Node.js](https://nodejs.org) 22.12 atau lebih baru. Data contohnya rekaan, dan tidak perlu akun apa pun.

```bash
npm install
npm run shortlist         # hasilnya di output/shortlist.md, .csv, dan .json
npm run brief -- desk-oak # hasilnya di output/briefs/desk-oak.md
```

Brief berisi fakta produk, keluhan pembeli, dan hal yang perlu dijawab jujur di video.

## Lewat Claude Code

Buka folder ini di [Claude Code](https://claude.com/claude-code), lalu tulis permintaan biasa:

> Ini CSV produk dapur di bawah 100 ribu. Tiga mana yang sebaiknya saya buatkan video?

Supaya bisa dipakai dari folder mana pun, simpan repo ini di `~/.claude/skills/affiliate-product-scout`.

## Pakai produk sendiri

**Dari berkas.** Siapkan `products.csv` dan `reviews.csv` dalam satu folder dengan format seperti [examples/data](examples/data), lalu:

```bash
npm run shortlist -- --config config/indonesia.json --data data/dapur
```

Kolom `searchTerm` harus sama dengan salah satu kata pencarian di berkas config.

**Dari data langsung.** Mengambil produk terlaris dan ulasan Shopee, Google Trends, dan iklan TikTok yang ramai lewat [Apify](https://apify.com). Akunnya milik Anda, dan setiap pengambilan ditagih oleh Apify. Salin `.env.example` menjadi `.env`, isi tokennya, lalu:

```bash
npm run shortlist -- --source apify --config config/indonesia.json
```

Tambahkan juga kunci [RapidAPI](https://rapidapi.com) kalau ingin nilainya memakai komisi asli Shopee, bukan perkiraan.

## Batasannya

- Nilai hanya mengurutkan produk menurut pengaturan Anda, bukan meramal penjualan.
- Keluhan dicari dari kata-katanya, dalam bahasa Indonesia dan Inggris. Tetap baca beberapa ulasan sendiri.
- Komisi hanya perkiraan, dan ditandai begitu, kecuali angka aslinya diisi di CSV atau diambil lewat RapidAPI.
- Tidak membuat tautan affiliate, video, atau posting.

Penjelasan lengkapnya ada dalam bahasa Inggris: [sumber data](docs/data-sources.md) dan [cara menilai](docs/scoring.md).

## Lisensi

[MIT](LICENSE). Dibuat oleh [Samsul Hadi](https://samsulhadiss.com).
