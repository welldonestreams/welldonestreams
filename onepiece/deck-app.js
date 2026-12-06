const DECK_STORAGE_KEY = 'one-piece-decks-v1';
const DECK_PRICE_STORAGE_KEY = 'one-piece-market-prices-v1';
const deckCatalog = OnePieceCardCatalog.cards;
const deckCatalogById = new Map(deckCatalog.map((card) => [card.id, card]));
const deckCatalogByCode = new Map();
deckCatalog.forEach((card) => {
  const code = String(card.code || '').toUpperCase();
  if (!deckCatalogByCode.has(code)) deckCatalogByCode.set(code, []);
  deckCatalogByCode.get(code).push(card);
});

const deckSelect = document.querySelector('#deck-select');
const deckName = document.querySelector('#deck-name');
const deckSearch = document.querySelector('#deck-card-search');
const deckSetFilter = document.querySelector('#deck-set-filter');
const deckCardResults = document.querySelector('#deck-card-results');
const deckMainList = document.querySelector('#deck-main-list');
const deckImportDialog = document.querySelector('#deck-import-dialog');
const deckImportInput = document.querySelector('#deck-import-input');
const deckImportError = document.querySelector('#deck-import-error');
let visibleDeckCards = 48;
let deckState = loadDeckState();
let priceOverrides = loadPriceOverrides();

