#!/usr/bin/env python3
"""Static/data regression for the targeted article 108 update; PHP 7.4 runtime optional."""
from pathlib import Path
import re, shutil, subprocess, json
R=Path(__file__).resolve().parents[1]
def read(f): return (R/f).read_text()
def cards(f):
 return dict(re.findall(r"^        array\(\n            'id' => '([^']+)',([\s\S]*?)^        \),",read(f),re.M))
p=cards('includes/permanent-leaves-data.php'); s=cards('includes/substitute-leaves-data.php')
assert len(p)==37 and len(s)==25, (len(p),len(s))
for id in ['anef-apodoxon-anatrofi','trimini-anatrofis','enneamini-anatrofis','meiwmeno-anatrofis']:
 b=p[id]; assert all(x in b for x in ('3Α','πριν από τον διορισμό','ίδιο τέκνο','67% και άνω','τρίτεκνους ή πολύτεκνους','18/09/2026','n5371_2026_art108','n5371_2026_effective'))
for id in ['enneamini-anatrofis','meiwmeno-anatrofis']:
 assert all(x in p[id] for x in ('κοινή δήλωση','ιδιωτικό τομέα','αγρότισσα','ειδική παροχή προστασίας μητρότητας','δεν δημιουργεί δύο αυτοτελή εννεάμηνα'))
assert "'duration' => '9 μήνες'" in p['enneamini-anatrofis']
assert "'base' => 2" in p['meiwmeno-anatrofis'] and 'την εβδομάδα' in p['meiwmeno-anatrofis']
for b in (p['sxoliki-epidosi'],s['sxoliki-epidosi']):
 assert all(x in b for x in ('ΚΕ.Δ.Α.Σ.Υ.','67% και άνω','δεν καθορίζει αυτοτελές πρόσθετο πλήθος ημερών',"'base' => 4","'two_plus_children' => 5","'different_education_level_bonus' => 1",'n5371_2026_art108'))
assert "'proportional' => false" in p['sxoliki-epidosi'] and "'proportional' => true" in s['sxoliki-epidosi']
assert 'αναλογική παραπομπή' in s['sxoliki-epidosi'] and 'χρήζει υπηρεσιακής επιβεβαίωσης' in s['sxoliki-epidosi']
assert 'school_extended_108_idox_review' in s['sxoliki-epidosi'] and 'school_extended_108' in p['sxoliki-epidosi']
assert '3 μήνες και 15 ημέρες' in s['anatrofis'] and 'δεν μετατρέπει' in s['anatrofis']
assert 'n5371_2026_art108' in read('includes/leave-guide-sources.php') and '176 παρ. 8' in read('includes/leave-guide-sources.php')
assert '3.23.13' in read('version.js') and '3.23.13' in read('ekdoseis.php')
for f in ('adeies-ekpaideutikon.php','adeies-monimon.php','adeies-anapliroton.php','adeies-sygkrisi.php'):
 assert '18/09/2026' in read(f) and '108' in read(f)
# No new duration or card identities: verify structured comparison keys and resolved sources under PHP if available.
if shutil.which('php'):
 for f in ('includes/permanent-leaves-data.php','includes/substitute-leaves-data.php','includes/leave-guide-sources.php','includes/leave-comparison-map.php','includes/legal-audit.php','adeies-ekpaideutikon.php','adeies-monimon.php','adeies-anapliroton.php','adeies-sygkrisi.php','ekdoseis.php'):
  subprocess.run(['php','-l',str(R/f)],check=True)
 for file,n in [('includes/permanent-leaves-data.php',37),('includes/substitute-leaves-data.php',25)]:
  d=json.loads(subprocess.check_output(['php','-r','$d=require $argv[1];echo json_encode($d,JSON_UNESCAPED_UNICODE);',str(R/file)])); assert len(d['leaves'])==n
  assert len({c['id'] for c in d['leaves']})==n
  assert all(k in d['sources'] for c in d['leaves'] for k in c['sources'])
else: print('SKIP: PHP runtime not installed; static assertions only')
print('PASS: article 108 targeted leave regression')
