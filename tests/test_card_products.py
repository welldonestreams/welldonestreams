"""Offline checks for destructive-to-stale-only catalog reconciliation."""
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('products', Path(__file__).parents[1] / 'scripts/update-card-products.py')
products = importlib.util.module_from_spec(spec)
spec.loader.exec_module(products)

class ProductReconciliationTests(unittest.TestCase):
    def test_stale_ids_removed_and_ambiguous_matches_remain_unmapped(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'onepiece').mkdir()
            target = root / 'onepiece/card-catalog.js'
            cards = [{'id': code, 'code': code, 'name': name, 'setCode': 'OP-01', 'tcgplayerProductId': 999}
                     for code, name in [('OP01-001', 'Exact'), ('OP01-002', 'Missing'), ('OP01-003', 'Ambiguous')]]
            target.write_text('window.OnePieceCardCatalog = ' + json.dumps({'cards': cards}) + ';\n', encoding='utf-8')
            rows = [{'productId': pid, 'name': name, 'extendedData': [{'name': 'Number', 'value': code}]}
                    for pid, code, name in [(1, 'OP01-001', 'Exact'), (2, 'OP01-003', 'Ambiguous'), (3, 'OP01-003', 'Ambiguous')]]
            def fetch(route):
                return [{'groupId': 1, 'name': 'OP01: Romance Dawn'}] if route == 'groups' else rows
            with patch.object(products, 'ROOT', root), patch.object(products, 'fetch', fetch), contextlib.redirect_stdout(io.StringIO()):
                products.main()
            result = json.loads(target.read_text().split(' = ', 1)[1].rstrip(';\n'))['cards']
            self.assertEqual(result[0]['tcgplayerProductId'], 1)
            self.assertNotIn('tcgplayerProductId', result[1])
            self.assertNotIn('tcgplayerProductId', result[2])
            self.assertEqual([c['code'] for c in result], [c['code'] for c in cards])

    def test_bad_download_does_not_poison_cache(self):
        with tempfile.TemporaryDirectory() as directory:
            cache = Path(directory)
            def bad_download(command, **kwargs):
                Path(command[-1]).write_text('{incomplete')
            with patch.object(products, 'CACHE', cache), patch.object(products.shutil, 'which', return_value='curl'), patch.object(products.subprocess, 'run', bad_download):
                with self.assertRaises(json.JSONDecodeError):
                    products.fetch('groups')
            self.assertEqual(list(cache.iterdir()), [])

if __name__ == '__main__':
    unittest.main()
