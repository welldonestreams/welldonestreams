// Run with Playwright installed and CARD_LAB_URL pointing at a local test server.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CARD_LAB_BROWSER || undefined});
 const page=await browser.newPage({ignoreHTTPSErrors:true,viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.CARD_LAB_URL || 'http://127.0.0.1:8765/site/onepiece/');
 await page.waitForFunction(()=>window.cardLabDeckReady);
 assert.equal(await page.locator('#collection-total').textContent(),'697');
 await page.locator('[data-view="deck"]').click();
 const result=await page.evaluate(()=>{
  const pairs='OP17-039 OP08-051 OP17-045 OP17-055 OP17-056 OP17-052 OP17-054 OP17-044 OP17-042 OP17-046 OP17-049 OP17-040 OP17-048 OP17-118'.split(' ');
  const quantities=[1,4,4,4,4,4,4,3,3,4,4,4,4,4];
  const lines=pairs.map((c,i)=>`${quantities[i]}x${c}`).join('\n');
  const decoded=decodeImportedDeck(lines);
  const shopping=pairs.map((c,i)=>makeTcgEntry(chooseCardVersion(c),quantities[i])).join('||');
  const reverse=decodeImportedDeck('https://www.tcgplayer.com/massentry?c='+encodeURIComponent(shopping));
  const deck=currentDeck();deck.leaderId='OP17-039';deck.cards={'OP18-046':4,'OP18-046_p1':4};
  renderDeckEditor();renderMassEntryLink(deck,[{card:chooseCardVersion('OP18-046'),quantity:4},{card:deckCatalogById.get('OP18-046_p1'),quantity:4}],new Map([['OP18-046',4],['OP17-039',1]]));
  const missingLink=document.querySelector('#deck-mass-entry').href;
  const sample=OPlayConverter.convertDeckInput(SAMPLE_CODE).decoded;
  const roundtrip=OPlayConverter.decodeDeckCode(OPlayConverter.encodeDeckCode(sample));
  let rejects=false;try{decodeImportedDeck('4xOP18-046\nBAD LINE')}catch{rejects=true}
  return {shopping,decoded:decoded.cards.length,reverse:reverse.cards.length,missingLink,rejects,roundtrip:OPlayConverter.toOptcgSim(roundtrip)===OPlayConverter.toOptcgSim(sample)};
 });
 assert.equal(result.shopping,'1-712086||4-558079||4-712616||4-712623||4-712624||4-712621||4-712089||3-712615||3-712613||4-710541||4-712088||4-712031||4-710542||4-709836');
 assert.equal(result.reverse,14);assert(result.roundtrip);assert(result.rejects);
 assert.equal(new URL(result.missingLink).searchParams.get('c'),'4-733607');
 await page.route('https://optcgapi.com/api/**',route=>route.fulfill({json:[{card_image:'https://optcgapi.com/media/static/Card_Images/OP18-046_YxPVwzV.jpg',market_price:3.25,date_scraped:'2026-12-05'}]}));
 await page.locator('#deck-price-refresh').click();
 await page.waitForFunction(()=>document.querySelector('#deck-price-status').textContent.startsWith('Updated'));
 await page.locator('#deck-name').fill('Rocks upgrade');
 await page.setViewportSize({width:390,height:844});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile deck overflows');
 await page.locator('[data-view="collection"]').click();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile collection overflows');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({passed:true,...result,errors}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});


