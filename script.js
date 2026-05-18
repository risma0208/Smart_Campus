document.addEventListener('DOMContentLoaded', () => {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister()));
    }

    // SUNTIKKAN DATA JADWAL DAN 2 MISI LENGKAP SECARA OTOMATIS
    initOtomatisData();

    renderJadwal();
    renderMisi();
    fetchQuote();
    updateDashboard();
    cekNotifLoncengKuliah();

    // SPLASH SCREEN KE LOGIN PAGE
    setTimeout(() => {
        const splash = document.getElementById('splash');
        const loginPage = document.getElementById('login-page');
        const mainApp = document.getElementById('main-app');
        
        if(splash) {
            splash.style.opacity = '0';
            setTimeout(() => {
                splash.style.display = 'none';
                
                // Jika sudah pernah login di sesi ini, langsung masuk app. Jika tidak, tampilkan login-page
                if (sessionStorage.getItem('app_is_logged_in') === 'true') {
                    mainApp.style.display = 'block';
                } else {
                    loginPage.style.display = 'flex';
                }
            }, 500);
        }
    }, 2500);

    // Dropdown close trigger
    document.addEventListener('click', (e) => {
        const wrapper = document.getElementById('bell-wrapper');
        const popup = document.getElementById('bell-popup');
        if (wrapper && !wrapper.contains(e.target)) {
            popup.classList.add('hidden');
        }
    });
});

// SUBMIT LOGIN HANDLER
function handleLoginApp(e) {
    e.preventDefault();
    const nama = document.getElementById('login-name').value;
    const nim = document.getElementById('login-nim').value;

    if (nama.trim() !== "" && nim.trim() !== "") {
        sessionStorage.setItem('app_is_logged_in', 'true');
        document.getElementById('login-page').style.display = 'none';
        document.getElementById('main-app').style.display = 'block';
        showToast("Login Berhasil! Selamat datang ✨");
    }
}

// INJEKSI DATABASE JADWAL & 2 MISI SECARA LENGKAP
function initOtomatisData() {
    const defaultJadwal = [
        { matkul: "Analisa & Perancangan Sistem Informasi", hari: "Senin", jam: "08.00-10.00", ruang: "Ruang Kelas" },
        { matkul: "KPAM IV", hari: "Senin", jam: "10.10-11.50", ruang: "Ruang Kelas" },
        { matkul: "Sistem Informasi Akuntansi", hari: "Selasa", jam: "07.30-10.00", ruang: "Ruang Lab Komputer" },
        { matkul: "Instalasi Komputer & Jaringan", hari: "Selasa", jam: "10.10-11.50", ruang: "Ruang Kelas" },
        { matkul: "Pemograman Web Mobile", hari: "Selasa", jam: "13.30-16.00", ruang: "Ruang Lab Komputer" },
        { matkul: "Manajemen Keuangan", hari: "Kamis", jam: "07.30-10.00", ruang: "Ruang Kelas" },
        { matkul: "Perilaku Organisasi", hari: "Kamis", jam: "10.10-11.50", ruang: "Ruang Kelas" },
        { matkul: "Pendidikan Agama Islam II", hari: "Kamis", jam: "13.30-15.15", ruang: "Ruang Kelas" },
        { matkul: "Pemograman WEB II", hari: "Jumat", jam: "07.30-10.00", ruang: "Ruang Lab Komputer" }
    ];

    const defaultMisi = [
        { teks: "Membuat program untuk UAS berbentuk projek tentang Smart Campus Mobile, dan dikumpulkan saat UAS.", status: "aktif" },
        { teks: "Membuat program tentang persediaan barang", status: "aktif" }
    ];

    // Memastikan jadwal terisi otomatis jika kosong
    if (!localStorage.getItem('db_jadwal')) {
        localStorage.setItem('db_jadwal', JSON.stringify(defaultJadwal));
    }
    
    // Memaksa reset/update jika jumlah misi bawaan tidak lengkap (agar 2 misi langsung masuk)
    const existingMisi = JSON.parse(localStorage.getItem('db_misi')) || [];
    if (existingMisi.length < 2) {
        localStorage.setItem('db_misi', JSON.stringify(defaultMisi));
    }
}

