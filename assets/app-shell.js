(() => {
  const sessionKey = 'simpul-siaga-demo-session';
  const projectKey = 'simpul-siaga-demo-projects-v1';
  const activeProjectKey = 'simpul-siaga-active-project';
  const pageFile = location.pathname.split(/[\\/]/).pop() || 'index.html';
  const demoLogin = document.getElementById('demo-login-btn');
  const loginScreen = document.getElementById('login-screen');
  const appShell = document.getElementById('app-shell');
  const hasDemoSession = () => sessionStorage.getItem(sessionKey) === 'active';

  if (demoLogin) {
    demoLogin.addEventListener('click', () => {
      sessionStorage.setItem(sessionKey, 'active');
      location.href = 'dashboard.html';
    });
    if (hasDemoSession()) {
      loginScreen.hidden = true;
      appShell.hidden = false;
    } else {
      loginScreen.hidden = false;
      appShell.hidden = true;
    }
  } else if (!hasDemoSession()) {
    location.replace('index.html');
    return;
  }

  document.querySelectorAll('.demo-logout').forEach(button => {
    button.addEventListener('click', () => {
      sessionStorage.removeItem(sessionKey);
      location.href = 'index.html';
    });
  });

  const nav = document.querySelector('.app-nav');
  if (nav) {
    nav.querySelectorAll('[data-nav]').forEach(link => {
      if (link.dataset.nav === pageFile) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function getProjects() {
    const stored = localStorage.getItem(projectKey);
    if (stored === null) {
      const initial = [
        { id: 'demo-sukamaju', name: 'Desa Sukamaju', location: 'Wilayah contoh · Jawa Barat', status: 'Aktif' },
        { id: 'demo-cempaka', name: 'Desa Cempaka', location: 'Wilayah contoh · Jawa Tengah', status: 'Persiapan' },
        { id: 'demo-harapan', name: 'Kelurahan Harapan', location: 'Wilayah contoh · DI Yogyakarta', status: 'Arsip' }
      ];
      localStorage.setItem(projectKey, JSON.stringify(initial));
      localStorage.setItem(activeProjectKey, initial[0].id);
      return initial;
    }
    const projects = JSON.parse(stored);
    if (!Array.isArray(projects)) throw new Error('Daftar proyek lokal tidak memiliki format yang benar.');
    return projects;
  }

  function saveProjects(projects) {
    localStorage.setItem(projectKey, JSON.stringify(projects));
  }

  function showMessage(message, type = 'ok') {
    const target = document.querySelector('[data-message]');
    if (!target) return;
    target.hidden = false;
    target.className = type === 'error' ? 'notice warning' : 'notice';
    target.textContent = message;
  }

  function renderProjects() {
    const container = document.getElementById('project-list');
    if (!container) return;
    try {
      const projects = getProjects();
      const activeId = localStorage.getItem(activeProjectKey);
      container.innerHTML = '';
      if (!projects.length) {
        container.innerHTML = '<div class="empty-state span-12">Belum ada proyek demo. Buat proyek untuk mengisi daftar ini.</div>';
        return;
      }
      projects.forEach(project => {
        const card = document.createElement('article');
        card.className = 'project-card span-4';
        const title = document.createElement('h3');
        title.textContent = project.name;
        const locationText = document.createElement('p');
        locationText.textContent = project.location;
        const detail = document.createElement('p');
        detail.textContent = 'Dataset belum dimuat';
        const foot = document.createElement('div');
        foot.className = 'project-foot';
        const badge = document.createElement('span');
        badge.className = `badge ${project.status === 'Aktif' ? 'green' : project.status === 'Persiapan' ? 'amber' : 'gray'}`;
        badge.textContent = activeId === project.id ? 'Proyek terpilih' : project.status;
        const actions = document.createElement('div');
        const choose = document.createElement('button');
        choose.className = 'action-link';
        choose.type = 'button';
        choose.textContent = 'Pilih';
        choose.addEventListener('click', () => {
          localStorage.setItem(activeProjectKey, project.id);
          renderProjects();
          showMessage(`${project.name} dipilih untuk sesi demo ini.`);
        });
        const remove = document.createElement('button');
        remove.className = 'action-link';
        remove.type = 'button';
        remove.textContent = 'Hapus';
        remove.addEventListener('click', () => {
          if (!confirm(`Hapus proyek demo “${project.name}”?`)) return;
          try {
            const remaining = getProjects().filter(item => item.id !== project.id);
            saveProjects(remaining);
            if (activeId === project.id) localStorage.setItem(activeProjectKey, remaining[0]?.id || '');
            renderProjects();
            showMessage('Proyek dihapus dari penyimpanan demo lokal.');
          } catch (error) {
            showMessage(`Proyek gagal dihapus: ${error.message}`, 'error');
          }
        });
        actions.append(choose, remove);
        foot.append(badge, actions);
        card.append(title, locationText, detail, foot);
        container.appendChild(card);
      });
    } catch (error) {
      showMessage(`Daftar proyek gagal dimuat: ${error.message}`, 'error');
    }
  }

  const createProjectForm = document.getElementById('create-project-form');
  if (createProjectForm) {
    createProjectForm.addEventListener('submit', event => {
      event.preventDefault();
      const formData = new FormData(createProjectForm);
      const name = String(formData.get('name') || '').trim();
      const locationName = String(formData.get('location') || '').trim();
      if (!name || !locationName) {
        showMessage('Nama proyek dan wilayah harus diisi.', 'error');
        return;
      }
      try {
        const projects = getProjects();
        if (projects.some(project => project.name.toLowerCase() === name.toLowerCase())) {
          showMessage('Nama proyek tersebut sudah ada di daftar demo.', 'error');
          return;
        }
        const project = { id: `demo-${Date.now()}`, name, location: locationName, status: 'Persiapan' };
        saveProjects([project, ...projects]);
        localStorage.setItem(activeProjectKey, project.id);
        createProjectForm.reset();
        renderProjects();
        showMessage('Proyek demo berhasil ditambahkan di peramban ini.');
      } catch (error) {
        showMessage(`Proyek gagal disimpan: ${error.message}`, 'error');
      }
    });
  }

  const dashboardProjects = document.getElementById('dashboard-projects');
  if (dashboardProjects) {
    try {
      const projects = getProjects();
      document.getElementById('dashboard-project-count').textContent = projects.length;
      document.getElementById('dashboard-active-count').textContent = projects.filter(project => project.status === 'Aktif').length;
      const history = JSON.parse(localStorage.getItem('simpul-siaga-history-v1') || '[]');
      if (!Array.isArray(history)) throw new Error('Format riwayat analisis lokal tidak valid.');
      document.getElementById('dashboard-report-count').textContent = history.length;
      document.getElementById('dashboard-projects').innerHTML = projects.slice(0, 3).map(project => `
        <tr><td>${escapeHtml(project.name)}</td><td>${escapeHtml(project.location)}</td><td>Belum diunggah</td><td><span class="badge ${project.status === 'Aktif' ? 'green' : project.status === 'Persiapan' ? 'amber' : 'gray'}">${escapeHtml(project.status)}</span></td></tr>
      `).join('');
    } catch (error) {
      showMessage(`Ringkasan proyek gagal dimuat: ${error.message}`, 'error');
    }
  }

  const reportList = document.getElementById('report-list');
  if (reportList) {
    try {
      const entries = JSON.parse(localStorage.getItem('simpul-siaga-history-v1') || '[]');
      if (!Array.isArray(entries)) throw new Error('Format riwayat tidak valid.');
      if (!entries.length) {
        reportList.innerHTML = '<tr><td colspan="5"><div class="empty-state">Belum ada analisis tersimpan. Jalankan analisis dari menu Analisis untuk menambahkan laporan lokal.</div></td></tr>';
      } else {
        reportList.innerHTML = entries.map((entry, index) => {
          const date = new Date(entry.createdAt);
          if (!Number.isFinite(date.getTime())) throw new Error(`Tanggal laporan ke-${index + 1} tidak valid.`);
          const k = Number(entry.k), trials = Number(entry.trials), coverage = Number(entry.coverage60);
          if (!Number.isFinite(k) || !Number.isFinite(trials) || !Number.isFinite(coverage)) throw new Error(`Nilai laporan ke-${index + 1} tidak valid.`);
          return `<tr><td>${date.toLocaleString('id-ID')}</td><td>${escapeHtml(k)}</td><td>${escapeHtml(trials)}</td><td>${escapeHtml(coverage.toFixed(1).replace('.', ','))}%</td><td><span class="badge gray">Lokal</span></td></tr>`;
        }).join('');
      }
    } catch (error) {
      showMessage(`Riwayat laporan gagal dibaca: ${error.message}`, 'error');
    }
  }

  const datasetProject = document.getElementById('dataset-project-name');
  if (datasetProject) {
    try {
      const projects = getProjects();
      const activeId = localStorage.getItem(activeProjectKey);
      const project = projects.find(item => item.id === activeId) || projects[0];
      datasetProject.textContent = project ? project.name : 'Belum ada proyek demo';
    } catch (error) {
      showMessage(`Informasi proyek gagal dimuat: ${error.message}`, 'error');
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  renderProjects();
})();
