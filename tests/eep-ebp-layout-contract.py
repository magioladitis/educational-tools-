"""Regression guard for the shared main landmark / page CSS collision."""
import re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/'eep-ebp.php').read_text(encoding='utf-8')
css=(root/'assets/eep-ebp.css').read_text(encoding='utf-8')
js=(root/'assets/eep-ebp.js').read_text(encoding='utf-8')
common=(root/'assets/common.js').read_text(encoding='utf-8')
assert re.search(r'<main\b[^>]*\bclass="[^"]*\beep-shell\b[^"]*"[^>]*\bid="main-content"',html)
assert 'eepApp' not in html+css+js
assert "main.id = 'main-content'" in common
assert 'document.querySelector(\'main.eep-shell\')' in js
assert "root.querySelectorAll('[data-n]')" in js
assert '#main-content.eep-shell .eep-layout{display:grid;' in css
assert '#main-content.eep-shell .eep-metrics{display:grid;' in css
assert '#main-content.eep-shell .eep-step{display:flex;' in css
assert '@media(max-width:760px)' in css and 'grid-template-columns:minmax(0,1fr)' in css
assert '@media print{body{background:#fff!important}body>*:not(#main-content.eep-shell)' in css
assert re.search(r"edu_asset_url\('assets/eep-ebp.css'\)",html)
assert re.search(r"edu_asset_url\('assets/eep-ebp.js'\)",html)
print('EEP–EBP shared landmark / CSS layout regression contract: PASS')
# Shared source card appears beneath both columns and inherits common appearance.
assert "sourceCardStart(array('title' => 'Πηγές / Νομική βάση'" in html
assert html.index('sourceCardStart(') > html.index('id="eepOwn"')
assert re.search(r'</section>\s*</div>\s*<\?php sourceCardStart',html)
assert 'sourceCardEnd();' in html
assert 'eep-legal-articles' in html
assert 'id="eepDeviation"' in html
assert '#main-content.eep-shell details{' not in css
assert '#main-content.eep-shell details summary{' not in css
print('EEP–EBP shared source card contract: PASS')