function changePage(element) {
    const targetId = element.getAttribute('data-target');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<i class="fas fa-bell" style="color:var(--secondary)"></i> <span>${msg}</span>`;
    container.appendChild(t);
    setTimeout(() => {
        t.style.opacity = '0';
        setTimeout(() => t.remove(), 400);
    }, 3000);
}

function updateDashboard() {
    const j = JSON.parse(localStorage.getItem('db_jadwal')) || [];
    const m = JSON.parse(localStorage.getItem('db_misi')) || [];
    if(document.getElementById('count-jadwal')) document.getElementById('count-jadwal').innerText = j.length;
    if(document.getElementById('count-misi')) document.getElementById('count-misi').innerText = m.length;
}

async function fetchQuote() {
    const loader = document.getElementById('quote-loading');
    if(loader) { loader.style.width = '100%'; loader.style.transition = '3s'; }
    try {
        const res = await fetch('https://api.quotable.io/random');
        const data = await res.json();
        document.getElementById('quote-text').innerText = `"${data.content}"`;
        document.getElementById('quote-author').innerText = `- ${data.author}`;
    } catch {
        document.getElementById('quote-text').innerText = '"Lakukan yang terbaik hari ini, Risma!"';
    }
}

function getMatkulIcon(name) {
    const n = name.toLowerCase();
    if(n.includes('keuangan') || n.includes('akuntansi') || n.includes('ekonomi') || n.includes('perbankan')) return 'fa-coins';
    if(n.includes('web') || n.includes('pemrograman') || n.includes('pemograman') || n.includes('coding') || n.includes('mobile')) return 'fa-laptop-code';
    if(n.includes('etika') || n.includes('office') || n.includes('manajemen') || n.includes('organisasi') || n.includes('apsi') || n.includes('sistem') || n.includes('perilaku')) return 'fa-briefcase';
    return 'fa-book';
}

function simpanJadwal() {
    const matkul = document.getElementById('j-matkul').value;
    const hari = document.getElementById('j-hari').value;
    const jam = document.getElementById('j-jam').value;
    const ruang = document.getElementById('j-ruang').value;
    if(!matkul) return showToast("Matkul harus diisi ya, Risma!");

    let db = JSON.parse(localStorage.getItem('db_jadwal')) || [];
    db.push({matkul, hari, jam, ruang});
    localStorage.setItem('db_jadwal', JSON.stringify(db));
    
    document.getElementById('j-matkul').value = "";
    document.getElementById('j-jam').value = "";
    document.getElementById('j-ruang').value = "";
    
    showToast("Jadwal Berhasil disimpan! ✨");
    renderJadwal();
    updateDashboard();
    cekNotifLoncengKuliah();
}

// RENDER JADWAL DENGAN TANDA MERAH UNTUK HARI LIBUR
function renderJadwal() {
    const list = document.getElementById('list-jadwal');
    const db = JSON.parse(localStorage.getItem('db_jadwal')) || [];
    list.innerHTML = "";

    const hariUrutan = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    
    hariUrutan.forEach(hari => {
        const matkulHariIni = db.filter(item => item.hari === hari);
        
        if(matkulHariIni.length > 0) {
            list.innerHTML += `<h4 class="day-title">${hari}</h4>`;
            
            matkulHariIni.forEach((item) => {
                const iconClass = getMatkulIcon(item.matkul);
                const originalIndex = db.findIndex(d => d === item);
                
                list.innerHTML += `
                    <div class="glass-card card-item" style="margin-bottom:12px; padding:15px; border-left:8px solid var(--primary); display:flex; align-items:center; gap:12px;">
                        <div class="icon-box">
                            <i class="fas ${iconClass}"></i>
                        </div>
                        <div style="flex:1;">
                            <h5 style="margin:0; color:var(--primary); font-size:14px;">${item.matkul}</h5>
                            <p style="font-size:11px; margin:2px 0; opacity:0.7;">${item.jam} | ${item.ruang}</p>
                        </div>
                        <i class="fas fa-trash-alt trash-icon" onclick="hapusJadwal(${originalIndex})"></i>
                    </div>`;
            });
        } else {
            // HARI LIBUR (RABU, SABTU, MINGGU) -> WARNAI MERAH KOORDINASI DESAIN
            list.innerHTML += `<h4 class="day-title" style="color:var(--holiday-color); border-bottom: 2px solid var(--holiday-color);">${hari}</h4>`;
            list.innerHTML += `
                <div class="glass-card card-item" style="margin-bottom:12px; padding:15px; border-left:8px solid var(--holiday-color); background: rgba(255, 118, 117, 0.05); display:flex; align-items:center; gap:12px;">
                    <div class="icon-box" style="color: var(--holiday-color);">
                        <i class="fas fa-mug-hot"></i>
                    </div>
                    <div style="flex:1;">
                        <h5 style="margin:0; color:var(--holiday-color); font-size:14px; font-weight:600;">Libur Kuliah</h5>
                        <p style="font-size:11.5px; margin:2px 0; opacity:0.8; color: var(--text);">Tidak ada jadwal kuliah hari ini.</p>
                    </div>
                </div>`;
        }
    });
}

function hapusJadwal(i) {
    let db = JSON.parse(localStorage.getItem('db_jadwal'));
    db.splice(i, 1);
    localStorage.setItem('db_jadwal', JSON.stringify(db));
    renderJadwal();
    updateDashboard();
    cekNotifLoncengKuliah();
}

function cekNotifLoncengKuliah() {
    const db = JSON.parse(localStorage.getItem('db_jadwal')) || [];
    const listContainer = document.getElementById('bell-notif-list');
    const badge = document.getElementById('bell-badge-count');
    
    const hariDaftar = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const hariIni = hariDaftar[new Date().getDay()]; 

    const matkulHariIni = db.filter(item => item.hari === hariIni);
    const sudahDibaca = sessionStorage.getItem('notif_lonceng_dibaca');

    if (matkulHariIni.length > 0) {
        listContainer.innerHTML = "";
        matkulHariIni.forEach(item => {
            listContainer.innerHTML += `<p><strong>${item.matkul}</strong><br><small><i class="fas fa-clock"></i> ${item.jam} | ${item.ruang}</small></p>`;
        });
        
        if (!sudahDibaca) {
            badge.innerText = "1";
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    } else {
        listContainer.innerHTML = "<p style='font-size:11.5px; opacity:0.7;'>Hari ini libur kuliah, silakan istirahat atau cek misi.</p>";
        badge.classList.add('hidden');
    }
}

function toggleBellDropdown() {
    const popup = document.getElementById('bell-popup');
    const badge = document.getElementById('bell-badge-count');
    
    popup.classList.toggle('hidden');
    
    if (!popup.classList.contains('hidden')) {
        badge.classList.add('hidden');
        sessionStorage.setItem('notif_lonceng_dibaca', 'true');
    }
}

// MISI
function simpanMisi() {
    const input = document.getElementById('misi-input');
    if(!input.value) return;
    let db = JSON.parse(localStorage.getItem('db_misi')) || [];
    db.push({ teks: input.value, status: 'aktif' });
    localStorage.setItem('db_misi', JSON.stringify(db));
    input.value = "";
    showToast("Misi baru dicatat! 🚀");
    renderMisi();
    updateDashboard();
}

function renderMisi() {
    const list = document.getElementById('list-misi');
    const db = JSON.parse(localStorage.getItem('db_misi')) || [];
    list.innerHTML = "";
    db.forEach((item, index) => {
        const isSelesai = item.status === 'selesai' ? 'selesai' : '';
        list.innerHTML += `
            <div class="misi-card ${isSelesai}">
                <span><i class="fas fa-thumbtack" style="margin-right:10px; color:var(--secondary); font-size:12px;"></i>${item.teks}</span>
                <div style="display:flex; gap:15px; align-items:center;">
                    <i class="fas fa-check-circle" style="color:#55efc4; cursor:pointer;" onclick="selesaiMisi(${index})"></i>
                    <i class="fas fa-times-circle" style="color:#ff7675; cursor:pointer;" onclick="hapusMisi(${index})"></i>
                </div>
            </div>`;
    });
}

function selesaiMisi(i) {
    let db = JSON.parse(localStorage.getItem('db_misi'));
    db[i].status = 'selesai';
    localStorage.setItem('db_misi', JSON.stringify(db));
    showToast("Misi Selesai! 🎊");
    renderMisi();
}

function hapusMisi(i) {
    let db = JSON.parse(localStorage.getItem('db_misi'));
    db.splice(i, 1);
    localStorage.setItem('db_misi', JSON.stringify(db));
    renderMisi();
    updateDashboard();
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    showToast("Mode tampilan diubah!");
}

function resetData() {
    if(confirm("Hapus semua data, Risma?")) {
        localStorage.clear();
        sessionStorage.clear();
        location.reload();
    }
}