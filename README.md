# Lost and Found - Universitas Cakrawala (prototype)

Struktur folder:

    index.html   halaman web
    style.css    tampilan (gaya Liquid Glass)
    app.js       logika dan data awal
    assets/      foto barang (PNG)

Cara menjalankan: klik dua kali index.html. Tidak perlu server.

Penyimpanan data:
- Data awal ada di app.js (variabel DATA_AWAL).
- Barang baru dan perubahan status disimpan di browser (localStorage),
  jadi tetap ada setelah halaman dimuat ulang atau browser ditutup.
- Data hanya ada di browser dan perangkat yang sama. Orang lain tidak
  melihat data Anda. Untuk data bersama diperlukan backend dan database.
- Tombol "Kembalikan Data Contoh" di Beranda mengembalikan 8 data awal.
- Untuk mengganti data awal, edit DATA_AWAL di app.js dan taruh fotonya
  di folder assets/. Jika data lama sudah tersimpan di browser, klik
  "Kembalikan Data Contoh" agar perubahan terlihat.
