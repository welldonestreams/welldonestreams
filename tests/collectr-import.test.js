const { test } = require('node:test');
const assert = require('node:assert/strict');
const m = require('../onepiece/collectr-import.js');
const header = 'Category,Set,Product Name,Card Number,Variance,Quantity,Grade,Card Condition,Watchlist';
const card = { code: 'OP01-001', name: 'Leader', setName: 'Romance Dawn', variance: 'Foil', quantity: 2 };
const catalog = [card];
const parse = rows => m.parse(header + '\n' + rows);
const row = (quantity, name = 'Leader', extra = '') => `One Piece,Romance Dawn,${name},OP01-001,Foil,${quantity},Ungraded,Near Mint,${extra}`;

test('snapshots add only increases, survive reload/reimport, and never remove missing holdings', () => {
  const base = [card, { ...card, name: 'Leader (Alternate Art)', quantity: 4 }];
  const parsed = parse(row(5));
  const plan = m.preview(parsed, base, catalog);
  assert.equal(plan.added, 3);
  const saved = JSON.parse(JSON.stringify([{ changes: plan.changes }]));
  const applied = m.apply(base, saved);
  assert.deepEqual(applied.map(c => c.quantity), [5, 4]);
  assert.equal(m.preview(parsed, applied, catalog).added, 0);
  assert.equal(m.preview(parse(row(1)), applied, catalog).added, 0);
  assert.equal(m.apply(applied, saved)[0].quantity, 5);
  assert.equal(base[0].quantity, 2);
});
test('distinct printings stay separate; new artwork gets no borrowed image or price', () => {
  const plan = m.preview(parse(row(1, 'Leader (Alternate Art)')), [], [{ ...card, image: 'wrong.jpg', marketPrice: 100 }]);
  assert.equal(plan.added, 1);
  const result = m.apply([card], [{ changes: plan.changes }]);
  assert.equal(result.length, 2);
  assert.equal(result[1].image, '');
  assert.equal(result[1].marketPrice, undefined);
});
test('renamed rows are flagged instead of duplicating similar owned printings', () => {
  const plan = m.preview(parse(row(2, 'Leader (001)')), [card], catalog);
  assert.equal(plan.added, 0); assert.equal(plan.review.length, 1);
});
test('duplicate CSV rows aggregate and row order does not affect reimports', () => {
  const parsed = parse(row(2) + '\n' + row(3));
  const plan = m.preview(parsed, [card], catalog);
  assert.equal(plan.added, 3);
  assert.equal(m.preview(parse(row(3) + '\n' + row(2)), m.apply([card], [{ changes: plan.changes }]), catalog).added, 0);
});
test('uncertain holdings and unknown codes are flagged instead of double counted', () => {
  const uncertain = [{ ...card, name: 'Unknown art', printingStatus: 'unconfirmed' }];
  const plan = m.preview(parse(row(5)), uncertain, catalog);
  assert.equal(plan.added, 0); assert.equal(plan.review.length, 1);
  assert.equal(m.preview(parse(row(5).replace('OP01-001', 'OP99-999')), [], catalog).review.length, 1);
});
test('quoted commas, newlines, escaped quotes and BOM parse; malformed files fail completely', () => {
  assert.equal(m.parse('\uFEFF' + header + '\r\n' + row(1, '"Leader, \"\"Fire\"\"\nAce"')).entries[0].name, 'Leader, "Fire"\nAce');
  for (const input of [row(-1), row(1.5), row('no'), row(1) + ',extra', row(1, '"unclosed')]) assert.throws(() => parse(input));
  assert.throws(() => m.parse('name,quantity\nLeader,2'));
});
test('watchlist and other games excluded; graded cards need review', () => {
  const parsed = parse([row(2, 'Leader', 'true'), row(2).replace('One Piece', 'Pokemon'), row(1).replace('Ungraded', 'PSA 10')].join('\n'));
  assert.equal(parsed.skipped, 2); assert.equal(parsed.review.length, 1); assert.equal(parsed.entries.length, 0);
});
