(function () {
  const STORAGE_KEY = 'planificador_semanal_v1';
  const THEME_KEY = 'planificador_theme';

  const DAYS = [
    { id: 'lun', label: 'Lun', full: 'Lunes' },
    { id: 'mar', label: 'Mar', full: 'Martes' },
    { id: 'mie', label: 'Mié', full: 'Miércoles' },
    { id: 'jue', label: 'Jue', full: 'Jueves' },
    { id: 'vie', label: 'Vie', full: 'Viernes' },
    { id: 'sab', label: 'Sáb', full: 'Sábado' },
    { id: 'dom', label: 'Dom', full: 'Domingo' },
  ];

  const CATEGORIES = {
    estudio:  { label: 'Estudio',   color: 'var(--accent-study)' },
    trabajo:  { label: 'Trabajo',   color: 'var(--accent-work)' },
    ejercicio:{ label: 'Ejercicio', color: 'var(--accent-exercise)' },
    descanso: { label: 'Descanso',  color: 'var(--accent-rest)' },
    personal: { label: 'Personal',  color: 'var(--accent-personal)' },
  };

  const grid = document.getElementById('grid');
  const summary = document.getElementById('summary');
  const progressLabel = document.getElementById('progressLabel');
  const daySelect = document.getElementById('actDay');
  const catSelect = document.getElementById('actCat');
  const form = document.getElementById('addForm');

  // Populate selects
  DAYS.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = d.full;
    daySelect.appendChild(opt);
  });
  Object.entries(CATEGORIES).forEach(([key, c]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = c.label;
    catSelect.appendChild(opt);
  });

  // ---------- State ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedData();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return seedData();
      return parsed;
    } catch (e) {
      return seedData();
    }
  }

  function seedData() {
    return {
      lun: [{ id: cryptoId(), title: 'Clases UVEG', start: '19:00', end: '21:00', cat: 'estudio', done: false }],
      mar: [{ id: cryptoId(), title: 'Ejercicio', start: '19:00', end: '20:00', cat: 'ejercicio', done: false }],
      mie: [], jue: [], vie: [], sab: [], dom: [],
    };
  }

  function cryptoId() {
    return 'a' + Math.random().toString(36).slice(2, 10);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('No se pudo guardar:', e);
    }
  }

  let state = loadState();
  DAYS.forEach(d => { if (!Array.isArray(state[d.id])) state[d.id] = []; });

  // ---------- Render ----------
  function timeToMinutes(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  }

  function render() {
    grid.innerHTML = '';
    let totalActs = 0, doneActs = 0;
    const catMinutes = {};

    DAYS.forEach(day => {
      const col = document.createElement('div');
      col.className = 'day-col';

      const head = document.createElement('div');
      head.className = 'day-head neu-raised';
      head.innerHTML = `${day.label}<span class="n">${day.full}</span>`;
      col.appendChild(head);

      const body = document.createElement('div');
      body.className = 'day-body neu-pressed';

      const acts = [...state[day.id]].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

      if (acts.length === 0) {
        const hint = document.createElement('div');
        hint.className = 'empty-hint';
        hint.textContent = 'Sin actividades. Agrega una arriba ↑';
        body.appendChild(hint);
      }

      acts.forEach(act => {
        totalActs++;
        if (act.done) doneActs++;
        const dur = Math.max(0, timeToMinutes(act.end) - timeToMinutes(act.start));
        catMinutes[act.cat] = (catMinutes[act.cat] || 0) + dur;

        const card = document.createElement('div');
        card.className = 'card' + (act.done ? ' done' : '');
        card.style.setProperty('--cat-color', CATEGORIES[act.cat]?.color || 'var(--accent-study)');

        card.innerHTML = `
          <div class="card-top">
            <div>
              <div class="card-time">${act.start} – ${act.end}</div>
              <div class="card-title">${escapeHtml(act.title)}</div>
            </div>
            <div class="card-actions">
              <button class="del-btn" title="Eliminar" aria-label="Eliminar actividad">✕</button>
              <div class="switch ${act.done ? 'on' : ''}" role="checkbox" tabindex="0" aria-checked="${act.done}" aria-label="Marcar completado"></div>
            </div>
          </div>
        `;

        card.querySelector('.switch').addEventListener('click', () => toggleDone(day.id, act.id));
        card.querySelector('.switch').addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleDone(day.id, act.id); }
        });
        card.querySelector('.del-btn').addEventListener('click', () => deleteAct(day.id, act.id));

        body.appendChild(card);
      });

      col.appendChild(body);
      grid.appendChild(col);
    });

    renderSummary(catMinutes);
    progressLabel.textContent = totalActs > 0
      ? `${doneActs} de ${totalActs} actividades completadas esta semana`
      : 'Agrega tu primera actividad para empezar';
  }

  function renderSummary(catMinutes) {
    summary.innerHTML = '';
    Object.entries(CATEGORIES).forEach(([key, c]) => {
      const mins = catMinutes[key] || 0;
      if (mins === 0) return;
      const hrs = (mins / 60).toFixed(1).replace(/\.0$/, '');
      const chip = document.createElement('div');
      chip.className = 'chip';
      chip.innerHTML = `<span class="dot" style="background:${c.color}"></span>${c.label} · ${hrs}h`;
      summary.appendChild(chip);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------- Actions ----------
  function toggleDone(dayId, actId) {
    const act = state[dayId].find(a => a.id === actId);
    if (act) { act.done = !act.done; saveState(); render(); }
  }

  function deleteAct(dayId, actId) {
    state[dayId] = state[dayId].filter(a => a.id !== actId);
    saveState();
    render();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('actTitle').value.trim();
    const day = document.getElementById('actDay').value;
    const start = document.getElementById('actStart').value;
    const end = document.getElementById('actEnd').value;
    const cat = document.getElementById('actCat').value;

    if (!title || !start || !end) return;

    if (timeToMinutes(end) <= timeToMinutes(start)) {
      alert('La hora de fin debe ser después de la hora de inicio.');
      return;
    }

    state[day].push({ id: cryptoId(), title, start, end, cat, done: false });
    saveState();
    render();
    form.reset();
    document.getElementById('actTitle').focus();
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('¿Seguro que quieres borrar todas las actividades de la semana? Esto no se puede deshacer.')) {
      state = { lun: [], mar: [], mie: [], jue: [], vie: [], sab: [], dom: [] };
      saveState();
      render();
    }
  });

  // ---------- Theme toggle ----------
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem(THEME_KEY);

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
    localStorage.setItem(THEME_KEY, theme);
  }

  if (savedTheme) {
    applyTheme(savedTheme);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // ---------- Export as PNG ----------
  const exportBtn = document.getElementById('exportBtn');
  const captureDate = document.getElementById('captureDate');

  exportBtn.addEventListener('click', async () => {
    if (typeof html2canvas === 'undefined') {
      alert('No se pudo cargar la herramienta de exportación. Revisa tu conexión a internet e intenta de nuevo.');
      return;
    }

    const today = new Date();
    captureDate.textContent = today.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    exportBtn.disabled = true;
    exportBtn.textContent = 'Generando imagen…';
    document.body.classList.add('exporting');

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise(r => setTimeout(r, 120));

      const target = document.querySelector('.wrap');

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      const canvas = await html2canvas(target, {
        backgroundColor: isDark ? '#2A2733' : '#E4E0EE',
        scale: 2,
        useCORS: true,
        onclone: (clonedDoc) => {
          const SHADOW_DARK = isDark ? '#1E1B26' : '#B8B2CC';
          const SHADOW_LIGHT = isDark ? '#363240' : '#FFFFFF';

          clonedDoc.querySelectorAll('.neu-raised, .day-head, .chip, .card, .export-btn, .reset-btn').forEach(el => {
            el.style.boxShadow = `5px 5px 10px ${SHADOW_DARK}, -5px -5px 10px ${SHADOW_LIGHT}`;
          });
          clonedDoc.querySelectorAll('.neu-pressed, .day-body').forEach(el => {
            el.style.boxShadow = `inset 4px 4px 8px ${SHADOW_DARK}, inset -4px -4px 8px ${SHADOW_LIGHT}`;
          });
          clonedDoc.querySelectorAll('.card.done').forEach(el => {
            el.style.boxShadow = `inset 3px 3px 6px ${SHADOW_DARK}, inset -3px -3px 6px ${SHADOW_LIGHT}`;
          });
          clonedDoc.querySelectorAll('.switch').forEach(el => {
            el.style.boxShadow = `inset 2px 2px 4px ${SHADOW_DARK}, inset -2px -2px 4px ${SHADOW_LIGHT}`;
          });
        },
      });

      const link = document.createElement('a');
      const fileDate = today.toISOString().slice(0, 10);
      link.download = `mi-semana-${fileDate}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Error al exportar:', err);
      alert('Algo salió mal al generar la imagen. Intenta de nuevo.');
    } finally {
      document.body.classList.remove('exporting');
      exportBtn.disabled = false;
      exportBtn.textContent = '⬇ Exportar como imagen';
    }
  });

  render();
})();
