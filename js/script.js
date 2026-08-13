/* ----------------------------------------------------
   Desa Ngawen Web Portal - JavaScript Interactivity
   Multi-Device, Accessibility & Interactive Features
---------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================
  // 1. Theme Switcher & Accessibility Controls
  // =========================================================
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  const fontSizeDecBtn = document.getElementById('fontSizeDecBtn');
  const fontSizeResetBtn = document.getElementById('fontSizeResetBtn');
  const fontSizeIncBtn = document.getElementById('fontSizeIncBtn');

  function updateThemeUI(isDark) {
    themeToggleBtns.forEach(btn => {
      const span = btn.querySelector('span');
      if (isDark) {
        if (span) span.innerText = 'Mode Terang';
        btn.querySelector('i').className = 'fa-solid fa-sun';
      } else {
        if (span) span.innerText = 'Mode Gelap';
        btn.querySelector('i').className = 'fa-solid fa-moon';
      }
    });

    if (typeof updateChartTheme === 'function') {
      updateChartTheme(isDark);
    }
  }

  // Load saved theme from localStorage
  const savedTheme = localStorage.getItem('desa_theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    updateThemeUI(true);
  }

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      if (currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('desa_theme', 'light');
        updateThemeUI(false);
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('desa_theme', 'dark');
        updateThemeUI(true);
      }
    });
  });

  // Font Size Adjuster
  if (fontSizeDecBtn && fontSizeResetBtn && fontSizeIncBtn) {
    fontSizeDecBtn.addEventListener('click', () => {
      document.body.classList.remove('font-lg');
      document.body.classList.add('font-sm');
    });
    fontSizeResetBtn.addEventListener('click', () => {
      document.body.classList.remove('font-sm', 'font-lg');
    });
    fontSizeIncBtn.addEventListener('click', () => {
      document.body.classList.remove('font-sm');
      document.body.classList.add('font-lg');
    });
  }

  // =========================================================
  // 2. Mobile Drawer Navigation
  // =========================================================
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const mobileOverlay = document.getElementById('mobileOverlay');

  function openMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.add('active');
    if (mobileOverlay) mobileOverlay.classList.add('active');
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.remove('active');
    if (mobileOverlay) mobileOverlay.classList.remove('active');
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer && mobileDrawer.classList.contains('active');
      if (isOpen) {
        closeMobileDrawer();
      } else {
        openMobileDrawer();
      }
    });
  }

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileDrawer);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobileDrawer);

  window.addEventListener('resize', () => {
    if (window.innerWidth > 992 && mobileDrawer && mobileDrawer.classList.contains('active')) {
      closeMobileDrawer();
    }
  });

  // =========================================================
  // 3. Tab Navigation & Smooth Scroll
  // =========================================================
  const navTabBtns = document.querySelectorAll('.nav-tab-btn');
  const sections = document.querySelectorAll('.page-section');
  let isClickScrolling = false;
  let scrollTimeout;

  function setActiveTab(targetId) {
    navTabBtns.forEach(btn => {
      if (btn.getAttribute('data-target') === targetId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  navTabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      const targetElement = document.getElementById(targetId);

      setActiveTab(targetId);
      isClickScrolling = true;

      if (mobileDrawer && mobileDrawer.classList.contains('active')) {
        closeMobileDrawer();
      }

      if (targetElement) {
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          isClickScrolling = false;
        }, 800);
      }
    });
  });

  // Smooth Active Tab Tracker on Scroll
  window.addEventListener('scroll', () => {
    if (isClickScrolling) return;

    let currentSectionId = '';
    const scrollPos = window.scrollY + 180;

    if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 80)) {
      currentSectionId = 'sec-wilayah';
    } else {
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          currentSectionId = section.getAttribute('id');
        }
      });
    }

    if (currentSectionId) {
      setActiveTab(currentSectionId);
    }
  });

  // =========================================================
  // 4. Stat Counter Increment Animation
  // =========================================================
  const statNumbers = document.querySelectorAll('.hero-stat-number, .counter-num');

  function animateCounters() {
    statNumbers.forEach(counter => {
      if (counter.classList.contains('counted')) return;

      const rawText = counter.innerText.trim();
      let targetVal;
      let isFloat = false;

      if (rawText.includes('.') && rawText.split('.')[1]?.length === 2) {
        // Floating point number (e.g., 48.36)
        targetVal = parseFloat(rawText);
        isFloat = true;
      } else {
        // Integer with Indonesian thousands separator (e.g., 4.062)
        targetVal = parseFloat(rawText.replace(/\./g, '').replace(',', '.'));
      }
      if (isNaN(targetVal)) return;

      counter.classList.add('counted');
      const duration = 1500; // ms
      const startTime = performance.now();

      function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease Out Cubic
        const currentVal = targetVal * easeProgress;

        if (isFloat) {
          counter.innerText = currentVal.toFixed(2);
        } else {
          counter.innerText = Math.floor(currentVal).toLocaleString('id-ID');
        }

        if (progress < 1) {
          requestAnimationFrame(updateNumber);
        } else {
          counter.innerText = rawText; // set exact original string
        }
      }

      requestAnimationFrame(updateNumber);
    });
  }

  // Observer to trigger counter animation on scroll
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounters();
      }
    });
  }, { threshold: 0.3 });

  const counterContainers = document.querySelectorAll('.hero-block, .land-use-hero-card');
  counterContainers.forEach(container => counterObserver.observe(container));

  // =========================================================
  // 5. Leaflet Map with Multiple Markers & Category Filter
  // =========================================================
  const mapElement = document.getElementById('map');
  let map;
  let markersList = [];

  if (mapElement && typeof L !== 'undefined') {
    const centerLat = -7.5898;
    const centerLng = 110.2735;

    map = L.map('map', {
      scrollWheelZoom: false,
      zoomControl: true
    }).setView([centerLat, centerLng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors | Desa Ngawen'
    }).addTo(map);

    // Map Markers Data Array
    const locationsData = [
      {
        id: 'candi',
        category: 'wisata',
        name: 'Situs Candi Ngawen',
        desc: 'Kompleks 5 Candi Buddha abad ke-8 peninggalan Mataram Kuno.',
        lat: -7.5898,
        lng: 110.2735,
        iconClass: 'fa-landmark',
        bgColor: 'linear-gradient(135deg, #0f3822, #1b5e3a)'
      },
      {
        id: 'balai',
        category: 'publik',
        name: 'Balai Desa Ngawen',
        desc: 'Pusat Pemerintahan & Pelayanan Publik Masyarakat Desa.',
        lat: -7.5875,
        lng: 110.2710,
        iconClass: 'fa-building-columns',
        bgColor: 'linear-gradient(135deg, #b45309, #d97706)'
      },
      {
        id: 'sendang',
        category: 'wisata',
        name: 'Sendang Manis & River Tubing',
        desc: 'Wahana wisata air dan mata air alami Sendang Manis.',
        lat: -7.5925,
        lng: 110.2765,
        iconClass: 'fa-water',
        bgColor: 'linear-gradient(135deg, #0284c7, #0369a1)'
      },
      {
        id: 'agrowisata',
        category: 'tani',
        name: 'Sentra Agrowisata Tani',
        desc: 'Kawasan edukasi pertanian persawahan & tradisi Sego Wiwit.',
        lat: -7.5845,
        lng: 110.2695,
        iconClass: 'fa-wheat-awn',
        bgColor: 'linear-gradient(135deg, #165b36, #22c55e)'
      },
      {
        id: 'bumdes',
        category: 'publik',
        name: 'BUMDes & Sentra Kerajinan',
        desc: 'Pusat promosi kerajinan doran & kuliner jemunak Desa Ngawen.',
        lat: -7.5940,
        lng: 110.2725,
        iconClass: 'fa-store',
        bgColor: 'linear-gradient(135deg, #475569, #334155)'
      }
    ];

    // Create & Add Markers
    locationsData.forEach(loc => {
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div style="background: ${loc.bgColor}; color:#ffffff; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:2px solid #ffffff; box-shadow:0 4px 12px rgba(0,0,0,0.3); font-size:14px;"><i class="fa-solid ${loc.iconClass}"></i></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; text-align:center; padding: 4px;">
            <strong style="color: #0f3822; font-size: 13px; display:block; margin-bottom:2px;">${loc.name}</strong>
            <span style="font-size: 11px; color: #475569;">${loc.desc}</span>
          </div>
        `);

      marker.category = loc.category;
      markersList.push(marker);
    });

    // Boundary Polygon
    const boundaryCoords = [
      [-7.5810, 110.2680],
      [-7.5800, 110.2790],
      [-7.5870, 110.2820],
      [-7.5970, 110.2780],
      [-7.5960, 110.2670],
      [-7.5880, 110.2650]
    ];

    L.polygon(boundaryCoords, {
      color: '#165b36',
      fillColor: '#22c55e',
      fillOpacity: 0.15,
      weight: 2,
      dashArray: '5, 5'
    }).addTo(map).bindTooltip("Wilayah Desa Ngawen", { permanent: false });

    // Map Category Filter Handler
    const mapFilterBtns = document.querySelectorAll('.map-filter-btn');
    mapFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        mapFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        markersList.forEach(marker => {
          if (filter === 'all' || marker.category === filter) {
            map.addLayer(marker);
          } else {
            map.removeLayer(marker);
          }
        });
      });
    });

    window.addEventListener('resize', () => {
      if (map) {
        setTimeout(() => { map.invalidateSize(); }, 300);
      }
    });
  }

  // =========================================================
  // 6. Chart.js Donut Charts with Clean Formatted Labels
  // =========================================================
  let potensiChartInstance = null;
  let landUseChartInstance = null;

  function updateChartTheme(isDark) {
    const textColor = isDark ? '#cbd5e1' : '#475569';
    const borderColor = isDark ? '#0b1a10' : '#ffffff';

    if (potensiChartInstance) {
      potensiChartInstance.options.plugins.legend.labels.color = textColor;
      potensiChartInstance.data.datasets[0].borderColor = borderColor;
      potensiChartInstance.update();
    }
    if (landUseChartInstance) {
      landUseChartInstance.options.plugins.legend.labels.color = textColor;
      landUseChartInstance.data.datasets[0].borderColor = borderColor;
      landUseChartInstance.update();
    }
  }

  // Potensi Desa Donut Chart
  const potensiCanvas = document.getElementById('potensiChart');
  if (potensiCanvas && typeof Chart !== 'undefined') {
    const isDarkInitial = document.documentElement.getAttribute('data-theme') === 'dark';
    potensiChartInstance = new Chart(potensiCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Pariwisata & Budaya', 'Pertanian & Agrowisata', 'Kerajinan & Kuliner'],
        datasets: [{
          data: [40, 40, 20],
          backgroundColor: ['#22c55e', '#f59e0b', '#0284c7'],
          borderWidth: 3,
          borderColor: isDarkInitial ? '#0b1a10' : '#ffffff',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isDarkInitial ? '#cbd5e1' : '#475569',
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' },
              boxWidth: 12,
              padding: 12,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            padding: 10,
            backgroundColor: '#0f172a',
            titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '700' },
            bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
            callbacks: {
              label: function (context) {
                return ` ${context.label}: ${context.raw}%`;
              }
            }
          }
        },
        cutout: '68%'
      }
    });
  }

  // Tata Guna Lahan Donut Chart
  const chartCanvas = document.getElementById('landUseChart');
  if (chartCanvas && typeof Chart !== 'undefined') {
    const isDarkInitial = document.documentElement.getAttribute('data-theme') === 'dark';
    landUseChartInstance = new Chart(chartCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Sawah & Pertanian', 'Pemukiman Warga', 'Fasilitas Umum & Jalan', 'Perkebunan & Lainnya'],
        datasets: [{
          data: [68.2, 22.4, 6.1, 3.3],
          backgroundColor: ['#22c55e', '#fbbf24', '#0284c7', '#94a3b8'],
          borderWidth: 3,
          borderColor: isDarkInitial ? '#0b1a10' : '#ffffff',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: isDarkInitial ? '#cbd5e1' : '#475569',
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '600' },
              boxWidth: 12,
              padding: 10,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            padding: 10,
            backgroundColor: '#0f172a',
            titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '700' },
            bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
            callbacks: {
              label: function (context) {
                return ` ${context.label}: ${context.raw}%`;
              }
            }
          }
        },
        cutout: '68%'
      }
    });
  }

  // =========================================================
  // 7. Universal Modal Controller & Content Handler
  // =========================================================
  const universalModal = document.getElementById('universalModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalFooterCloseBtn = document.getElementById('modalFooterCloseBtn');
  const openPengaduanBtn = document.getElementById('openPengaduanBtn');

  const modalDetails = {
    stunting: {
      title: 'Program Penanganan Stunting Terpadu',
      body: `
        <div style="text-align:center; margin-bottom:16px;">
          <i class="fa-solid fa-baby" style="font-size:3rem; color:var(--brand-700);"></i>
        </div>
        <p>Program Penanganan Stunting Desa Ngawen dilaksanakan secara rutin melingkupi pemenuhan gizi balita, pemberian nutrisi tambahan berupa PMT (Pemberian Makanan Tambahan), serta pendampingan kesehatan ibu hamil.</p>
        <br>
        <h4 style="font-size:0.95rem; font-weight:700; color:var(--slate-900);">Jadwal & Target Pelayanan:</h4>
        <ul style="margin-top:8px; padding-left:20px; font-size:0.85rem; color:var(--slate-600);">
          <li>Pelaksanaan: Setiap Minggu Ke-2 & Ke-4 Bulan</li>
          <li>Sasaran: Balita Usia 0–5 Tahun & Ibu Hamil</li>
          <li>Fasilitas: Pemeriksaan Tinggi/Berat Badan, Vitamin A, dan Konseling Gizi Gratis.</li>
        </ul>
      `
    },
    waluyo: {
      title: 'Posyandu Waluyo Jiwo (Layanan Lansia)',
      body: `
        <div style="text-align:center; margin-bottom:16px;">
          <i class="fa-solid fa-heart-pulse" style="font-size:3rem; color:var(--gold-600);"></i>
        </div>
        <p>Posyandu Waluyo Jiwo fokus pada pemeliharaan kebugaran fisik dan kesehatan mental para wargalansia Desa Ngawen agar tetap aktif, sehat, dan mandiri.</p>
        <br>
        <h4 style="font-size:0.95rem; font-weight:700; color:var(--slate-900);">Fasilitas Layanan Terpadu:</h4>
        <ul style="margin-top:8px; padding-left:20px; font-size:0.85rem; color:var(--slate-600);">
          <li>Pemeriksaan Tekanan Darah & Gula Darah Berkala</li>
          <li>Senam Kebugaran Lansia Setiap Minggu Pagi</li>
          <li>Pemberian Suplemen & Obat Ringan Gratis</li>
        </ul>
      `
    },
    banksampah: {
      title: 'Bank Sampah & Kebersihan Lingkungan',
      body: `
        <div style="text-align:center; margin-bottom:16px;">
          <i class="fa-solid fa-recycle" style="font-size:3rem; color:var(--brand-600);"></i>
        </div>
        <p>Gerakan Bank Sampah Desa Ngawen mengedukasi warga dalam memilah sampah rumah tangga menjadi barang bernilai ekonomi dan pupuk kompos organik.</p>
        <br>
        <h4 style="font-size:0.95rem; font-weight:700; color:var(--slate-900);">Skema Pengelolaan:</h4>
        <ul style="margin-top:8px; padding-left:20px; font-size:0.85rem; color:var(--slate-600);">
          <li>Pemilahan Anorganik (Plastik/Kertas) disetor ke Bank Sampah</li>
          <li>Pengolahan Organik menjadi Kompos untuk Pertanian Tani Lokal</li>
          <li>Kerja Bakti Masal Rutin Antar Rukun Tetangga (RT)</li>
        </ul>
      `
    },
    festival: {
      title: 'Festival Budaya Candi Ngawen',
      body: `
        <div style="text-align:center; margin-bottom:16px;">
          <i class="fa-solid fa-masks-theater" style="font-size:3rem; color:var(--gold-500);"></i>
        </div>
        <p>Agenda tahunan parade seni budaya masyarakat memperingati sejarah Candi Ngawen abad ke-8. Menampilkan pertunjukan tarian tradisional, pameran UMKM, dan pasar rakyat.</p>
        <br>
        <h4 style="font-size:0.95rem; font-weight:700; color:var(--slate-900);">Rangkaian Acara Utama:</h4>
        <ul style="margin-top:8px; padding-left:20px; font-size:0.85rem; color:var(--slate-600);">
          <li>KIRAB BUDAYA BERAS & SEGO WIWIT</li>
          <li>Pentas Seni Tari & Karawitan Pemuda Desa</li>
          <li>Bazar Produk Kerajinan & Kuliner Tradisional Ngawen</li>
        </ul>
      `
    }
  };

  function openModal(titleText, bodyHTML) {
    if (universalModal) {
      if (modalTitle) modalTitle.innerText = titleText;
      if (modalBody) modalBody.innerHTML = bodyHTML;
      universalModal.classList.add('active');
      universalModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (universalModal) {
      universalModal.classList.remove('active');
      universalModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  // Click handler for data-modal elements
  document.querySelectorAll('[data-modal]').forEach(item => {
    item.addEventListener('click', () => {
      const modalKey = item.getAttribute('data-modal');
      if (modalDetails[modalKey]) {
        openModal(modalDetails[modalKey].title, modalDetails[modalKey].body);
      }
    });
  });

  // Pengaduan Warga Modal Form
  if (openPengaduanBtn) {
    openPengaduanBtn.addEventListener('click', () => {
      const formHTML = `
        <form id="pengaduanForm">
          <div class="form-group">
            <label for="namaWarga">Nama Lengkap</label>
            <input type="text" id="namaWarga" class="form-input" placeholder="Masukkan nama Anda..." required>
          </div>
          <div class="form-group">
            <label for="dusunWarga">Dusun Tempat Tinggal</label>
            <select id="dusunWarga" class="form-input" required>
              <option value="">-- Pilih Dusun --</option>
              <option value="Kolokendang">Kolokendang</option>
              <option value="Citromenggalan">Citromenggalan</option>
              <option value="Clapar">Clapar</option>
              <option value="Gejayan">Gejayan</option>
              <option value="Jetis">Jetis</option>
              <option value="Judah">Judah</option>
              <option value="Kemiriombo">Kemiriombo</option>
              <option value="Kesaran">Kesaran</option>
              <option value="Nganten">Nganten</option>
              <option value="Ngawen">Ngawen</option>
            </select>
          </div>
          <div class="form-group">
            <label for="kategoriLaporan">Kategori Aspirasi / Pengaduan</label>
            <select id="kategoriLaporan" class="form-input" required>
              <option value="Fasilitas Publik">Fasilitas Publik & Jalan</option>
              <option value="Pelayanan Administrasi">Pelayanan Administrasi Desa</option>
              <option value="Kesehatan & Posyandu">Kesehatan & Posyandu</option>
              <option value="Kebersihan & Lingkungan">Kebersihan & Lingkungan</option>
              <option value="Saran & Masukan">Saran & Masukan Umum</option>
            </select>
          </div>
          <div class="form-group">
            <label for="isiAspirasi">Isi Laporan / Aspirasi</label>
            <textarea id="isiAspirasi" class="form-textarea" rows="4" placeholder="Tuliskan aspirasi atau laporan Anda secara jelas..." required></textarea>
          </div>
          <button type="submit" class="btn-submit-form"><i class="fa-solid fa-paper-plane"></i> Kirim Laporan Warga</button>
        </form>
      `;
      openModal('Layanan Aspirasi & Pengaduan Warga', formHTML);

      // Bind Submit Event
      setTimeout(() => {
        const formElement = document.getElementById('pengaduanForm');
        if (formElement) {
          formElement.addEventListener('submit', (e) => {
            e.preventDefault();
            if (modalBody) {
              modalBody.innerHTML = `
                <div class="form-success-toast">
                  <i class="fa-solid fa-circle-check" style="font-size:2.5rem; color:var(--brand-700); margin-bottom:10px; display:block;"></i>
                  <h4>Aspirasi Anda Berhasil Terkirim!</h4>
                  <p style="font-size:0.85rem; margin-top:6px; color:var(--slate-600);">Terima kasih. Laporan Anda telah diteruskan ke Pemerintah Desa Ngawen untuk ditindaklanjuti.</p>
                </div>
              `;
            }
          });
        }
      }, 50);
    });
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalFooterCloseBtn) modalFooterCloseBtn.addEventListener('click', closeModal);
  if (universalModal) {
    universalModal.addEventListener('click', (e) => {
      if (e.target === universalModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeMobileDrawer();
    }
  });

  // =========================================================
  // 8. Floating Back-to-Top Button with Scroll Progress
  // =========================================================
  const backToTopBtn = document.getElementById('backToTopBtn');
  const progressCircle = document.querySelector('.progress-ring-circle');

  if (backToTopBtn && progressCircle) {
    const radius = progressCircle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;

    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;

    function setProgress(percent) {
      const offset = circumference - (percent / 100 * circumference);
      progressCircle.style.strokeDashoffset = offset;
    }

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;

      if (scrollTop > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }

      setProgress(scrollPercent);
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

});
