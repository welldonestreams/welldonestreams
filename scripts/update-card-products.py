"""Attach exact TCGplayer product identities; never guess an ambiguous printing.

Run from the repository root. Public catalog responses are cached outside Git.
"""
import concurrent.futures
import json
import pathlib
import re
import shutil
import subprocess
import tempfile
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
CACHE = pathlib.Path(tempfile.gettempdir()) / 'welldone-tcg-products'
CACHE.mkdir(exist_ok=True)

def fetch(route):
    path = CACHE / (route.replace('/', '-') + '.json')
    if not path.exists():
        curl = shutil.which('curl.exe') or shutil.which('curl')
        if not curl:
            raise RuntimeError('Install curl before updating product mappings.')
        # A failed/partial download must not become the next run's source cache.
        with tempfile.NamedTemporaryFile(dir=CACHE, suffix='.json', delete=False) as handle:
            download = pathlib.Path(handle.name)
        try:
            subprocess.run([curl, '--fail', '--silent', '--show-error', '--location',
                            '--max-time', '45', '--retry', '2',
                            'https://tcgcsv.com/tcgplayer/68/' + route, '-o', str(download)], check=True)
            payload = json.loads(download.read_text(encoding='utf-8'))
            if not isinstance(payload.get('results'), list):
                raise ValueError('Product source returned no results list.')
            download.replace(path)
        finally:
            download.unlink(missing_ok=True)
    return json.loads(path.read_text(encoding='utf-8'))['results']

def norm(value):
    value = unicodedata.normalize('NFKD', value).lower().replace('&', 'and')
    value = re.sub(r'\(\d{3}\)', '', value)
    return re.sub('[^a-z0-9]', '', value)

def main():
    groups = fetch('groups')
    products = []
    def group_products(group):
        rows = fetch(str(group['groupId']) + '/products')
        for row in rows:
            row['groupName'] = group['name']
        return rows
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for rows in pool.map(group_products, groups):
            products.extend(rows)
    by_code = {}
    for row in products:
        number = next((v['value'] for v in row.get('extendedData', []) if v['name'] == 'Number'), '')
        for code in re.findall(r'(?:OP|EB|ST|PRB)\d{2}-\d{3}|P-\d{3}', number.upper()):
            by_code.setdefault(code, []).append(row)
    path = ROOT / 'onepiece/card-catalog.js'
    source = path.read_text(encoding='utf-8')
    data = json.loads(source[source.index('{'):].rstrip(';\n'))
    # Never let IDs from an older snapshot masquerade as verified mappings.
    for card in data['cards']:
        card.pop('tcgplayerProductId', None)
    matched = 0
    for card in data['cards']:
        candidates = [p for p in by_code.get(card['code'], []) if norm(p['name']) == norm(card['name'])]
        set_code = re.sub('[^A-Z0-9]', '', card['setCode'].upper())
        exact_set = [p for p in candidates if re.sub('[^A-Z0-9]', '', p['groupName'].split(':')[0].upper()) == set_code
                     or (set_code in ('OP14', 'OP15') and re.sub('[^A-Z0-9]', '', p['groupName'].split(':')[0].upper()) == set_code + 'EB04')]
        candidates = exact_set
        if len(candidates) == 1:
            card['tcgplayerProductId'] = candidates[0]['productId']
            matched += 1
    # Owner-supplied product URL/list pair, verified against public product IDs.
    confirmed = dict(zip('OP17-039 OP08-051 OP17-045 OP17-055 OP17-056 OP17-052 OP17-054 OP17-044 OP17-042 OP17-046 OP17-049 OP17-040 OP17-048 OP17-118'.split(),
                         [712086,558079,712616,712623,712624,712621,712089,712615,712613,710541,712088,712031,710542,709836]))
    by_product = {p['productId']: p for p in products}
    owner_only = 0
    for card in data['cards']:
        if card['id'] in confirmed:
            product = by_product[confirmed[card['id']]]
            assert any(v['name'] == 'Number' and card['code'] in v['value'] for v in product['extendedData'])
            assert norm(product['name']) == norm(card['name'])
            if not isinstance(card.get('tcgplayerProductId'), int):
                owner_only += 1
            card['tcgplayerProductId'] = product['productId']
    total_mapped = sum(isinstance(card.get('tcgplayerProductId'), int) for card in data['cards'])
    data['productSource'] = 'TCGCSV exact code/name/set matches plus owner-confirmed product IDs'
    path.write_text('window.OnePieceCardCatalog = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'Exact code/name/set matches: {matched}; owner-confirmed additions: {owner_only}; verified total: {total_mapped}/{len(data["cards"])}')

if __name__ == '__main__':
    main()
