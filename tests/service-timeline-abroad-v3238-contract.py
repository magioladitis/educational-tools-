from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
s = (root / 'includes/service-timeline-data.php').read_text()
assert s.count("'id' => 'abroad-detachment-applications'") == 1
entry = s.split("'id' => 'abroad-detachment-applications'", 1)[1].split("'id' => 'eep-ebp-detachments'", 1)[0]
assert "'group' => 'apospaseis'" in entry
assert "'levels' => array('pe','de')" in entry
assert "'latest' => '02–20/02/2026'" in entry
assert "'latest_verified' => true" in entry
hist = re.search(r"'history' => array\(([^\n]+)\)", entry).group(1)
assert re.findall(r"'([^']+)'", hist) == ['07–15/07/2020','10–28/03/2021','31/03–17/04/2022','10–20/03/2023','22/02–08/03/2024','18/02–07/03/2025','02–20/02/2026']
years = re.findall(r"'year' => '(\d{4}-\d{4})'", entry)
assert years == [f'{y}-{y+1}' for y in range(2019,2026)]
assert "'verified_history_indices' => array(0,1,2,3,4,5,6)" in entry
assert len(re.findall(r"'url' => 'https://[^']+'", entry)) == 9
assert 'όχι επίσημη προθεσμία' in entry
assert "'updated_at' => '26/12/2026'" in s
version = re.search(r"EDU_TOOLS_VERSION = '(\d+\.\d+\.\d+)'", (root / 'version.js').read_text()).group(1)
assert tuple(map(int,version.split('.'))) >= (3,23,8)
assert "'3.23.8'=>" in (root / 'ekdoseis.php').read_text()
print('PASS: new record, seven historical windows, source coverage, forecast qualification, release')
