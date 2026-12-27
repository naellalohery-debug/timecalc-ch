(function () {
  const { toMin, fmt, day, addDays, weekDates, sum } = Calc;
  const KEY = 'tcch';
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  /* Stockage local uniquement : aucune donnée n'est envoyée. */
  let data = { days: {}, goal: 42, name: '' };
  try { Object.assign(data, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  };

  const d = new Date();
  const today = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const label = k => new Date(k).toLocaleDateString('fr-CH', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

  /* Éditeur d'une journée, commun aux calculateurs journalier et hebdomadaire. */
  function editor(key, onChange) {
    const stored = data.days[key] || { slots: [['', '']], pause: 0 };
    const rows = el('div'), out = el('output'), msg = el('p', { className: 'msg' });
    msg.setAttribute('role', 'status');
    const pause = el('input', { type: 'number', min: 0, step: 1, inputMode: 'numeric', value: stored.pause || '' });
    const time = (v, text) => el('label', {}, text, el('input', { type: 'time', value: v }));
    function update() {
      const slots = [...rows.children].map(r => [...r.querySelectorAll('input')].map(i => i.value));
      const p = Number(pause.value || 0), res = day(slots, p);
      out.textContent = res.error ? '—' : fmt(res.total);
      if (res.error) { msg.textContent = res.error + ' Non enregistré.'; return; }
      const filled = slots.filter(s => s[0]);
      if (filled.length) data.days[key] = { slots: filled, pause: p }; else delete data.days[key];
      msg.textContent = save() ? (filled.length ? 'Enregistré sur cet appareil.' : '') : 'Sauvegarde impossible dans ce navigateur.';
      onChange();
    }
    function addSlot(s) {
      const del = el('button', { type: 'button', className: 'link', textContent: 'Retirer' });
      const row = el('div', { className: 'slot' }, time(s[0], 'Début'), time(s[1], 'Fin'), del);
      del.onclick = () => { row.remove(); if (!rows.children.length) addSlot(['', '']); update(); };
      rows.append(row);
    }
    stored.slots.forEach(addSlot);
    const add = el('button', { type: 'button', className: 'link', textContent: '+ Ajouter une plage', onclick: () => addSlot(['', '']) });
    const box = el('section', { className: 'day' }, el('h2', { textContent: label(key) }), rows, add,
      el('label', {}, 'Pause à déduire (minutes)', pause), el('p', { className: 'total' }, 'Total : ', out), msg);
    box.addEventListener('input', update);
    const res = day(stored.slots, stored.pause);
    out.textContent = res.error ? '—' : fmt(res.total);
    return box;
  }

  /* Feuille de temps imprimable (PDF via la fenêtre d'impression). */
  function sheet(title, keys, extra = '') {
    const table = el('table', {}, el('tr', {}, ...['Date', 'Plages', 'Pause', 'Total'].map(t => el('th', { textContent: t }))));
    keys.filter(k => data.days[k]).sort().forEach(k => {
      const x = data.days[k];
      table.append(el('tr', {}, ...[label(k), x.slots.map(s => s.join('–') + (toMin(s[1]) < toMin(s[0]) ? ' (+1 j)' : '')).join(', '), x.pause + ' min', fmt(day(x.slots, x.pause).total || 0)].map(t => el('td', { textContent: t }))));
    });
    $('#sheet').replaceChildren(el('h2', { textContent: title }), el('p', { textContent: 'Nom : ' + (data.name || '………………') }), table,
      el('p', {}, el('strong', { textContent: 'Total : ' + fmt(sum(data.days, keys)) })), el('p', { textContent: extra }),
      el('p', { className: 'sign', textContent: 'Signature collaborateur : ……………    Signature employeur : ……………' }));
  }

  const page = document.body.dataset.page;
  const pdf = $('#pdf');
  let build = () => {};
  if (pdf) {
    const name = $('#name');
    name.value = data.name;
    name.oninput = () => { data.name = name.value; save(); };
    pdf.onclick = () => { build(); window.print(); };
    window.addEventListener('beforeprint', () => build());
  }
  const picker = $('#date');
  if (picker) picker.value = today;
  const onPick = fn => { picker.onchange = () => { if (picker.value) fn(); }; fn(); };

  if (page === 'jour') {
    onPick(() => $('#app').replaceChildren(editor(picker.value, () => {})));
    build = () => sheet('Feuille de temps journalière', [picker.value]);
  }
  if (page === 'semaine') {
    let keys;
    const total = () => { $('#sum').textContent = fmt(sum(data.days, keys)); };
    onPick(() => { keys = weekDates(picker.value); $('#app').replaceChildren(...keys.map(k => editor(k, total))); total(); });
    build = () => sheet('Feuille de temps hebdomadaire', keys);
  }
  if (page === 'mois') {
    const month = $('#month');
    month.value = today.slice(0, 7);
    const keys = () => Object.keys(data.days).filter(k => k.startsWith(month.value + '-')).sort();
    const render = () => {
      const list = keys().map(k => {
        const x = data.days[k];
        const del = el('button', { type: 'button', className: 'link', textContent: 'Supprimer' });
        del.onclick = () => { if (confirm('Supprimer le ' + label(k) + ' ?')) { delete data.days[k]; save(); render(); } };
        return el('li', {}, el('span', { textContent: label(k) }), el('strong', { textContent: fmt(day(x.slots, x.pause).total || 0) }), del);
      });
      $('#app').replaceChildren(list.length ? el('ul', { className: 'history' }, ...list) : el('p', {}, 'Aucune journée ce mois. ', el('a', { href: '/calculateur-journalier', textContent: 'Saisir une journée' })));
      $('#sum').textContent = fmt(sum(data.days, keys()));
    };
    month.onchange = render; render();
    build = () => sheet('Feuille de temps — ' + month.value, keys());
  }
  if (page === 'sup') {
    const goal = $('#goal'), worked = $('#worked');
    let keys, done, gap;
    goal.value = data.goal;
    const compute = () => {
      const m = /^(\d{1,3})(?:[:h]([0-5]\d))?$/.exec(worked.value.trim());
      const g = Number(goal.value);
      const ok = m && goal.value !== '' && g >= 0 && g <= 168 && +m[1] * 60 + +(m[2] || 0) <= 10080;
      if (!ok) { $('#sum').textContent = '—'; gap = 'Vérifiez l’objectif (0 à 168 h) et les heures (ex. 43:30).'; }
      else {
        done = +m[1] * 60 + +(m[2] || 0);
        const diff = done - Math.round(g * 60);
        data.goal = g; save();
        $('#sum').textContent = (diff > 0 ? '+' : '') + fmt(diff);
        gap = diff > 0 ? 'Au-dessus de l’objectif.' : diff < 0 ? 'En dessous de l’objectif.' : 'Objectif atteint.';
      }
      $('#app').textContent = gap;
    };
    onPick(() => { keys = weekDates(picker.value); const t = sum(data.days, keys); worked.value = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); compute(); });
    goal.oninput = worked.oninput = compute;
    build = () => sheet('Bilan hebdomadaire', keys, `Objectif : ${goal.value} h. Heures comparées : ${worked.value}. Écart : ${$('#sum').textContent}.`);
  }
  const wipe = $('#wipe');
  if (wipe) wipe.onclick = () => {
    if (!confirm('Effacer définitivement toutes vos données ?')) return;
    try { localStorage.removeItem(KEY); wipe.textContent = 'Données effacées'; } catch (e) {}
  };
})();
