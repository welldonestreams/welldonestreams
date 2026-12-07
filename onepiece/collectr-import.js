(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CollectrImport = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const norm = value => String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
  const codePattern = /^(?:(?:OP|ST|EB|PRB)\d{2}-\d{3}|P-\d{3})$/;
  // Keep artwork qualifiers and finish intact. A playable code is not a printing.
  const key = card => JSON.stringify([card.code, card.setName, card.name, card.variance].map(norm));

  function csv(text) {
    const rows = []; let row = [], field = '', quoted = false, closed = false;
    text = String(text).replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') { quoted = false; closed = true; }
        else field += c;
      } else if (c === ',' || c === '\n' || c === '\r') {
        row.push(field); field = ''; closed = false;
        if (c !== ',') {
          if (row.some(v => v.trim())) rows.push(row);
          row = [];
          if (c === '\r' && text[i + 1] === '\n') i++;
        }
      } else if (c === '"' && !field && !closed) quoted = true;
      else {
        if (closed || c === '"') throw new Error('Malformed CSV quoting. Export the file again from Collectr.');
        field += c;
      }
    }
    if (quoted) throw new Error('The CSV ends inside a quoted field.');
    row.push(field);
    if (row.some(v => v.trim())) rows.push(row);
    return rows;
  }

  function parse(text) {
    const rows = csv(text);
    const headers = (rows.shift() || []).map(norm);
    const required = ['category', 'set', 'product name', 'card number', 'variance', 'quantity'];
    if (new Set(headers).size !== headers.length || required.some(h => !headers.includes(h))) {
      throw new Error('Use a Collectr CSV export with Category, Set, Product Name, Card Number, Variance, and Quantity columns.');
    }
    const entries = [], review = []; let skipped = 0;
    rows.forEach((row, index) => {
      const line = index + 2;
      const get = name => (row[headers.indexOf(name)] || '').trim();
      if (row.length !== headers.length) throw new Error(`CSV row ${line} has the wrong number of columns.`);
      if (norm(get('category')) !== 'one piece' || ['true', 'yes', '1'].includes(norm(get('watchlist')))) { skipped++; return; }
      const card = { code: get('card number').toUpperCase(), setName: get('set'), name: get('product name'), variance: get('variance') };
      const raw = get('quantity'), quantity = Number(raw);
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(quantity) || quantity > 100000) throw new Error(`CSV row ${line} has an invalid quantity.`);
      if (!quantity) { skipped++; return; }
      const grade = norm(get('grade')), condition = norm(get('card condition'));
      if ((grade && grade !== 'ungraded') || (condition && condition !== 'near mint')) {
        review.push({ ...card, quantity, line, reason: 'Graded or non-Near Mint card: compare condition manually.' }); return;
      }
      if (!card.name || !card.setName || !card.variance) {
        review.push({ ...card, quantity, line, reason: 'Missing printing details.' }); return;
      }
      entries.push({ ...card, quantity, line });
    });
    return { entries, review, skipped };
  }

  function preview(parsed, holdings, catalog = []) {
    const groups = new Map(), review = [...parsed.review], changes = [], unchanged = [];
    parsed.entries.forEach(entry => {
      const id = key(entry), previous = groups.get(id);
      if (previous) previous.quantity += entry.quantity;
      else groups.set(id, { ...entry });
    });
    for (const [id, entry] of groups) {
      const exact = holdings.filter(card => card.printingStatus !== 'unconfirmed' && key(card) === id);
      const current = exact.reduce((sum, card) => sum + Number(card.quantity || 0), 0);
      const delta = Math.max(0, entry.quantity - current);
      if (!delta) { unchanged.push({ ...entry, current }); continue; }
      const catalogMatches = catalog.filter(c => c.code === entry.code && norm(c.name) === norm(entry.name) && norm(c.setName) === norm(entry.setName));
      const renamed = !exact.length && catalogMatches.length !== 1 && holdings.some(c => c.code === entry.code && norm(c.setName) === norm(entry.setName) && norm(c.variance) === norm(entry.variance));
      // Unidentified copies might be the same physical cards. Never count them twice.
      const uncertain = holdings.some(card => Number(card.quantity) > 0 &&
        ((entry.code && card.code === entry.code && card.printingStatus === 'unconfirmed') ||
         (!card.code && norm(card.name) === norm(entry.name) && norm(card.setName) === norm(entry.setName))));
      if (uncertain || renamed || (!exact.length && (!codePattern.test(entry.code) || !catalog.some(c => c.code === entry.code)))) {
        review.push({ ...entry, reason: uncertain ? 'May overlap an unidentified owned card. Resolve its printing before importing.' : renamed ? 'Similar owned printing has a different name. Verify whether this is a rename or a different artwork.' : 'Card identity is not in the catalog; verify it manually.' }); continue;
      }
      // New export printings retain their original identity. Do not borrow another artwork or price.
      const metadata = exact[0] || catalog.find(c => c.code === entry.code) || {};
      const card = { code: entry.code, name: entry.name, setName: entry.setName, variance: entry.variance,
        color: metadata.color || 'Unknown', type: metadata.type || 'Unknown', rarity: metadata.rarity || '',
        setCode: exact[0]?.setCode || norm(entry.setName).replace(/[^a-z0-9]+/g, '-'),
        setDisplayCode: exact[0]?.setDisplayCode || entry.code.split('-')[0],
        image: exact[0]?.image || (catalogMatches.length === 1 ? catalogMatches[0].image : '') || '', addedBy: 'collectr-csv' };
      changes.push({ key: id, card, current, target: entry.quantity, delta });
    }
    return { changes, review, unchanged, skipped: parsed.skipped, added: changes.reduce((n, c) => n + c.delta, 0) };
  }

  function apply(holdings, batches) {
    const cards = holdings.map(c => ({ ...c }));
    for (const batch of batches) for (const change of batch.changes || []) {
      if (!change.card || !Number.isSafeInteger(change.target) || change.target <= 0) continue;
      const id = key(change.card);
      const matches = cards.filter(c => c.printingStatus !== 'unconfirmed' && key(c) === id);
      const current = matches.reduce((n, c) => n + Number(c.quantity || 0), 0);
      const delta = Math.max(0, change.target - current);
      if (!delta) continue;
      if (matches.length) matches[0].quantity += delta;
      else cards.push({ ...change.card, id: `csv-${id}`, quantity: delta });
    }
    return cards;
  }
  return { parse, preview, apply, key };
});