function normalizeDeckText(value) {
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function makeDeckId() {
  return `deck-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadDeckState() {
  try {
    const stored = JSON.parse(localStorage.getItem(DECK_STORAGE_KEY) || 'null');
    if (stored && Array.isArray(stored.decks) && stored.decks.length) {
      const decks = stored.decks.filter((deck) => deck && typeof deck.name === 'string' && deck.cards && typeof deck.cards === 'object');
      if (decks.length) return { decks, activeId: decks.some((deck) => deck.id === stored.activeId) ? stored.activeId : decks[0].id };
    }
  } catch (_) {
    // A damaged local copy should not prevent the deck editor from opening.
  }
  const deck = { id: makeDeckId(), name: 'New deck', leaderId: '', cards: {} };
  return { decks: [deck], activeId: deck.id };
}

function loadPriceOverrides() {
  try {
    const stored = JSON.parse(localStorage.getItem(DECK_PRICE_STORAGE_KEY) || 'null');
    return stored && stored.prices && typeof stored.prices === 'object' ? stored : { prices: {}, updatedOn: '' };
  } catch (_) {
    return { prices: {}, updatedOn: '' };
  }
}

function saveDeckState(nextState = deckState) {
  try {
    localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(nextState));
    deckState = nextState;
    document.querySelector('#deck-tab-total').textContent = deckState.decks.length;
    return true;
  } catch (_) {
    showDeckFeedback('This browser could not save the deck. Free some local storage and try again.');
    return false;
  }
}

function currentDeck() {
  return deckState.decks.find((deck) => deck.id === deckState.activeId) || deckState.decks[0];
}

function cardForDeckItem(id, code) {
  return deckCatalogById.get(id) || chooseCardVersion(code);
}

function chooseCardVersion(code) {
  const versions = deckCatalogByCode.get(String(code || '').toUpperCase()) || [];
  return versions.find((card) => !/parallel|alternate art|manga|serial/i.test(card.name)) || versions[0] || {
    id: String(code || '').toUpperCase(),
    code: String(code || '').toUpperCase(),
    name: OPlayCardNames[String(code || '').toUpperCase()] || String(code || '').toUpperCase(),
    setCode: '', setName: 'Unknown set', color: 'Unknown', type: 'Unknown', rarity: '',
    image: CollectionModel.imageForCode(code), marketPrice: null,
  };
}

function currentPrice(card) {
  const override = priceOverrides.prices[card.id];
  const value = override?.marketPrice ?? card.marketPrice;
  return value !== null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
}

function activeOwnedCounts() {
  const owned = new Map();
  const cards = typeof allCards === 'function' ? allCards() : OnePieceCollection.cards;
  cards.forEach((card) => {
    const code = String(card.code || '').toUpperCase();
    const quantity = Math.max(0, Number(card.quantity) || 0);
    if (code && quantity) owned.set(code, (owned.get(code) || 0) + quantity);
  });
  return owned;
}

function renderDeckSelector() {
  deckSelect.replaceChildren();
  deckState.decks.forEach((deck) => {
    const option = document.createElement('option');
    option.value = deck.id;
    option.textContent = deck.name || 'Untitled deck';
    deckSelect.append(option);
  });
  deckSelect.value = currentDeck().id;
  deckName.value = currentDeck().name || '';
  document.querySelector('#deck-tab-total').textContent = deckState.decks.length;
}

function setLabel(card) {
  return card.setName || card.setCode || 'One Piece';
}

function renderDeckCatalog() {
  const query = normalizeDeckText(deckSearch.value);
  const selectedSet = deckSetFilter.value;
  const matches = deckCatalog.filter((card) => {
    if (selectedSet !== 'All' && card.setCode !== selectedSet) return false;
    if (!query) return true;
    return normalizeDeckText(`${card.name} ${card.code} ${card.setName} ${card.type}`).includes(query);
  });
  document.querySelector('#deck-catalog-count').textContent = `${matches.length.toLocaleString()} printings`;
  const shown = matches.slice(0, visibleDeckCards);
  deckCardResults.replaceChildren();
  shown.forEach((card) => {
    const item = document.createElement('article');
    item.className = 'deck-catalog-card';
    const image = document.createElement('img');
    image.src = card.image || CollectionModel.imageForCode(card.code);
    image.alt = card.name;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => { item.classList.add('image-failed'); image.alt = `Artwork unavailable for ${card.name}`; }, { once: true });
    const details = document.createElement('div');
    details.className = 'deck-catalog-info';
    const title = document.createElement('strong');
    title.textContent = card.name;
    const code = document.createElement('span');
    code.textContent = `${card.code} · ${card.setCode || card.setName}`;
    const price = document.createElement('small');
    price.textContent = currentPrice(card) ? `$${currentPrice(card).toFixed(2)} market` : 'Price unavailable';
    details.append(title, code, price);
    const actions = document.createElement('div');
    actions.className = 'deck-catalog-actions';
    if (String(card.type).toLowerCase() === 'leader') {
      const leader = document.createElement('button');
      leader.type = 'button';
      leader.className = 'leader-pick';
      leader.textContent = 'Leader';
      leader.setAttribute('aria-label', `Use ${card.name} as leader`);
      leader.addEventListener('click', () => setDeckLeader(card));
      actions.append(leader);
    } else if (String(card.type).toUpperCase() !== 'DON!!') {
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'card-add';
      add.textContent = 'Add';
      add.addEventListener('click', () => addDeckCard(card));
      actions.append(add);
    }
    item.append(image, details, actions);
    deckCardResults.append(item);
  });
  const more = document.querySelector('#deck-load-more');
  more.hidden = matches.length <= shown.length;
}

function initializeDeckSets() {
  const sets = new Map();
  deckCatalog.forEach((card) => {
    if (card.setCode && !sets.has(card.setCode)) sets.set(card.setCode, card.setName || card.setCode);
  });
  [...sets].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).forEach(([code, name]) => {
    const option = document.createElement('option');
    option.value = code;
    option.textContent = `${code} · ${name}`;
    deckSetFilter.append(option);
  });
  document.querySelector('#deck-price-date').textContent = priceOverrides.updatedOn || OnePieceCardCatalog.updatedOn || 'unknown';
}

function setDeckLeader(card) {
  const deck = currentDeck();
  deck.leaderId = card.id;
  saveDeckState();
  renderDeckEditor();
  showDeckFeedback(`${card.name} set as leader.`);
}

function addDeckCard(card) {
  if (String(card.type).toUpperCase() === 'DON!!') {
    showDeckFeedback('DON!! designs are shown in the catalog, but they are not part of the 50-card deck list.');
    return;
  }
  if (String(card.type).toLowerCase() === 'leader') {
    setDeckLeader(card);
    return;
  }
  const deck = currentDeck();
  const key = card.id;
  deck.cards[key] = (Number(deck.cards[key]) || 0) + 1;
  saveDeckState();
  renderDeckEditor();
}

function changeDeckQuantity(id, delta) {
  const deck = currentDeck();
  const next = (Number(deck.cards[id]) || 0) + delta;
  if (next < 1) delete deck.cards[id];
  else deck.cards[id] = next;
  saveDeckState();
  renderDeckEditor();
}

function removeDeckLeader() {
  currentDeck().leaderId = '';
  saveDeckState();
  renderDeckEditor();
}

function makeDeckCardRow(card, quantity, ownedCount) {
  const row = document.createElement('article');
  row.className = 'deck-list-row';
  const image = document.createElement('img');
  image.src = card.image || CollectionModel.imageForCode(card.code);
  image.alt = card.name;
  image.loading = 'lazy';
  image.addEventListener('error', () => { image.alt = `Artwork unavailable for ${card.name}`; row.classList.add('image-failed'); }, { once: true });
  const info = document.createElement('div');
  info.className = 'deck-list-info';
  const title = document.createElement('strong');
  title.textContent = card.name;
  const code = document.createElement('span');
  code.textContent = `${card.code} · ${setLabel(card)}`;
  const owned = Math.min(quantity, ownedCount);
  const availability = document.createElement('small');
  availability.className = quantity > owned ? 'needs-card' : 'owned-card';
  availability.textContent = quantity > owned ? `Own ${owned} · need ${quantity - owned}` : `Own ${owned} · enough`;
  info.append(title, code, availability);
  const price = document.createElement('span');
  price.className = 'deck-row-price';
  price.textContent = currentPrice(card) ? `$${currentPrice(card).toFixed(2)}` : '—';
  const stepper = document.createElement('div');
  stepper.className = 'deck-stepper';
  const minus = document.createElement('button');
  minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', `Remove one ${card.name}`);
  minus.addEventListener('click', () => changeDeckQuantity(card.id, -1));
  const count = document.createElement('span'); count.textContent = quantity;
  const plus = document.createElement('button');
  plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', `Add one ${card.name}`);
  plus.addEventListener('click', () => changeDeckQuantity(card.id, 1));
  stepper.append(minus, count, plus);
  row.append(image, info, price, stepper);
  return row;
}

function renderDeckEditor() {
  const deck = currentDeck();
  if (!deck) return;
  if (deckSelect.value !== deck.id) deckSelect.value = deck.id;
  if (document.activeElement !== deckName) deckName.value = deck.name || '';
  const owned = activeOwnedCounts();
  const available = new Map(owned);
  const leader = deck.leaderId ? cardForDeckItem(deck.leaderId, deckCatalogById.get(deck.leaderId)?.code) : null;
  const leaderPanel = document.querySelector('#deck-leader-card');
  leaderPanel.replaceChildren();
  const leaderHint = document.querySelector('#deck-leader-hint');
  if (leader) {
    leaderHint.textContent = `${leader.code} · own ${owned.get(leader.code.toUpperCase()) || 0}`;
    const leaderImage = document.createElement('img');
    leaderImage.src = leader.image || CollectionModel.imageForCode(leader.code);
    leaderImage.alt = leader.name;
    const leaderText = document.createElement('strong'); leaderText.textContent = leader.name;
    const clear = document.createElement('button'); clear.type = 'button'; clear.textContent = 'Remove'; clear.addEventListener('click', removeDeckLeader);
    leaderPanel.append(leaderImage, leaderText, clear);
  } else {
    leaderHint.textContent = 'Choose a leader from the card library.';
  }

  deckMainList.replaceChildren();
  let total = 0;
  let ownedTotal = leader && (owned.get(leader.code.toUpperCase()) || 0) > 0 ? 1 : 0;
  let missing = leader && !(owned.get(leader.code.toUpperCase()) || 0) ? 1 : 0;
  let missingCost = leader && missing ? (currentPrice(leader) || 0) : 0;
  let unpriced = leader && missing && currentPrice(leader) === null ? 1 : 0;
  if (leader) available.set(leader.code.toUpperCase(), Math.max(0, (available.get(leader.code.toUpperCase()) || 0) - 1));
  const entries = Object.entries(deck.cards || {})
    .map(([id, quantity]) => ({ card: cardForDeckItem(id, id), quantity: Number(quantity) || 0 }))
    .filter((item) => item.quantity > 0)
    .sort((a, b) => a.card.code.localeCompare(b.card.code, undefined, { numeric: true }) || a.card.name.localeCompare(b.card.name));
  entries.forEach(({ card, quantity }) => {
    const key = String(card.code).toUpperCase();
    const ownedCount = available.get(key) || 0;
    available.set(key, Math.max(0, ownedCount - quantity));
    const needed = Math.max(0, quantity - ownedCount);
    total += quantity;
    ownedTotal += quantity - needed;
    missing += needed;
    missingCost += needed * (currentPrice(card) || 0);
    if (needed && currentPrice(card) === null) unpriced += needed;
    deckMainList.append(makeDeckCardRow(card, quantity, ownedCount));
  });
  document.querySelector('#deck-main-count').textContent = `${total} / 50`;
  document.querySelector('#deck-main-count').classList.toggle('over-limit', total > 50);
  document.querySelector('#deck-owned-count').textContent = ownedTotal;
  document.querySelector('#deck-missing-count').textContent = missing;
  document.querySelector('#deck-missing-cost').textContent = `$${missingCost.toFixed(2)}${unpriced ? ' + unknown' : ''}`;
  document.querySelector('#deck-entry-count').textContent = `${total} cards · ${entries.length} printings`;
  document.querySelector('#deck-empty').hidden = entries.length > 0;
  renderMassEntryLink(deck, entries, owned);
}

function makeTcgEntry(card, quantity) {
  return Number.isInteger(card.tcgplayerProductId) ? `${quantity}-${card.tcgplayerProductId}` : '';
}

function renderMassEntryLink(deck, entries, owned) {
  const available = new Map(owned);
  const missing = [];
  const items = [...entries];
  if (deck.leaderId) items.unshift({card: cardForDeckItem(deck.leaderId, deck.leaderId), quantity: 1});
  items.forEach(({card, quantity}) => {
    const code = String(card.code).toUpperCase();
    const count = available.get(code) || 0;
    const needed = Math.max(0, quantity - count);
    available.set(code, Math.max(0, count - quantity));
    if (needed) missing.push({card, quantity: needed});
  });
  const unresolved = missing.filter(({card}) => !Number.isInteger(card.tcgplayerProductId));
  const ready = missing.filter(({card}) => Number.isInteger(card.tcgplayerProductId));
  const text = ready.map(({card, quantity}) => makeTcgEntry(card, quantity)).join('||');
  const warning = document.querySelector('#deck-mass-entry-warning');
  warning.hidden = !unresolved.length;
  warning.textContent = unresolved.length ? `Not included in Mass Entry: ${unresolved.map(({card, quantity}) => `${quantity}x ${card.code} (${card.name})`).join('; ')}. No verified product ID for these printings. Search TCGplayer manually.` : '';
  const link = document.querySelector('#deck-mass-entry');
  const url = new URL('https://www.tcgplayer.com/massentry');
  url.searchParams.set('productline', 'One Piece Card Game');
  if (text) url.searchParams.set('c', text);
  link.href = url.href;
  link.classList.toggle('is-disabled', !text);
  link.setAttribute('aria-disabled', String(!text));
  link.textContent = text ? `Buy ${ready.reduce((sum, item) => sum + item.quantity, 0)} missing - TCGplayer` : missing.length ? 'Missing cards need product matching' : 'Nothing missing - TCGplayer';
}

function showDeckFeedback(message) {
  const feedback = document.querySelector('#deck-export-feedback');
  feedback.textContent = message;
  feedback.hidden = false;
  window.clearTimeout(showDeckFeedback.timeout);
  showDeckFeedback.timeout = window.setTimeout(() => { feedback.hidden = true; }, 3200);
}

async function copyDeckText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const temp = document.createElement('textarea');
    temp.value = text; temp.style.position = 'fixed'; temp.style.opacity = '0';
    document.body.append(temp); temp.select();
    const copied = document.execCommand('copy'); temp.remove();
    if (!copied) { showDeckFeedback('Clipboard access was blocked.'); return; }
  }
  showDeckFeedback(message);
}

function deckExportData() {
  const deck = currentDeck();
  const leader = deck.leaderId ? cardForDeckItem(deck.leaderId, deckCatalogById.get(deck.leaderId)?.code) : null;
  const cards = Object.entries(deck.cards || {}).map(([id, quantity]) => ({ card: cardForDeckItem(id, id), quantity: Number(quantity) || 0 })).filter((item) => item.quantity > 0);
  return { deck, leader, cards };
}

async function exportSim() {
  const { leader, cards } = deckExportData();
  const decoded = { leader: leader ? { code: leader.code, quantity: 1 } : null, deck: cards.map(({ card, quantity }) => ({ code: card.code, quantity })) };
  await copyDeckText(OPlayConverter.toOptcgSim(decoded), 'OPTCGSim list copied.');
}

async function exportOPlay() {
  const { leader, cards } = deckExportData();
  try {
    const code = OPlayConverter.encodeDeckCode({ leader: leader ? { code: leader.code, quantity: 1 } : null, deck: cards.map(({ card, quantity }) => ({ code: card.code, quantity })) });
    await copyDeckText(`https://oplaytcg.com/?d=${code}`, 'OPlay deck link copied.');
  } catch (error) {
    showDeckFeedback(error instanceof Error ? error.message : 'This deck could not be exported to OPlay.');
  }
}

