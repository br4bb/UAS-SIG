# GeoDesa Jepara: Sistem Pemetaan Wilayah Terintegrasi

Aplikasi Web GIS komprehensif untuk pemetaan wilayah desa di Jepara, dikembangkan oleh **Muhammad Rajikh**.

## 🌟 Fitur Utama

### 1. Pemetaan Spesifik Jepara
- Koordinat awal terpusat di Jepara (Lat: -6.5891, Lng: 110.6783)
- Tingkat zoom optimal untuk area desa
- Integrasi dengan OpenStreetMap

### 2. Sistem Layering Interaktif
**Fasilitas Umum:**
- Kantor Desa (marker merah)
- Sekolah (marker biru)
- Posyandu (marker hijau)
- Masjid (marker ungu)

**Infrastruktur:**
- Jaringan jalan (polyline abu-abu)
- Jembatan (marker oranye)
- Sistem irigasi

**Penggunaan Lahan:**
- Area pemukiman (polygon kuning transparan)
- Area persawahan (polygon hijau transparan)
- Area hutan (polygon hijau tua transparan)

### 3. Manajemen Data Advanced (CRUD)
- **Tambah Lokasi**: Klik tombol → Klik di peta → Isi form → Simpan
- **Edit Lokasi**: Klik marker → Edit informasi
- **Hapus Lokasi**: Akses melalui mode edit
- **Pencarian**: Search bar untuk mencari lokasi berdasarkan nama

### 4. Dashboard Statistik Real-time
- Perhitungan otomatis jumlah fasilitas per kategori
- Total lokasi yang terdaftar
- Update otomatis saat data berubah

### 5. Persistensi Data & Export
- Data tersimpan di LocalStorage (tidak hilang saat refresh)
- Export data ke format JSON
- Timestamp dan metadata lengkap

## 🎨 Desain & UI

### Teknologi
- **Frontend**: HTML5, Tailwind CSS, JavaScript ES6+
- **Map Engine**: Leaflet.js
- **Icons**: Lucide Icons
- **Storage**: LocalStorage API

### Tema Design
- **Palet Warna**: Navy Blue (#1e3a8a) & Emerald Green (#10b981)
- **Layout**: Sidebar kiri untuk kontrol, Map area utama full screen
- **Style**: Modern Professional dengan komponen responsif

## 🚀 Cara Penggunaan

1. **Buka aplikasi** - Load `index.html` di browser
2. **Eksplorasi peta** - Gunakan kontrol zoom dan pan
3. **Toggle layer** - Aktifkan/nonaktifkan layer di sidebar
4. **Tambah lokasi baru**:
   - Klik tombol "Tambah Lokasi"
   - Klik di peta pada posisi yang diinginkan
   - Isi form dengan nama dan kategori
   - Klik "Simpan"
5. **Edit/Hapus lokasi**:
   - Klik pada marker yang ada
   - Pilih "Edit" di popup
   - Ubah informasi atau hapus lokasi
6. **Cari lokasi** - Gunakan search bar di atas sidebar
7. **Export data** - Klik tombol "Export Data" untuk unduh

## 📊 Data Sample

Aplikasi sudah dilengkapi dengan data sample:
- 1 Kantor Desa
- 2 Sekolah (SDN 1 & SMPN 1 Jepara)
- 1 Posyandu
- 1 Masjid Agung
- Jaringan jalan utama
- Area penggunaan lahan (pemukiman, sawah, hutan)

## 🔧 Struktur File

```
geodesa-jepara/
├── index.html          # Main HTML file
├── app.js             # JavaScript application logic
└── README.md          # Documentation
```

## 💾 Penyimpanan Data

Data disimpan menggunakan LocalStorage dengan struktur:
```json
{
  "markers": {
    "markerId": {
      "lat": -6.5891,
      "lng": 110.6783,
      "name": "Nama Lokasi",
      "category": "kategori",
      "description": "Deskripsi opsional"
    }
  }
}
```

## 🎯 Target Pengguna

- Perangkat Desa untuk manajemen wilayah
- Masyarakat untuk informasi fasilitas umum
- Peneliti untuk analisis spasial desa
- Developer untuk referensi implementasi Web GIS

---

**Dikembangkan dengan ❤️ oleh Muhammad Rajikh**  
*Sistem Pemetaan Wilayah Terintegrasi untuk Kemajuan Desa*