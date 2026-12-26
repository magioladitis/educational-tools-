from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
page = (root / 'ypologismos-morion-apospasis-exoteriko.php').read_text()
faq = page.split('id="stipendComparison"', 1)[1].split('calculatorDisclosureEnd();', 1)[0]
assert 'calculatorDisclosureStart(array(' in faq
assert "'open' => false" in faq
assert 'επιπλέον των τακτικών αποδοχών' in faq
for text in ['1ο–3ο έτος', '4ο–5ο έτος', '6ο έτος', 'χωρίς επιμίσθιο', '5291/2026', '6292/16.10.2026']:
    assert text in faq, text
assert 'https://api.et.gr/apiFEK/1/2026/49/pdf#page=49' in page
assert page.count('calculatorDisclosureStart(') == page.count('calculatorDisclosureEnd(')
assert re.search(r"EDU_TOOLS_VERSION = '3\.23\.\d+'", (root / 'version.js').read_text())
assert "'3.23.6'=>" in (root / 'ekdoseis.php').read_text()
print('PASS: stipend FAQ, legal references and release version')