function parseTcgNameLine(line) {
  const match = line.match(/^\s*(\d+)\s+(.+?)\s+\[([^\]]+)\](?:\s+(\d{1,3}))?\s*$/);
  if (!match) return null;
  const [, rawQuantity, rawName, rawSet, rawNumber] = match;
  const name = normalizeDeckText(rawName.replace(/\s*[-–—]\s*(?:OP|EB|ST|PRB)\d{2}-\d{3}.*$/i, '').replace(/\s*\((?:Reprint|Parallel|Alternate Art)\)$/i, ''));
  const set = normalizeDeckText(rawSet);
  const codeCandidates = [];
  deckCatalog.forEach((card) => {
    const simpleName = normalizeDeckText(card.name.replace(/\s*\((?:Reprint|Parallel|Alternate Art)\)$/i, '').replace(/\s*\(\d{3}\)$/i, ''));
    if (simpleName !== name) return;
    const cardSet = normalizeDeckText(card.setCode);
    const cardCode = String(card.code).toUpperCase();
    const codeSet = normalizeDeckText(cardCode.split('-')[0]);
    if (set && !cardSet.includes(set) && !set.includes(cardSet) && !codeSet.includes(set.replace(/\d{3}$/, ''))) return;
    if (rawNumber && !cardCode.endsWith(`-${rawNumber}`)) return;
    codeCandidates.push(card);
  });
  if (!codeCandidates.length) return { error: `Could not match “${rawName}” from ${rawSet}.` };
  codeCandidates.sort((a, b) => Number(/parallel|alternate art|manga|serial/i.test(a.name)) - Number(/parallel|alternate art|manga|serial/i.test(b.name)) || a.code.localeCompare(b.code));
  return { code: codeCandidates[0].code, id: codeCandidates[0].id, quantity: Number(rawQuantity) };
}

