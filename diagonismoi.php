<?php
require_once __DIR__ . '/includes/config.php';
header('Cache-Control: no-cache, must-revalidate');
$contestData = json_decode(file_get_contents(__DIR__.'/diagonismoi.json'), true);
if (!isset($contestData['competitions']) || !is_array($contestData['competitions'])) {
    http_response_code(503);
    exit('Το ημερολόγιο ενημερώνεται. Δοκιμάστε ξανά σε λίγο.');
}
// Legacy ID map uses the original contest and event label, never the current date or array position.
$legacyEventIds = array(
    'c2970fbf4c5607992568' => '0',
    '7f0b54dd5d9fe0a4dea9' => '0',
    'b8f1ad6560c0c919ec38' => '1',
    '6cbd2f131aea84778941' => '2',
    '24b0c9125c5ed189fe99' => '0',
    'b300d7211ac3bfc3048c' => '1',
    '402d2564302f6f90038b' => '0',
    'aaa756fcf3a479a64ab4' => '1',
    '8e5a613bbea030843a0d' => '2',
    '7b9b6750b06b1eaa2f0b' => '0',
    'e1535906455875983d2c' => '0',
    'a3c5d91021a9dbed352e' => '1',
    'c99a9891559ab4fe31c1' => '0',
    '60d1a83201faf5d08b54' => '0',
    '357784aa5a5c7db2c538' => '0',
    '5a93da3dc7e24889f657' => '1',
    'c56c255869c2338ee8e7' => '2',
    '777e1239bf52adf1b537' => '0',
    '3faf204fb0fb8fa92911' => '1',
    'd8a7357e87d050cf5879' => '2',
    'bd8f609e4b6f1f626bf6' => '0',
    '77e45070b7b2730f930f' => '1',
    '9d918685e90b7e64c761' => '0',
    'f5aa9b07e59c3d7a2c43' => '1',
    '151230c48074abc35770' => '2',
    '0d902b882dc215bbacef' => '0',
    '78985958ac353c2430be' => '1',
    'aaa997729d7801b1b2b5' => '2',
    '0431cddbce0a009cad9d' => '0',
    '0e2b9502720737321667' => '1',
    'df33f0bc074facb6b53e' => '0',
    '845d2f4322fad5e74000' => '0',
    '71559b59ee1743fd73a3' => '1',
    'f93ce5ccbbf17be0faa4' => '2',
    '5c4f6c87ff95f653113a' => '3',
    'e5816bbcf742cd4eb693' => '0',
    '60ff580a96cf71ebd6cb' => '1',
    'd4f6652e03e1300b1dbd' => '2',
    '9da972e088c027e7e40f' => '3',
    '992e7a926060ceeda517' => '4',
    '9175ab319bb38a2f2500' => '5',
    '11b0993ac5da8eac570c' => '6',

);
$seenCalendarKeys = array();
foreach ($contestData['competitions'] as $ci => $contest) {
    foreach ($contest['events'] as $ei => $event) {
        $digest = substr(hash('sha256', $contest['id'].'|'.$event['label']), 0, 20);
        $eventId = (string)($event['eventId'] ?? $legacyEventIds[$digest] ?? ('auto-'.$digest));
        $key = 'event-'.$contest['id'].'-'.$eventId;
        if (!preg_match('/^[a-zA-Z0-9_-]+$/D', $key) || isset($seenCalendarKeys[$key]) || $eventId === '') {
            $contestData['calendarConflict'] = true;
            $key = 'conflict-'.$ci.'-'.$ei;
        }
        $seenCalendarKeys[$key] = true;
        $contestData['competitions'][$ci]['events'][$ei]['calendarKey'] = $key;
    }
}
?>
<!doctype html><html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Μαθητικοί διαγωνισμοί | Εργαλειοθήκη Εκπαιδευτικού</title>
<?php require __DIR__ . '/includes/head-pwa.php'; ?>
<link rel="stylesheet" href="<?= htmlspecialchars(edu_asset_url('assets/common.css'), ENT_QUOTES, 'UTF-8') ?>">
<style>
body.edu-ui.edu-calc-standard .app.contest-page{max-width:1100px;font-family:Arial,Helvetica,sans-serif}
.contest-page .hero{position:relative;overflow-wrap:anywhere}
.contest-page #next{margin-top:8px;line-height:1.55}
.contest-page #next a{color:inherit;text-underline-offset:3px}
#contest-list{font:16px/1.5 system-ui,sans-serif;color:#142f48}
#contest-list *{box-sizing:border-box}
#contest-list a{color:#00675e;text-underline-offset:3px}
#contest-list :is(.bar,.contest-actions,.filters){display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#contest-list .bar{justify-content:space-between}
#contest-list p{margin:6px 0}
#contest-list .filters input,#contest-list .filters select{margin:0;width:auto}

