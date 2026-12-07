const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const model = require('../onepiece/collection-model.js');
const source = (name) => fs.readFileSync(path.join(__dirname, '../onepiece', name), 'utf8');
const data = { window: {} };
vm.createContext(data);
vm.runInContext(source('collection-data.js'), data);
vm.runInContext(source('card-catalog.js'), data);
const baseline = JSON.parse(JSON.stringify(data.window.OnePieceCollection.cards));
const catalog = JSON.parse(JSON.stringify(data.window.OnePieceCardCatalog.cards));

function appContext(saved = {}) {
  const nodes = new Map();
  const element = (tag) => ({
    tag, children: [], dataset: {}, attributes: {},
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener() {},
  });
  const context = {
    window: { OnePieceCardCatalog: { cards: catalog } },
    document: {
      querySelector(selector) { if (!nodes.has(selector)) nodes.set(selector, element('div')); return nodes.get(selector); },
      createElement: element,
    },
    localStorage: { getItem(key) { return saved[key] || null; } },
    CollectionModel: model, OnePieceCollection: { cards: baseline }, OPlayCardNames: {},
  };
  vm.createContext(context);
  // Load actual application functions without the unrelated startup/event wiring.
  vm.runInContext(source('collection-app.js').split("\ndocument.querySelectorAll('[data-view]').forEach")[0], context);
  return context;
}

function textOf(node) {
  return [node.textContent || '', node.innerHTML || '', ...(node.children || []).map(textOf)].join(' ');
}

test('unconfirmed holding is explicitly labeled in the collection tile and details, not depicted as DON', () => {
  const context = appContext();
  const card = model.mergeCards(baseline, [{ code: 'OP18-048', quantity: 1 }]).at(-1);
  const tile = context.makeCard(card);
  assert.match(textOf(tile), /Unconfirmed printing/);
  assert.doesNotMatch(textOf(tile), /DON!!/);
  assert.match(tile.attributes['aria-label'], /Unconfirmed printing/);
  context.openCardDetails(card);
  const detail = context.document.querySelector('#card-dialog-body');
  assert.match(textOf(detail), /Unconfirmed printing/);
  assert.doesNotMatch(textOf(detail), /DON!!/);
});

test('new code import uses catalog identity metadata and the existing set key without claiming a printing', () => {
  const cards = model.mergeCards(baseline, [{ code: 'OP01-015', quantity: 1 }], {}, catalog);
  const card = cards.at(-1);
  assert.equal(card.name, 'Tony Tony.Chopper');
  assert.equal(card.color, 'Red');
  assert.equal(card.type, 'Character');
  assert.equal(card.setName, 'Romance Dawn');
  assert.equal(card.setCode, 'romance-dawn');
  assert.equal(card.setDisplayCode, 'OP01');
  assert.equal(card.printingStatus, 'unconfirmed');
  assert.equal(card.image, '');
  assert.equal(card.tcgplayerProductId, undefined);
  assert.equal(card.marketPrice, undefined);
  assert.equal(model.filterCards(cards, { set: 'romance-dawn', color: 'Red' }).some((entry) => entry.id === card.id), true);
  const existing = [{ code: 'OP01-001', name: 'Leader', quantity: 1, setName: 'Romance Dawn', setCode: 'legacy-romance-key', setDisplayCode: 'OP01' }];
  assert.equal(model.mergeCards(existing, [{ code: 'OP01-015', quantity: 1 }], {}, catalog).at(-1).setCode, 'legacy-romance-key');
});

test('application supplies catalog metadata when replaying existing saved imports and preserves custom saves', () => {
  const custom = { id: 'custom-old', name: 'My card', quantity: 2, code: 'CUSTOM' };
  const context = appContext({
    'one-piece-collection-imports-v2': JSON.stringify([{ id: 'old', entries: [{ code: 'OP01-015', quantity: 1 }, { code: 'OP18-048', quantity: 1 }] }]),
    'one-piece-custom-cards-v1': JSON.stringify([custom]),
  });
  const cards = context.allCards();
  assert.equal(cards.find((card) => card.code === 'OP01-015').color, 'Red');
  assert.deepEqual(JSON.parse(JSON.stringify(cards.at(-1))), custom);
  assert.equal(model.summarize(cards).total, 701);
  assert.equal(cards.find((card) => card.id === 'collectr-145').quantity, 1);
});

test('code-only import preserves verified printings and counts a separate unconfirmed holding', () => {
  const before = JSON.stringify(baseline);
  const entries = model.parseImport('1 OP18-048\n2 OP18-048').entries;
  const merged = model.mergeCards(baseline, entries);
  assert.deepEqual(merged.filter((card) => card.id?.startsWith('collectr-')), baseline);
  const imported = merged.filter((card) => card.addedBy === 'scan-import');
  assert.equal(imported.length, 1);
  assert.equal(imported[0].quantity, 3);
  assert.equal(imported[0].printingStatus, 'unconfirmed');
  assert.equal(imported[0].variance, 'Unconfirmed printing');
  assert.equal(imported[0].image, '');
  assert.equal(imported[0].setCode, 'the-dominance-of-god');
  assert.equal(merged.filter((card) => card.code === 'OP18-048').reduce((n, card) => n + card.quantity, 0), 8);
  assert.equal(model.summarize(merged).total, 700);
  assert.equal(model.summarize(baseline).total, 697);
  assert.equal(JSON.stringify(baseline), before);
  assert.deepEqual(model.mergeCards(baseline, []), baseline);
});
