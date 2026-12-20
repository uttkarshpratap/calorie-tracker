// Fuel Log – calorie & protein tracker. All data lives in this browser's localStorage.
(() => {
  const KEY = 'fuellog.v1';
  const $ = (id) => document.getElementById(id);

  // ---------- state ----------
  const defaults = { targets: { cal: 2800, pro: 100 }, entries: [], foods: {} };
  let db = load();
  let view = 'day';          // day | week | month
  let anchor = todayStr();   // date the current period is built around
  let metric = 'cal';        // chart metric
  let editingId = null;

  function load() {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) }; }
    catch { return structuredClone(defaults); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  // ---------- date helpers (local time, YYYY-MM-DD) ----------
  function fmt(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function parse(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function todayStr() { return fmt(new Date()); }
  function addDays(s, n) { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); }
  function weekStart(s) { const d = parse(s); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return fmt(d); } // Monday

  function periodDays(v = view, a = anchor) {
    if (v === 'day') return [a];
    if (v === 'week') { const s = weekStart(a); return [...Array(7)].map((_, i) => addDays(s, i)); }
    const d = parse(a), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return [...Array(n)].map((_, i) => fmt(new Date(d.getFullYear(), d.getMonth(), i + 1)));
  }

  // Totals and targets for a whole period
  function periodStats(v, a) {
    const days = periodDays(v, a);
    const per = days.map(totalsFor);
    const sum = per.reduce((x, t) => ({ cal: x.cal + t.cal, pro: x.pro + t.pro }), { cal: 0, pro: 0 });
    const target = { cal: db.targets.cal * days.length, pro: db.targets.pro * days.length };
    return { days, per, sum, target };
  }

  function shift(dir) {
    if (view === 'day') anchor = addDays(anchor, dir);
    else if (view === 'week') anchor = addDays(anchor, 7 * dir);
    else { const d = parse(anchor); anchor = fmt(new Date(d.getFullYear(), d.getMonth() + dir, 1)); }
    render();
  }

  function periodTitle(days) {
    const opt = { day: 'numeric', month: 'short' };
    if (view === 'day') {
      const t = todayStr();
      if (anchor === t) return 'Today';
      if (anchor === addDays(t, -1)) return 'Yesterday';
      return parse(anchor).toLocaleDateString(undefined, { weekday: 'short', ...opt, year: 'numeric' });
    }
    if (view === 'week') {
      return `${parse(days[0]).toLocaleDateString(undefined, opt)} – ${parse(days[6]).toLocaleDateString(undefined, opt)}`;
    }
    return parse(anchor).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  }

  // ---------- totals ----------
  function totalsFor(date) {
    let cal = 0, pro = 0;
    for (const e of db.entries) if (e.date === date) { cal += e.cal * e.qty; pro += e.pro * e.qty; }
    return { cal, pro };
  }
  const r0 = (n) => Math.round(n).toLocaleString();

  // ---------- render ----------
  const pctOf = (v, t) => (t ? (v / t) * 100 : 0);

  function setArc(el, pct, over) {
    const c = 2 * Math.PI * Number(el.getAttribute('r'));
    el.setAttribute('stroke-dasharray', c);
    el.style.strokeDashoffset = c * (1 - Math.min(pct, 100) / 100);
    el.classList.toggle('over', !!over);
  }

  function render() {
    const { days, per, sum, target } = periodStats(view, anchor);

    $('periodTitle').textContent = periodTitle(days);
    $('todayBtn').classList.toggle('hidden', days.includes(todayStr()));

    // Main target badge
    const name = { day: 'Daily', week: 'Weekly', month: 'Monthly' }[view];
    $('targetBadge').innerHTML = `🎯 ${name} target<b><span class="t-cal">${r0(target.cal)} kcal</span> · <span class="t-pro">${r0(target.pro)} g protein</span></b>`;

    // Big ring
    const calPct = pctOf(sum.cal, target.cal), proPct = pctOf(sum.pro, target.pro);
    setArc($('calRing'), calPct, sum.cal > target.cal);
    setArc($('proRing'), proPct, false);
    $('ringCal').textContent = r0(sum.cal);
    $('ringCalOf').textContent = `of ${r0(target.cal)} kcal`;
    $('ringPct').textContent = `${Math.round(calPct)}%`;
    $('emptyHint').classList.toggle('hidden', sum.cal > 0 || sum.pro > 0);

    fillStat('cal', sum.cal, target.cal, 'kcal');
    fillStat('pro', sum.pro, target.pro, 'g');
    renderPace(days, sum);
    renderGlance();

    $('breakdown').classList.toggle('hidden', view === 'day');
    $('dayPanel').classList.toggle('hidden', view !== 'day');
    if (view === 'day') renderEntries();
    else renderChart(days, per);
  }

  function fillStat(k, val, tgt, unit) {
    $(k + 'Val').textContent = r0(val);
    $(k + 'Target').textContent = r0(tgt);
    const el = $(k + 'Left');
    const diff = tgt - val;
    el.className = 'stat-left';
    if (diff > 0) el.textContent = `${r0(diff)} ${unit} to go`;
    else if (k === 'cal' && val > tgt * 1.05) { el.textContent = `${r0(-diff)} ${unit} over`; el.classList.add('bad'); }
    else { el.textContent = '✓ Target hit'; el.classList.add('done'); }
  }

  // For the current week/month: where you should be by today vs where you are
  function renderPace(days, sum) {
    const t = todayStr(), el = $('paceLine');
    const idx = days.indexOf(t);
    if (view === 'day' || idx < 0) { el.classList.add('hidden'); return; }
    const elapsed = idx + 1;
    const exp = { cal: db.targets.cal * elapsed, pro: db.targets.pro * elapsed };
    const need = (k, u) => {
      const diff = exp[k] - sum[k];
      return diff > 0 ? `<b>${r0(diff)} ${u}</b> more` : `<b>✓ ${u === 'g' ? 'protein' : 'calories'} on track</b>`;
    };
    el.innerHTML = `Day ${elapsed} of ${days.length} · to stay on pace by tonight:<br>${need('cal', 'kcal')} · ${need('pro', 'g')}`;
    el.classList.remove('hidden');
  }

  function miniRing(calPct, proPct, over) {
    const arc = (r, pct, cls) => {
      const c = 2 * Math.PI * r;
      return `<circle class="track ${cls === 'pro' ? 'pro' : 'cal'}" cx="40" cy="40" r="${r}"/><circle class="arc ${cls}" cx="40" cy="40" r="${r}"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(pct, 100) / 100)}"/>`;
    };
    return `<svg viewBox="0 0 80 80">${arc(35, calPct, over ? 'over' : 'cal')}${arc(26, proPct, 'pro')}</svg>`;
  }

  function renderGlance() {
    const short = (n) => (n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k' : r0(n));
    document.querySelectorAll('.g-card').forEach((card) => {
      const v = card.dataset.view;
      const { sum, target } = periodStats(v, anchor);
      const calPct = pctOf(sum.cal, target.cal), proPct = pctOf(sum.pro, target.pro);
      card.classList.toggle('active', v === view);
      card.innerHTML = `
        <div class="g-title">${{ day: 'Day', week: 'Week', month: 'Month' }[v]}</div>
        <div class="g-ring">${miniRing(calPct, proPct, sum.cal > target.cal)}<span>${Math.round(calPct)}%</span></div>
        <div class="g-target"><span class="c">${short(target.cal)}</span> · <span class="p">${short(target.pro)}g</span></div>
        <div class="g-sub">${short(sum.cal)} kcal · ${r0(sum.pro)} g</div>`;
    });
  }

  function renderEntries() {
    const list = $('entryList');
    const items = db.entries.filter((e) => e.date === anchor).sort((a, b) => a.ts - b.ts);
    list.innerHTML = '';
    $('emptyMsg').classList.toggle('hidden', items.length > 0);
    for (const e of items) {
      const li = document.createElement('li');
      const time = new Date(e.ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      li.innerHTML = `
        <div class="name"><b></b><span>${e.qty !== 1 ? e.qty + ' × · ' : ''}${time}</span></div>
        <div class="nums"><div class="c">${r0(e.cal * e.qty)} kcal</div><div class="p">${r0(e.pro * e.qty)} g</div></div>
        <button class="edit" aria-label="Edit">✎</button>
        <button class="del" aria-label="Delete">✕</button>`;
      li.querySelector('b').textContent = e.name; // safe text
      li.querySelector('.edit').onclick = () => openAdd(e);
      li.querySelector('.del').onclick = () => {
        if (!confirm(`Delete "${e.name}"?`)) return;
        db.entries = db.entries.filter((x) => x.id !== e.id); save(); render();
      };
      list.appendChild(li);
    }
  }

  function renderChart(days, per) {
    const chart = $('chart');
    const daily = db.targets[metric];
    const vals = per.map((t) => t[metric]);
    const max = Math.max(daily * 1.25, ...vals) || 1;
    const today = todayStr();
    chart.innerHTML = '';
    const line = document.createElement('div');
    line.className = 'target-line';
    line.style.bottom = (daily / max) * 100 + '%';
    chart.appendChild(line);

    days.forEach((d, i) => {
      const col = document.createElement('button');
      col.className = 'col' + (d === today ? ' today' : '');
      col.title = `${d}: ${r0(vals[i])}`;
      const b = document.createElement('div');
      let cls = metric;
      if (vals[i] === 0) cls = 'zero';
      else if (metric === 'cal' && vals[i] > daily) cls = 'over';
      b.className = 'b ' + cls;
      b.style.height = (vals[i] / max) * 100 + '%';
      col.appendChild(b);
      col.onclick = () => { anchor = d; setView('day'); }; // tap a bar to open that day
      chart.appendChild(col);
    });

    // labels
    let labels = chart.nextElementSibling;
    if (!labels || !labels.classList.contains('chart-labels')) {
      labels = document.createElement('div'); labels.className = 'chart-labels';
      chart.after(labels);
    }
    labels.innerHTML = days.map((d, i) => {
      const dt = parse(d);
      const txt = view === 'week'
        ? dt.toLocaleDateString(undefined, { weekday: 'narrow' })
        : (i === 0 || (i + 1) % 5 === 0 ? dt.getDate() : '');
      return `<span>${txt}</span>`;
    }).join('');

    const logged = vals.filter((v) => v > 0);
    const avg = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : 0;
    const hit = vals.filter((v) => (metric === 'cal' ? v >= daily * 0.9 && v <= daily * 1.1 : v >= daily)).length;
    const unit = metric === 'cal' ? 'kcal' : 'g';
    $('avgLine').textContent = logged.length
      ? `Avg ${r0(avg)} ${unit}/day over ${logged.length} logged day${logged.length > 1 ? 's' : ''} · target hit ${hit}×`
      : 'No days logged in this period';
  }

  function setView(v) {
    view = v;
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.view === v));
    render();
  }

  // ---------- add / edit ----------
  function openAdd(entry = null) {
    editingId = entry ? entry.id : null;
    $('formTitle').textContent = entry ? 'Edit food' : 'Add food';
    $('fName').value = entry ? entry.name : '';
    $('fCal').value = entry ? entry.cal : '';
    $('fPro').value = entry ? entry.pro : '';
    $('fQty').value = entry ? entry.qty : 1;
    $('fDate').value = entry ? entry.date : (view === 'day' ? anchor : todayStr());
    renderFoods();
    $('addDialog').showModal();
    if (!entry) setTimeout(() => $('fName').focus(), 50);
  }

  function renderFoods() {
    const foods = Object.entries(db.foods).sort((a, b) => b[1].uses - a[1].uses);
    $('foodList').innerHTML = foods.map(([n]) => `<option value="${n.replace(/"/g, '&quot;')}">`).join('');
    const chips = $('quickFoods');
    chips.innerHTML = '';
    foods.slice(0, 8).forEach(([name, f]) => {
      const c = document.createElement('button');
      c.type = 'button'; c.className = 'chip';
      c.textContent = name;
      c.onclick = () => { $('fName').value = name; $('fCal').value = f.cal; $('fPro').value = f.pro; };
      chips.appendChild(c);
    });
  }

  $('fName').addEventListener('input', () => {
    const f = db.foods[$('fName').value.trim()];
    if (f) { $('fCal').value = f.cal; $('fPro').value = f.pro; }
  });

  $('addForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = $('fName').value.trim();
    const cal = parseFloat($('fCal').value) || 0;
    const pro = parseFloat($('fPro').value) || 0;
    const qty = parseFloat($('fQty').value) || 1;
    const date = $('fDate').value || todayStr();
    if (!name) return;
    if (editingId) {
      Object.assign(db.entries.find((e) => e.id === editingId), { name, cal, pro, qty, date });
    } else {
      db.entries.push({ id: crypto.randomUUID?.() || String(Date.now() + Math.random()), name, cal, pro, qty, date, ts: Date.now() });
    }
    const prev = db.foods[name];
    db.foods[name] = { cal, pro, uses: (prev?.uses || 0) + 1 }; // remember per-serving values
    save();
    $('addDialog').close();
    if (view === 'day') anchor = date;
    render();
  });

  // ---------- settings ----------
  function openSettings() {
    $('sCal').value = db.targets.cal;
    $('sPro').value = db.targets.pro;
    $('settingsDialog').showModal();
  }
  $('settingsForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    db.targets = { cal: +$('sCal').value || 0, pro: +$('sPro').value || 0 };
    save(); $('settingsDialog').close(); render();
  });
  $('exportBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `fuellog-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  $('importFile').onchange = async (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.entries)) throw new Error('bad file');
      if (!confirm(`Replace current data with ${data.entries.length} entries from backup?`)) return;
      db = { ...defaults, ...data }; save(); $('settingsDialog').close(); render();
    } catch { alert('That file is not a valid Fuel Log backup.'); }
    ev.target.value = '';
  };
  $('clearFoodsBtn').onclick = () => {
    if (confirm('Forget all saved foods? (Logged entries are kept.)')) { db.foods = {}; save(); }
  };

  // ---------- wiring ----------
  document.querySelectorAll('.tab, .g-card').forEach((t) => (t.onclick = () => setView(t.dataset.view)));
  document.querySelectorAll('.seg-btn').forEach((b) => (b.onclick = () => {
    metric = b.dataset.metric;
    document.querySelectorAll('.seg-btn').forEach((x) => x.classList.toggle('active', x === b));
    render();
  }));
  $('prevBtn').onclick = () => shift(-1);
  $('nextBtn').onclick = () => shift(1);
  $('todayBtn').onclick = () => { anchor = todayStr(); render(); };
  $('addBtn').onclick = () => openAdd();
  $('cancelBtn').onclick = () => $('addDialog').close();
  $('settingsBtn').onclick = openSettings;
  $('settingsCancel').onclick = () => $('settingsDialog').close();

  render();
})();