#contest-list button,#contest-list input,#contest-list select{font:inherit;border:1px solid #b8c9d4;background:white;border-radius:10px;padding:10px;color:inherit;max-width:100%}
#contest-list button,#contest-list select{cursor:pointer}
#contest-list button:hover,#contest-list button[aria-pressed=true],#contest-list .ics{background:#086a60;color:white;border-color:#086a60}
#contest-list .ics:hover{background:#104549}
#contest-list .filters{margin:22px 0 12px}
#contest-list .filters>*{flex:1 1 175px;min-width:0}
#contest-list input[type=search]{flex:2 1 220px}
#contest-list .bar{margin:20px 0 10px}
#contest-list article{display:grid;grid-template-columns:145px 1fr;gap:20px;background:white;border:1px solid #dae3ec;border-radius:16px;padding:20px;margin-bottom:12px;scroll-margin:20px}
#contest-list article:target{outline:3px solid #109888}
#contest-list aside{background:#e6f4f2;border-radius:12px;color:#065f56;padding:14px;text-align:center;align-self:start;font-weight:650}
#contest-list aside b{display:block;font-size:26px}
#contest-list aside.urgent{background:#ffe5e1;color:#982514}
#contest-list aside.soon{background:#fff0ce;color:#805000}
#contest-list aside.old{background:#eff2f5;color:#516375}
#contest-list h2{font-size:21px;line-height:1.28;margin:5px 0}
#contest-list .contest-meta,#contest-list footer,#contest-list small{font-size:14px;color:#50657b}
#contest-list .topic{color:#086a60;font-weight:bold;font-size:14px}
#contest-list .contest-actions{margin-top:14px;font-size:14px}
#contest-list .contest-actions a{margin-right:auto}
#contest-list .contest-actions button{font-weight:600}
#contest-list footer{margin-top:20px}
#contest-list summary{cursor:pointer}
#contest-list button:focus-visible,#contest-list a:focus-visible{outline:3px solid #bd7600}
@media(max-width:640px){
#contest-list article{display:block;padding:15px}
#contest-list aside{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px;margin-bottom:12px}
#contest-list aside b{font-size:18px}
#contest-list .filters>*{flex-basis:45%}
#contest-list input[type=search]{flex-basis:100%}
#contest-list .contest-actions a{width:100%}
#contest-list button,#contest-list select{font-size:14px}}
@media print{.edu-tools-global-header,.contest-page #next,#contest-list .filters,#contest-list button,#contest-list .tabs,#contest-list footer{display:none!important}#contest-list article{break-inside:avoid;padding:8px}}
</style></head>
<body class="edu-ui edu-calc-standard">
<?php require_once __DIR__ . '/includes/header.php'; ?>
<div class="app contest-page">
<section class="hero" aria-labelledby="contest-title">
<div class="hero-kicker"><span id="year"></span> · <span id="updated"></span></div>
<h1 id="contest-title">Μαθητικοί διαγωνισμοί</h1>
<p id="intro">Βρες τη δράση που ταιριάζει στην τάξη σου και βάλε τις προθεσμίες στο ημερολόγιό σου.</p><div id="next"></div></section>
<div id="contest-list">
<div class="filters"><input type="search" id="q" aria-label="Αναζήτηση" placeholder="Αναζήτηση π.χ. ρομποτική">
<select id="grade" aria-label="Βαθμίδα"><option value="">Όλες οι βαθμίδες</option></select>
<select id="topic" aria-label="Θέμα"><option value="">Όλα τα θέματα</option></select>
<button id="reset">Καθαρισμός</button></div>
<div class="contest-actions tabs"><button data-mode="future">Προσεχώς</button><button data-mode="deadlines">Προθεσμίες</button><button data-mode="saved">Αγαπημένα</button><button data-mode="pending">Χωρίς ημερομηνία</button><button data-mode="past">Αρχείο</button></div>
<div class="bar"><strong id="count" aria-live="polite"></strong><div><button id="all">Ημερολόγιο προβολής ↓</button> <button onclick="print()">Εκτύπωση</button></div></div>
<div class="bar"><label for="reminders">Υπενθυμίσεις ημερολογίου</label>
<select id="reminders"><option value="7,1">7 ημέρες και 1 ημέρα πριν</option><option value="1">1 ημέρα πριν</option><option value="7">7 ημέρες πριν</option><option value="">Χωρίς υπενθύμιση</option></select></div>
<details><summary>Πώς λειτουργούν οι υπενθυμίσεις;</summary>Άνοιξε το αρχείο .ics στην εφαρμογή ημερολογίου σου. Περιέχει ολοήμερες καταχωρίσεις με τις υπενθυμίσεις που επέλεξες, εφόσον υποστηρίζονται. Οι ώρες αναγράφονται στον τίτλο. Έλεγξε τις ειδοποιήσεις μετά την εισαγωγή. Αλλαγές ημερομηνιών δεν συγχρονίζονται αυτόματα. Τα αγαπημένα αποθηκεύονται σε αυτή τη συσκευή.</details>
<p id="status" role="status"></p><main></main>
<footer>Η λίστα εμπλουτίζεται σταδιακά. Έλεγξε την τελευταία προκήρυξη για όρους, τάξεις και τυχόν παρατάσεις. Με φίλτρο βαθμίδας εμφανίζονται και δράσεις που χρειάζονται επιβεβαίωση. Οι ημερομηνίες υπολογίζονται με ώρα Ελλάδας.</footer>
</div></div>
<script>
(()=>{
const data=<?= json_encode($contestData, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?>;
const $=s=>document.querySelector(s), el=(tag,text,cls='')=>{let n=document.createElement(tag);n.textContent=text;n.className=cls;return n};
const fmt=d=>d.split('-').reverse().join('/'),foldText=s=>s.toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ς/g,'σ');
const greekDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens'}).format(new Date());
let today=greekDate(),mode='future',saved=new Set(),shown=[];
try{saved=new Set(JSON.parse(localStorage.getItem('edu-contests-'+data.year)||'[]'))}catch{}
const events=data.competitions.flatMap(c=>c.events.map(e=>({...c,...e,key:e.calendarKey}))).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
$('#year').textContent='ΣΧΟΛΙΚΟ ΕΤΟΣ '+data.year;
$('#updated').textContent='Ενημέρωση '+fmt(data.updated);
for(let g of ['Νηπιαγωγείο','Δημοτικό','Γυμνάσιο','Λύκειο'])$('#grade').add(new Option(g,g));
for(let t of [...new Set(events.map(e=>e.topic))].sort((a,b)=>a.localeCompare(b,'el')))$('#topic').add(new Option(t,t));
function card(e){
 const box=el('article',''),side=el('aside',''),body=el('div','');
 box.id=e.key;
 if(e.date){
  const n=(Date.parse(e.date)-Date.parse(today))/86400000;
  const past=(e.until||e.date)<today;
  side.className=past?'old':e.deadline&&n<=7?'urgent':e.deadline&&n<=30?'soon':'';
  side.append(el('b',fmt(e.date).slice(0,5)),el('span',e.date.slice(0,4)),el('div',past?'Έχει παρέλθει':n<0?'Σε εξέλιξη':n===0?'Σήμερα':n===1?'Αύριο':'Σε '+n+' ημέρες'));
 }else side.textContent='Αναμονή ημερομηνίας';
 body.append(el('div',e.topic+'  /  '+(e.deadline?'Προθεσμία':'Δράση'),'topic'),el('h2',e.title),el('strong',e.label),el('p',e.details+' · '+(e.levels.join(', ')||'Επιβεβαίωσε τη βαθμίδα στον φορέα'),'contest-meta'));
 const actions=el('div','','contest-actions'),link=el('a',e.link+' ↗');
 if(/^https?:\/\//i.test(e.url)){link.href=e.url;link.target='_blank';link.rel='noopener noreferrer';actions.append(link)}
 if(e.notice&&/^https?:\/\//i.test(e.notice)){let a=link.cloneNode();a.href=e.notice;a.textContent='Προκήρυξη ↗';actions.append(a)}
 const fav=el('button',saved.has(e.id)?'Στα αγαπημένα':'Αγαπημένο');
 fav.setAttribute('aria-pressed',saved.has(e.id));fav.onclick=()=>{
  saved.has(e.id)?saved.delete(e.id):saved.add(e.id);
  try{localStorage.setItem('edu-contests-'+data.year,JSON.stringify([...saved]))}catch{$('#status').textContent='Η αποθήκευση ισχύει μόνο μέχρι να κλείσεις τη σελίδα.'}
  render();document.getElementById(e.key)?.querySelector('button')?.focus({preventScroll:true})
 };actions.append(fav);
 if(e.date&&(e.until||e.date)>=today){let b=el('button','+ Στο ημερολόγιο','ics');b.onclick=()=>download([e]);actions.append(b)}
 body.append(actions);box.append(side,body);return box
}
function render(){
 const g=$('#grade').value,t=$('#topic').value,q=foldText($('#q').value.trim()).split(/\s+/);
 const matches=events.filter(e=>(!g||!e.levels.length||e.levels.includes(g))&&(!t||t===e.topic)&&q.every(w=>foldText([e.title,e.topic,e.label,e.details,...e.levels].join(' ')).includes(w)));
 const future=e=>e.date&&(e.until||e.date)>=today;
 const tests={future:e=>future(e)||!e.date,deadlines:e=>future(e)&&e.deadline,pending:e=>!e.date,saved:e=>saved.has(e.id)&&(future(e)||!e.date),past:e=>e.date&&!future(e)};
 document.querySelectorAll('#contest-list [data-mode]').forEach(b=>{b.setAttribute('aria-pressed',mode===b.dataset.mode);b.onclick=()=>{mode=b.dataset.mode;render()}});
 shown=matches.filter(tests[mode]);if(mode==='past')shown.reverse();
 const next=shown.find(e=>e.deadline&&future(e));
 $('#next').hidden=!next;
 if(next){let a=el('a',fmt(next.date)+' · '+next.title+' — '+next.label);a.href='#'+next.key;$('#next').replaceChildren(el('strong','Επόμενη προθεσμία  '),a)}
 const total=new Set(shown.map(e=>e.id)).size;
 $('#count').textContent=total+(total===1?' διοργάνωση':' διοργανώσεις')+' · '+shown.length+(shown.length===1?' εγγραφή':' εγγραφές');
 $('#all').disabled=!shown.some(future);
 $('#contest-list main').replaceChildren(...shown.map(card));
 if(!shown.length)$('#contest-list main').append(el('p',mode==='saved'?'Πάτησε «Αγαπημένο» σε μια διοργάνωση για να βλέπεις εδώ τις επόμενες ημερομηνίες της.':'Δεν βρέθηκαν εγγραφές σε αυτή την προβολή.'))
}
function icsText(s){return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c)}
function foldLine(s){
 let out='',length=0;
 for(let c of s){const size=new TextEncoder().encode(c).length;if(length+size>75){out+='\r\n ';length=1}out+=c;length+=size}return out
}
function download(rows){
 if(data.calendarConflict){$('#status').textContent='Η εξαγωγή χρειάζεται έλεγχο των αναγνωριστικών συμβάντων.';return}
 const alarms=$('#reminders').value.split(',').filter(Boolean);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ergaleiothiki//Diagonismoi//EL','CALSCALE:GREGORIAN'];
 for(const e of rows.filter(e=>e.date&&(e.until||e.date)>=today)){
  const end=new Date(Date.parse(e.until||e.date)+86400000).toISOString().slice(0,10);
  lines.push('BEGIN:VEVENT','UID:'+e.key+'-'+data.year.slice(0,4)+'@mmagiolad.sites.sch.gr','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'DTEND;VALUE=DATE:'+end.replaceAll('-',''),'SUMMARY:'+icsText(e.label+' — '+e.title),'DESCRIPTION:'+icsText(e.details+'\n'+e.url),'URL:'+e.url,'TRANSP:TRANSPARENT');
  for(const n of alarms)lines.push('BEGIN:VALARM','TRIGGER:-P'+n+'D','ACTION:DISPLAY','DESCRIPTION:'+icsText(e.title+' — '+e.label),'END:VALARM');
  lines.push('END:VEVENT')
 }
 lines.push('END:VCALENDAR');
 const a=el('a','');a.href=URL.createObjectURL(new Blob([lines.map(foldLine).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));a.download='diagonismoi-'+today+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 $('#status').textContent='Άνοιξε το αρχείο .ics στο ημερολόγιό σου. Επιλογή ειδοποιήσεων — '+$('#reminders').selectedOptions[0].textContent+'. Περιλαμβάνονται μόνο εγγραφές με ημερομηνία.'
}
$('#all').onclick=()=>download(shown);
for(let x of document.querySelectorAll('.filters input,.filters select'))x.oninput=render;
$('#reset').onclick=()=>{$('#grade').value=$('#topic').value=$('#q').value='';mode='future';render()};
setInterval(()=>{if(today!==greekDate()){today=greekDate();render()}},30000);
render();
})();
</script>
<script src="<?= htmlspecialchars(edu_asset_url('assets/common.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
</body></html>