function parseDeckLines(text) {
  const deck = new Map();
  const add = (code, quantity, id = '') => {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 999) throw new Error('Card quantities must be whole numbers from 1 to 999.');
    const card = id ? cardForDeckItem(id, code) : chooseCardVersion(code);
    const key = card.id;
    deck.set(key, (deck.get(key) || 0) + quantity);
  };
  const lines = String(text || '').split(/\r?\n|\|\|/).map((line) => line.trim()).filter(Boolean);
  const errors = [];
  lines.forEach((line) => {
    if (/^(leader|deck|main deck|sideboard|name)\s*:/i.test(line)) return;
    const productLine = line.match(/^(\d+)-(\d+)$/);
    if (productLine) {
      const matches = deckCatalog.filter(card => card.tcgplayerProductId === Number(productLine[2]));
      const codes = new Set(matches.map(card => String(card.code).toUpperCase()));
      if (codes.size === 1 && Number(productLine[1]) > 0) {
        // Multiple catalog printings can represent the same market product.
        const card = matches.find(card => card.id === card.code) || matches[0];
        add(card.code, Number(productLine[1]), card.id);
      }
      else errors.push(`Cannot resolve TCGplayer product ${productLine[2]}.`);
      return;
    }
    const cardKaizoku = line.match(/^\s*(\d+)\s*x\s*([A-Z]{1,5}\d{0,3}-\d{1,4}[A-Z0-9_]*)\s*(?:@(\d+))?\s*$/i);
    const codeLine = line.match(/^\s*(\d+)\s*x?\s*([A-Z]{1,5}\d{0,3}-\d{1,4}[A-Z0-9_]*)\s*$/i);
    const trailingCode = line.match(/^\s*([A-Z]{1,5}\d{0,3}-\d{1,4}[A-Z0-9_]*)\s+(\d+)\s*$/i);
    const found = cardKaizoku || codeLine;
    if (found) {
      if (Number(found[1]) < 1) { errors.push('Card quantities must be positive.'); return; }
      const product = found[3] ? deckCatalog.find(card => card.tcgplayerProductId === Number(found[3]) && card.code === found[2].toUpperCase()) : null;
      if (found[3] && !product) { errors.push(`Cannot resolve printing ${found[2]}@${found[3]}.`); return; }
      add(found[2].toUpperCase(), Number(found[1]), product?.id);
      return;
    }
    if (trailingCode) {
      add(trailingCode[1].toUpperCase(), Number(trailingCode[2]));
      return;
    }
    const named = parseTcgNameLine(line);
    if (named && !named.error) { add(named.code, named.quantity, named.id); return; }
    errors.push(named?.error || `Could not read “${line}”.`);
  });
  return { cards: deck, errors };
}

