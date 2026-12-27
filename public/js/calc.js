/* Calculs purs, en minutes entières (aucun arrondi décimal). */
(function (root) {
  const DAY = 1440;
  const toMin = t => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t); return m ? +m[1] * 60 + +m[2] : null; };
  const fmt = m => (m < 0 ? '−' : '') + Math.floor(Math.abs(m) / 60) + ' h ' + String(Math.abs(m) % 60).padStart(2, '0');
  /* slots = [[début, fin]] ; une fin antérieure au début signifie « le lendemain ». */
  function day(slots, pause = 0) {
    const done = [];
    let gross = 0;
    for (const [a, b] of slots) {
      if (!a && !b) continue;
      const s = toMin(a); let e = toMin(b);
      if (s === null || e === null) return { error: 'Indiquez le début et la fin de chaque plage.' };
      if (s === e) return { error: 'Le début et la fin sont identiques.' };
      if (e < s) e += DAY;
      if (done.some(([x, y]) => [-DAY, 0, DAY].some(k => Math.max(s, x + k) < Math.min(e, y + k))))
        return { error: 'Deux plages horaires se chevauchent.' };
      done.push([s, e]); gross += e - s;
    }
    if (!Number.isInteger(pause) || pause < 0) return { error: 'La pause doit être un nombre de minutes positif.' };
    if (gross > DAY) return { error: 'Le total dépasse 24 heures.' };
    if (pause > gross) return { error: 'La pause dépasse le temps de présence.' };
    return { total: gross - pause };
  }
  /* Dates « AAAA-MM-JJ », calculées en UTC pour éviter les décalages d'heure d'été. */
  const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  const weekDates = d => { const monday = addDays(d, -((new Date(d).getUTCDay() + 6) % 7)); return [0,1,2,3,4,5,6].map(i => addDays(monday, i)); };
  const sum = (days, keys) => keys.reduce((t, k) => t + (days[k] ? day(days[k].slots, days[k].pause).total || 0 : 0), 0);
  const api = { toMin, fmt, day, addDays, weekDates, sum };
  if (typeof module !== 'undefined') module.exports = api; else root.Calc = api;
})(this);
