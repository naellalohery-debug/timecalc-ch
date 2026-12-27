const assert = require('assert'), C = require('../public/js/calc.js');
const t = (slots, pause, want) => { const r = C.day(slots, pause); assert.strictEqual(want === 'err' ? !!r.error : r.total, want === 'err' ? true : want, JSON.stringify([slots, pause, r])); };
t([['08:00','12:00'],['13:00','17:30']], 0, 510);
t([['07:30','17:00']], 45, 525);
t([['22:00','06:00']], 30, 450);            // passe minuit
t([['20:00','00:00'],['00:30','04:00']], 0, 450);
t([['23:59','00:01']], 0, 2);
t([['08:00','12:00'],['11:00','13:00']], 0, 'err');  // chevauchement
t([['22:00','02:00'],['01:00','03:00']], 0, 'err');  // chevauchement après minuit
t([['08:00','']], 0, 'err');
t([['08:00','08:00']], 0, 'err');
t([['08:00','09:00']], 61, 'err');
t([], 0, 0);
assert.deepStrictEqual(C.weekDates('2027-01-01'), ['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
assert.strictEqual(C.weekDates('2027-03-28')[0], '2027-03-22');
assert.strictEqual(C.sum({a:{slots:[['08:00','16:24']],pause:0}, b:{slots:[['08:00','16:24']],pause:0}}, ['a','b','c']), 1008);
assert.strictEqual(C.fmt(-75), '−1 h 15');
console.log('Tous les tests de calcul réussissent.');