function decodeImportedDeck(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) throw new Error('Paste a deck list, link, or code first.');
  let url = null;
  try { if (/^https?:\/\//i.test(raw)) url = new URL(raw); } catch (_) { /* Continue with pasted text. */ }
  if (url) {
    const oplay = url.searchParams.get('d');
    if (oplay) {
      const decoded = OPlayConverter.decodeDeckCode(OPlayConverter.extractDeckCode(raw));
      return { leaderId: '', explicitLeaderCode: decoded.leader?.code || '', cards: decoded.deck };
    }
    const kaizokuDeck = url.searchParams.get('deck');
    if (kaizokuDeck) return decodeImportedDeck(kaizokuDeck.replace(/\|/g, '\n'));
    const massEntry = url.searchParams.get('c');
    if (massEntry) return decodeImportedDeck(massEntry.replace(/\|\|/g, '\n'));
  }
  // Compact simulator lines and product entries overlap OPlay's alphabet.
  const isListEntry = /^\d+\s*x?\s*[A-Z]{1,5}\d{0,3}-\d{1,4}[A-Z0-9_]*$/i.test(raw) || /^\d+-\d+$/.test(raw);
  if (!isListEntry && /^[12][A-Za-z0-9_-]+$/.test(raw)) {
    const decoded = OPlayConverter.decodeDeckCode(raw);
    return { leaderId: '', explicitLeaderCode: decoded.leader?.code || '', cards: decoded.deck };
  }
  if (raw.includes('?d=') || raw.includes('&d=')) {
    const decoded = OPlayConverter.convertDeckInput(raw).decoded;
    return { leaderId: '', explicitLeaderCode: decoded.leader?.code || '', cards: decoded.deck };
  }
  const parsed = parseDeckLines(raw);
  if (parsed.errors.length) throw new Error(parsed.errors.join(' '));
  if (!parsed.cards.size) throw new Error(parsed.errors[0] || 'No cards were recognized in that list.');
  return { leaderId: '', explicitLeaderCode: '', cards: [...parsed.cards].map(([id, quantity]) => ({ id, code: cardForDeckItem(id, id).code, quantity })), errors: parsed.errors };
}

function createDeck(name = 'New deck') {
  const deck = { id: makeDeckId(), name, leaderId: '', cards: {} };
  deckState.decks.push(deck);
  deckState.activeId = deck.id;
  saveDeckState();
  renderDeckSelector();
  renderDeckEditor();
  return deck;
}

function importDeck(event) {
  event.preventDefault();
  deckImportError.hidden = true;
  try {
    const imported = decodeImportedDeck(deckImportInput.value);
    const deck = { id: makeDeckId(), name: 'Imported deck', leaderId: '', cards: {} };
    if (imported.explicitLeaderCode) {
      const leader = chooseCardVersion(imported.explicitLeaderCode);
      if (String(leader.type).toLowerCase() === 'leader') deck.leaderId = leader.id;
    }
    imported.cards.forEach((item) => {
      const card = item.id ? cardForDeckItem(item.id, item.code) : chooseCardVersion(item.code);
      if (String(card.type).toLowerCase() === 'leader' && item.quantity === 1 && !deck.leaderId) deck.leaderId = card.id;
      else if (String(card.type).toUpperCase() !== 'DON!!') deck.cards[card.id] = (Number(deck.cards[card.id]) || 0) + item.quantity;
    });
    const nextState = { decks: [...deckState.decks, deck], activeId: deck.id };
    if (!saveDeckState(nextState)) {
      throw new Error('This browser could not save the deck. Free some local storage and try again.');
    }
    renderDeckSelector();
    renderDeckEditor();
    deckImportDialog.close();
    const warning = imported.errors?.length
      ? ` ${imported.errors.length} line${imported.errors.length === 1 ? '' : 's'} could not be matched; review the list.`
      : '';
    showDeckFeedback(`Imported as a new deck. Your collection was not changed.${warning}`);
  } catch (error) {
    deckImportError.textContent = error instanceof Error ? error.message : 'That deck could not be imported.';
    deckImportError.hidden = false;
  }
}

async function refreshDeckPrices() {
  const button = document.querySelector('#deck-price-refresh');
  const status = document.querySelector('#deck-price-status');
  button.disabled = true;
  status.textContent = 'Refreshing daily market prices…';
  try {
    const endpoints = ['allSetCards', 'allSTCards', 'allDonCards'];
    const responses = await Promise.all(endpoints.map((endpoint) => fetch(`https://optcgapi.com/api/${endpoint}/`, { cache: 'no-store' }).then((response) => {
      if (!response.ok) throw new Error(`Price data request failed (${response.status}).`);
      return response.json();
    })));
    const prices = {};
    const byImage = new Map(deckCatalog.map((card) => [card.image, card.id]));
    let latest = '';
    responses.flat().forEach((row) => {
      if (row.card_image && byImage.has(row.card_image) && row.market_price !== null && row.market_price !== '') {
        prices[byImage.get(row.card_image)] = { marketPrice: Number(row.market_price), priceDate: row.date_scraped || '' };
      }
      if (row.date_scraped && row.date_scraped > latest) latest = row.date_scraped;
    });
    priceOverrides = { prices, updatedOn: latest || OnePieceCardCatalog.updatedOn };
    localStorage.setItem(DECK_PRICE_STORAGE_KEY, JSON.stringify(priceOverrides));
    status.textContent = `Updated from market data · ${priceOverrides.updatedOn}`;
    renderDeckCatalog();
    renderDeckEditor();
  } catch (error) {
    status.textContent = 'Refresh failed; showing the saved snapshot.';
    showDeckFeedback(error instanceof Error ? error.message : 'Could not refresh market prices.');
  } finally {
    button.disabled = false;
  }
}

deckSelect.addEventListener('change', () => {
  deckState.activeId = deckSelect.value;
  saveDeckState();
  renderDeckSelector();
  renderDeckEditor();
});
deckName.addEventListener('input', () => {
  currentDeck().name = deckName.value.trim() || 'Untitled deck';
  saveDeckState();
  const option = [...deckSelect.options].find(option => option.value === currentDeck().id);
  if (option) option.textContent = currentDeck().name;
  deckSelect.value = currentDeck().id;
});
deckSearch.addEventListener('input', () => { visibleDeckCards = 48; renderDeckCatalog(); });
deckSetFilter.addEventListener('change', () => { visibleDeckCards = 48; renderDeckCatalog(); });
document.querySelector('#deck-load-more').addEventListener('click', () => { visibleDeckCards += 48; renderDeckCatalog(); });
document.querySelector('#deck-new').addEventListener('click', () => createDeck(`New deck ${deckState.decks.length + 1}`));
document.querySelector('#deck-delete').addEventListener('click', () => {
  if (!window.confirm('Delete this saved deck?')) return;
  if (deckState.decks.length === 1) {
    const deck = currentDeck();
    deck.name = 'New deck'; deck.leaderId = ''; deck.cards = {};
  } else deckState.decks = deckState.decks.filter((deck) => deck.id !== deckState.activeId);
  deckState.activeId = deckState.decks[0].id;
  saveDeckState(); renderDeckSelector(); renderDeckEditor();
});
document.querySelector('#deck-import-open').addEventListener('click', () => {
  deckImportInput.value = ''; deckImportError.hidden = true;
  if (typeof deckImportDialog.showModal === 'function') deckImportDialog.showModal();
  else deckImportDialog.setAttribute('open', '');
});
document.querySelector('#deck-import-close').addEventListener('click', () => deckImportDialog.close());
document.querySelector('#deck-import-form').addEventListener('submit', importDeck);
document.querySelector('#deck-import-paste').addEventListener('click', async () => {
  try { deckImportInput.value = await navigator.clipboard.readText(); }
  catch (_) { deckImportInput.focus(); deckImportError.textContent = 'Clipboard access was blocked. Paste into the box instead.'; deckImportError.hidden = false; }
});
document.querySelector('#deck-export-sim').addEventListener('click', exportSim);
document.querySelector('#deck-export-oplay').addEventListener('click', exportOPlay);
document.querySelector('#deck-price-refresh').addEventListener('click', refreshDeckPrices);
document.querySelector('#deck-mass-entry').addEventListener('click', (event) => {
  if (event.currentTarget.getAttribute('aria-disabled') === 'true') event.preventDefault();
});

initializeDeckSets();
renderDeckSelector();
renderDeckCatalog();
renderDeckEditor();

window.cardLabDeckReady = true;
