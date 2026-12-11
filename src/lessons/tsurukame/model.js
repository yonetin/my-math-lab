export function problem(cranes, turtles, mode = 'total') {
  if (![cranes, turtles].every(n => Number.isSafeInteger(n) && n >= 0) || cranes + turtles < 1 || cranes + turtles > 12)
    throw new RangeError('Expected 1–12 animals');
  return Object.freeze({ count: cranes + turtles, feet: cranes * 2 + turtles * 4, cranes, turtles, ...(mode === 'total' ? {} : {mode}) });
}
export const example = problem(5, 3);
export const exercises = Object.freeze([
  problem(4, 2),
  problem(4, 6),
  problem(9, 2),
  problem(2, 5),
  problem(7, 4),
  problem(2, 2),
  problem(3, 2),
  problem(4, 1),
  problem(3, 3),
  problem(5, 2),
  problem(6, 3),
  problem(3, 6),
  problem(7, 3),
  problem(6, 4),
  problem(5, 5),
  problem(8, 3),
  problem(7, 5),
  problem(4, 8),
  problem(2, 9),
  problem(9, 3),
  problem(8, 4, "extra"),
  problem(5, 7, "extra"),
  problem(6, 5, "less"),
  problem(3, 8, "less"),
  problem(1, 11, "less")
]);
export function state(count, turtles) {
  if (!Number.isSafeInteger(count) || !Number.isSafeInteger(turtles) || count < 1 || turtles < 0 || turtles > count)
    throw new RangeError('Invalid board');
  return { count, turtles, cranes: count - turtles, feet: count * 2 + turtles * 2 };
}
export function step(p, turtles, delta) {
  if (delta !== -1 && delta !== 1) throw new RangeError('Move one animal at a time');
  return state(p.count, Math.max(0, Math.min(p.turtles, turtles + delta)));
}
const parse = v => {
  const s = String(v ?? '').trim().replace(/[０-９]/g, c => String(c.charCodeAt(0) - 0xff10));
  return /^\d+$/.test(s) && Number.isSafeInteger(Number(s)) && Number(s) <= 99 ? Number(s) : null;
};
export function grade(p, a, b) {
  const cranes = parse(a), turtles = parse(b);
  if (cranes === null || turtles === null) return { kind: 'input' };
  const count = cranes + turtles, feet = 2 * cranes + 4 * turtles;
  return { kind: count === p.count && feet === p.feet ? 'correct' : 'retry',
    count, feet, countGap: p.count - count, feetGap: p.feet - feet };
}
