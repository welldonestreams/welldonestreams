const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const converter = require('../onepiece/converter.js');
const SAMPLE = '2gRCccAQGeAcGKAiFHCphbwu4YcMeGVDShtw34ccds0';

test('current One Piece route converts a full OPlay deck and URL', () => {
  for (const input of [SAMPLE, `https://oplaytcg.com/deck-builder?d=${SAMPLE}&s=copy`]) {
    const result = converter.convertDeckInput(input);
    assert.equal(result.totalCount, 51);
    assert.equal(result.deckCount, 50);
    assert.equal(result.isStandardSize, true);
    assert.match(result.text, /^1xOP17-039\n4xOP08-051\n/);
    assert.match(result.text, /4xOP17-118$/);
  }
});
test('current converter rejects corrupted checksums', () => {
  assert.throws(() => converter.convertDeckInput(SAMPLE.slice(0, -1) + 'A'), /damaged or incomplete/);
});
test('current converter preserves legacy duplicates through OPlay export', () => {
  const legacy = '1' + Buffer.from('OP01-001|2xOP01-002,2xOP01-002').toString('base64url');
  const result = converter.convertDeckInput(legacy);
  assert.equal(result.text, '1xOP01-001\n4xOP01-002');
  assert.equal(converter.toOptcgSim(converter.decodeDeckCode(converter.encodeDeckCode(result.decoded))), result.text);
});
test('current OPlay encoder round-trips full real decks', () => {
  for (const code of [SAMPLE, '2gSCkgASFxDiAQDiASCyhdwvYYcMeGVDOhow14bcN6HHDua']) {
    const result = converter.convertDeckInput(code);
    assert.equal(converter.toOptcgSim(converter.decodeDeckCode(converter.encodeDeckCode(result.decoded))), result.text);
  }
});
test('current Mass Entry formatter uses bundled product IDs and excludes unresolved cards', () => {
  const context = vm.createContext({});
  context.window = context;
  for (const filename of ['card-catalog.js', 'converter.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../onepiece', filename), 'utf8'), context);
  }
  const result = context.OPlayConverter.toTcgplayerMassEntry({leader: {code:'OP17-039',quantity:1},deck:[{code:'OP08-051',quantity:4},{code:'OP99-999',quantity:2}]});
  assert.equal(result.text, '1-712086||4-558079');
  assert.deepEqual(Array.from(result.unresolved), ['OP99-999']);
});
