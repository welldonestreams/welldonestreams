const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Execute the shipped browser script with a minimal DOM/storage boundary.
function loadDeckApp() {
  const elements = new Map();
  function element() {
    return { value: '', textContent: '', hidden: false, children: [], style: {},
      classList: { add() {}, toggle() {} },
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      setAttribute() {}, addEventListener() {}, close() { this.closed = true; },
      get options() { return this.children; } };
  }
  const stored = new Map();
  const context = vm.createContext({ URL, console, Error,
    document: { querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, element());
      return elements.get(selector);
    }, createElement: element },
    localStorage: { getItem: key => stored.get(key) || null,
      setItem: (key, value) => stored.set(key, value) },
    setTimeout() {}, clearTimeout() {},
    OnePieceCollection: { cards: [] },
    CollectionModel: { imageForCode: code => code },
    OPlayCardNames: require('../onepiece/card-names.js'),
    OPlayConverter: require('../onepiece/converter.js'),
  });
  context.window = context;
  for (const file of ['card-catalog.js', 'deck-app.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../onepiece', file), 'utf8'), context);
  }
  return { context, elements, stored, run: source => vm.runInContext(source, context) };
}

test('failed import keeps the previous deck state and reports a storage error', () => {
  const { context, elements, stored, run } = loadDeckApp();
  context.saveDeckState();
  const before = run('JSON.stringify(deckState)');
  const selected = elements.get('#deck-select').value;
  context.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
  elements.get('#deck-import-input').value = '4xOP01-015';
  context.importDeck({ preventDefault() {} });
  assert.equal(run('JSON.stringify(deckState)'), before, 'no phantom in-memory deck');
  assert.equal(stored.get('one-piece-decks-v1'), before);
  assert.equal(elements.get('#deck-select').value, selected);
  assert.equal(elements.get('#deck-import-dialog').closed, undefined);
  assert.equal(elements.get('#deck-import-error').hidden, false);
  assert.match(elements.get('#deck-import-error').textContent, /could not save/i);
  assert.doesNotMatch(elements.get('#deck-export-feedback').textContent, /Imported as/);
});

test('successful import persists the complete deck in one write', () => {
  const { context, elements, stored, run } = loadDeckApp();
  const writes = [];
  context.localStorage.setItem = (key, value) => { writes.push(JSON.parse(value)); stored.set(key, value); };
  elements.get('#deck-import-input').value = '4xOP01-015';
  context.importDeck({ preventDefault() {} });
  assert.equal(writes.length, 1, 'never persist an empty intermediate imported deck');
  assert.equal(writes[0].decks.length, 2);
  assert.equal(writes[0].decks[1].cards['OP01-015'], 4);
  assert.equal(stored.get('one-piece-decks-v1'), run('JSON.stringify(deckState)'));
  assert.equal(elements.get('#deck-import-dialog').closed, true);
  assert.match(elements.get('#deck-export-feedback').textContent, /Imported as/);
});

test('shopping export roundtrips equivalent duplicate product mappings', () => {
  const { context, run } = loadDeckApp();
  // Synthetic duplicate, not a claim that the real reprint has this product ID.
  run("deckCatalogById.get('OP01-024_r1').tcgplayerProductId = 453508");
  for (const id of ['OP01-024', 'OP01-024_r1']) {
    const entry = run(`makeTcgEntry(deckCatalogById.get('${id}'), 3)`);
    assert.equal(entry, '3-453508');
    const result = context.decodeImportedDeck(`https://www.tcgplayer.com/massentry?c=${entry}`);
    assert.equal(result.cards[0].code, 'OP01-024');
    assert.equal(result.cards[0].quantity, 3);
  }
});

test('an unverified reprint is excluded rather than retaining a stale product ID', () => {
  const { run } = loadDeckApp();
  assert.equal(run("makeTcgEntry(deckCatalogById.get('OP01-024_r1'), 3)"), '');
});

test('rejects product mappings shared by genuinely different card codes', () => {
  const { context, run } = loadDeckApp();
  run("deckCatalog.push({ ...deckCatalogById.get('OP01-015'), tcgplayerProductId: 453508 })");
  assert.throws(() => context.decodeImportedDeck('3-453508'), /Cannot resolve TCGplayer product 453508/);
});

for (const quantity of [1, 2]) {
  test(`imports compact ${quantity}x card list instead of decoding it as OPlay`, () => {
    const { context } = loadDeckApp();
    const result = context.decodeImportedDeck(`${quantity}xOP01-015`);
    assert.equal(result.cards[0].code, 'OP01-015');
    assert.equal(result.cards[0].quantity, quantity);
  });
}

test('imports a single-product shopping URL instead of decoding its quantity as OPlay', () => {
  const { context } = loadDeckApp();
  const result = context.decodeImportedDeck('https://www.tcgplayer.com/massentry?c=2-454533');
  assert.equal(result.cards[0].code, 'OP01-015');
  assert.equal(result.cards[0].quantity, 2);
});
