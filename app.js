(function () {
  'use strict';

  // ===== Data master & helper =====
  const KATEGORI = ['Elektronik', 'Dokumen', 'Tas', 'Pakaian', 'Kendaraan', 'Lainnya'];
  const LOKASI = ['Perpustakaan', 'Laboratorium Komputer', 'Kantin', 'Ruang Kelas', 'Mushola', 'Parkiran', 'Gedung Rektorat'];
  const STATUS = ['Hilang', 'Ditemukan', 'Sudah Diambil'];
  
  const KLAS = { 'Ditemukan': 'ok', 'Hilang': 'bad', 'Sudah Diambil': 'done' };
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
  const fmt = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ===== Data awal (simulasi) =====
  const DATA_AWAL = [
    { id: 1, nama: 'Kartu e-money Mandiri', desk: 'Kartu e-money warna kuning, ada stiker bintang di bagian belakang.', kategori: 'Dokumen', lokasi: 'Perpustakaan', tanggal: '2026-12-04', status: 'Ditemukan', foto: 'assets/e_money.png' },
    { id: 2, nama: 'Flashdisk SanDisk 32GB', desk: 'Flashdisk hitam-merah dengan gantungan kunci kecil berbentuk kucing.', kategori: 'Elektronik', lokasi: 'Laboratorium Komputer', tanggal: '2026-12-03', status: 'Ditemukan', foto: 'assets/flashdisk.png' },
    { id: 3, nama: 'Tas ransel hitam', desk: 'Ransel hitam merek Eiger, berisi buku catatan dan kotak pensil.', kategori: 'Tas', lokasi: 'Ruang Kelas', tanggal: '2026-12-01', status: 'Ditemukan', foto: 'assets/tas.png' },
    { id: 4, nama: 'Payung lipat biru', desk: 'Payung lipat otomatis warna biru tua dengan gagang hitam.', kategori: 'Lainnya', lokasi: 'Kantin', tanggal: '2026-11-30', status: 'Sudah Diambil', foto: 'assets/payung.png' },
    { id: 5, nama: 'Jaket hoodie abu-abu', desk: 'Jaket hoodie abu-abu ukuran L, ada tulisan kecil di dada kiri.', kategori: 'Pakaian', lokasi: 'Mushola', tanggal: '2026-11-28', status: 'Hilang', foto: 'assets/jaket_hoodie.png' },
    { id: 6, nama: 'KTM (Kartu Tanda Mahasiswa)', desk: 'KTM Universitas Cakrawala atas nama Rizky A., program studi Informatika.', kategori: 'Dokumen', lokasi: 'Gedung Rektorat', tanggal: '2026-12-05', status: 'Ditemukan', foto: 'assets/ktm.png' },
    { id: 7, nama: 'Kunci motor Honda', desk: 'Kunci motor Honda dengan gantungan logo klub fotografi kampus.', kategori: 'Kendaraan', lokasi: 'Parkiran', tanggal: '2026-11-26', status: 'Hilang', foto: 'assets/kunci_motor.png' },
    { id: 8, nama: 'Botol minum tumbler hijau', desk: 'Tumbler stainless hijau tosca 500 ml, ada penyok kecil di bagian bawah.', kategori: 'Lainnya', lokasi: 'Perpustakaan', tanggal: '2026-11-24', status: 'Sudah Diambil', foto: 'assets/botol_minum.png' }
  ];

  // ===== Penyimpanan di browser (localStorage) =====
  const KUNCI = 'lost-found-cakrawala-v1';
  function muatData() {
    try {
      const raw = localStorage.getItem(KUNCI);
      if (raw) {
        const d = JSON.parse(raw);
        if (Array.isArray(d)) return d;
      }
    } catch (err) { /* abaikan, pakai data awal */ }
    return DATA_AWAL.map((x) => Object.assign({}, x));
  }
  // Mengembalikan false jika penyimpanan penuh atau diblokir
  function simpanData() {
    try { localStorage.setItem(KUNCI, JSON.stringify(items)); return true; }
    catch (err) { return false; }
  }
  let items = muatData();
  let nextId = items.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  let detailId = null;

  // ===== Dropdown =====
  function fill(sel, arr, placeholder) {
    $(sel).innerHTML = (placeholder ? '<option value="">' + placeholder + '</option>' : '') +
      arr.map((v) => '<option value="' + v + '">' + v + '</option>').join('');
  }
  fill('kat', KATEGORI, 'Pilih kategori');
  fill('lok', LOKASI, 'Pilih lokasi');
  fill('sta', STATUS);
  $('sta').value = 'Ditemukan';
  fill('f-kat', KATEGORI, 'Semua kategori');
  fill('f-lok', LOKASI, 'Semua lokasi');
  fill('f-sta', STATUS, 'Semua status');
  $('tgl').max = iso(new Date());

  // ===== Ringkasan di Beranda =====
  function renderStats() {
    $('stats').innerHTML = STATUS.map((s) => {
      const n = items.filter((i) => i.status === s).length;
      return '<div class="stat glass"><b>' + n + '</b><small>' + s + '</small><div style="margin-top:8px"><span class="badge ' + KLAS[s] + '">' + s + '</span></div></div>';
    }).join('');
  }

  // ===== Foto atau gambar pengganti =====
  const foto = (it, big) => '<div class="ph' + (big ? ' lg' : '') + (it.foto ? '' : ' nofoto') + '">' +
    (it.foto ? '<img src="' + esc(it.foto) + '" alt="Foto ' + esc(it.nama) + '">' : '') + '</div>';
  // Jika file foto tidak ditemukan, tampilkan kotak pengganti polos
  document.addEventListener('error', (e) => {
    const im = e.target;
    if (im && im.tagName === 'IMG' && im.parentNode && im.parentNode.classList.contains('ph')) { im.parentNode.classList.add('nofoto'); im.remove(); }
  }, true);

  // ===== Daftar + filter gabungan =====
  function renderList() {
    const q = $('f-q').value.trim().toLowerCase();
    const k = $('f-kat').value, l = $('f-lok').value, t = $('f-tgl').value, s = $('f-sta').value;
    const hasil = items.filter((i) =>
      (!q || i.nama.toLowerCase().includes(q)) && (!k || i.kategori === k) &&
      (!l || i.lokasi === l) && (!t || i.tanggal === t) && (!s || i.status === s)
    ).sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id);

    $('count').textContent = items.length ? 'Menampilkan ' + hasil.length + ' dari ' + items.length + ' barang' : '';
    if (!items.length) { $('list').innerHTML = '<div class="empty glass">Belum ada data barang</div>'; return; }
    if (!hasil.length) { $('list').innerHTML = '<div class="empty glass">Barang yang dicari tidak ditemukan</div>'; return; }
    $('list').innerHTML = '<div class="grid">' + hasil.map((i) =>
      '<article class="card glass">' + foto(i) + '<div class="cbody">' +
      '<div><span class="badge ' + KLAS[i.status] + '">' + i.status + '</span></div>' +
      '<h3>' + esc(i.nama) + '</h3>' +
      '<div class="meta">Kategori: ' + i.kategori + '<br>Lokasi: ' + i.lokasi + '<br>Tanggal: ' + fmt(i.tanggal) + '</div>' +
      '<button class="btn primary sm" type="button" data-id="' + i.id + '">Lihat Detail</button>' +
      '<label class="stlabel" for="st-' + i.id + '">Ubah status</label>' +
      '<select class="in stsel" id="st-' + i.id + '" data-status="' + i.id + '">' + STATUS.map((s) => '<option value="' + s + '"' + (s === i.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div></article>'
    ).join('') + '</div>';
  }
  ['f-q', 'f-kat', 'f-lok', 'f-tgl', 'f-sta'].forEach((id) => {
    $(id).addEventListener('input', renderList);
    if (id !== 'f-q') $(id).addEventListener('change', renderList); // kolom cari cukup 'input', agar klik tombol tidak hilang saat blur
  });
  function resetFilter() { ['f-q', 'f-kat', 'f-lok', 'f-tgl', 'f-sta'].forEach((id) => { $(id).value = ''; }); renderList(); }
  $('reset').addEventListener('click', resetFilter);
  $('list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (b) { detailId = Number(b.dataset.id); go('detail'); }
  });
  // Ubah status barang langsung dari kartu
  $('list').addEventListener('change', (e) => {
    const sel = e.target.closest('select[data-status]');
    if (!sel) return;
    const id = Number(sel.dataset.status);
    const it = items.find((x) => x.id === id);
    if (!it) return;
    it.status = sel.value;
    const ok = simpanData();
    renderList();
    const baru = $('st-' + id);
    if (baru) baru.focus();
    toast(ok ? 'Status “' + it.nama + '” diubah menjadi ' + it.status + '.' : 'Status diubah, tetapi gagal disimpan di browser.');
  });

  // ===== Detail =====
  function renderDetail() {
    const i = items.find((x) => x.id === detailId);
    if (!i) { go('daftar'); return false; }
    $('detail').innerHTML = '<div class="detail glass">' + foto(i, true) + '<div>' +
      '<span class="badge ' + KLAS[i.status] + '">' + i.status + '</span>' +
      '<h2 style="margin-top:12px">' + esc(i.nama) + '</h2>' +
      '<p class="muted">' + (i.desk ? esc(i.desk) : 'Tidak ada deskripsi.') + '</p>' +
      '<dl><dt>Kategori</dt><dd>' + i.kategori + '</dd><dt>Lokasi</dt><dd>' + i.lokasi + '</dd><dt>Tanggal</dt><dd>' + fmt(i.tanggal) + '</dd><dt>Status</dt><dd>' + i.status + '</dd></dl>' +
      '<div class="actions"><a class="btn primary" href="#daftar">Kembali ke Daftar</a></div></div></div>';
    return true;
  }

  // ===== Form: validasi & simpan =====
  const rules = [['nama', 'e-nama', 'Nama barang wajib diisi.'], ['kat', 'e-kat', 'Kategori wajib dipilih.'], ['lok', 'e-lok', 'Lokasi penemuan wajib dipilih.'], ['tgl', 'e-tgl', 'Tanggal temuan wajib diisi.']];
  function setErr(id, eid, msg) { $(eid).textContent = msg; $(id).classList.toggle('err', !!msg); }
  rules.forEach(([id, eid]) => {
    const clear = () => setErr(id, eid, '');
    $(id).addEventListener('input', clear); $(id).addEventListener('change', clear);
  });

  let fotoData = '';
  $('foto').addEventListener('change', (e) => {
    const f = e.target.files[0];
    fotoData = ''; $('prev').hidden = true; $('e-foto').textContent = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) { $('e-foto').textContent = 'File harus berupa gambar.'; e.target.value = ''; return; }
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Kecilkan ke lebar maksimum 800 px lalu simpan sebagai JPEG
        const sk = Math.min(1, 800 / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        fotoData = c.toDataURL('image/jpeg', 0.8);
        $('prev-img').src = fotoData; $('prev').hidden = false;
      };
      img.onerror = () => { $('e-foto').textContent = 'Gambar tidak dapat dibaca.'; };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  });

  let toastTimer;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    rules.forEach(([id, eid, msg]) => {
      const kosong = !$(id).value.trim();
      setErr(id, eid, kosong ? msg : '');
      if (kosong) valid = false;
    });
    if (!valid) { const first = document.querySelector('.in.err'); if (first) first.focus(); return; }
    const baru = {
      id: nextId++, nama: $('nama').value.trim(), desk: $('desk').value.trim(), kategori: $('kat').value,
      lokasi: $('lok').value, tanggal: $('tgl').value, status: $('sta').value, foto: fotoData
    };
    items.push(baru);
    const tersimpan = simpanData();
    toast(tersimpan ? 'Barang “' + baru.nama + '” berhasil disimpan.' : 'Barang ditambahkan, tetapi gagal disimpan di browser (penyimpanan penuh).');
    $('form').reset(); $('sta').value = 'Ditemukan'; fotoData = ''; $('prev').hidden = true;
    resetFilter(); // agar barang baru langsung terlihat
    setTimeout(() => go('daftar'), 700);
  });

  // ===== Kembalikan data contoh =====
  $('reset-data').addEventListener('click', () => {
    if (!window.confirm('Semua barang yang Anda catat akan dihapus dan data contoh dikembalikan. Lanjutkan?')) return;
    items = DATA_AWAL.map((x) => Object.assign({}, x));
    nextId = items.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    simpanData(); renderStats(); toast('Data contoh dikembalikan.');
  });

  // ===== Router sederhana berbasis hash =====
  const PAGES = ['beranda', 'catat', 'daftar', 'detail'];
  function go(p) { if (location.hash === '#' + p) show(p); else location.hash = p; }
  function show(p) {
    if (!PAGES.includes(p)) p = 'beranda';
    if (p === 'detail' && !renderDetail()) return;
    if (p === 'beranda') renderStats();
    if (p === 'daftar') renderList();
    PAGES.forEach((n) => $('p-' + n).classList.toggle('active', n === p));
    document.querySelectorAll('[data-nav]').forEach((a) => {
      const on = a.dataset.nav === p || (p === 'detail' && a.dataset.nav === 'daftar');
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1) || 'beranda');
})();
