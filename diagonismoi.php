<?php
header('Cache-Control: no-cache, must-revalidate');
$data = json_decode(file_get_contents(__DIR__.'/diagonismoi.json'), true);
if (!isset($data['competitions']) || !is_array($data['competitions'])) {
    http_response_code(503);
    exit('Το ημερολόγιο ενημερώνεται. Δοκιμάστε ξανά σε λίγο.');
}
?>
<!doctype html><html lang="el"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Μαθητικοί διαγωνισμοί | Εργαλειοθήκη Εκπαιδευτικού</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;width:min(1040px,94%);background:#f3f6f9;color:#142f48;font:16px/1.5 system-ui,sans-serif;padding:22px 0 52px}
a{color:#00675e;text-underline-offset:3px}nav,.bar,.actions,.filters{display:flex;align-items:center;gap:10px;flex-wrap:wrap}nav,.bar{justify-content:space-between}nav{font-size:14px;margin-bottom:16px}nav a{font-weight:700}
header{background:linear-gradient(112deg,#122f50,#10505c);color:white;padding:clamp(18px,4vw,36px);border-radius:20px}
h1{font-size:clamp(26px,4vw,40px);margin:7px 0;letter-spacing:-.03em}header small{color:#a6f1db;font-weight:bold;letter-spacing:.08em}p{margin:6px 0}#next{border-top:1px solid #ffffff44;padding-top:16px;margin-top:18px}#next a{color:white}
button,input,select{font:inherit;border:1px solid #b8c9d4;background:white;border-radius:10px;padding:10px;color:inherit;max-width:100%}button,select{cursor:pointer}button:hover,button[aria-pressed=true],.ics{background:#086a60;color:white;border-color:#086a60}.ics:hover{background:#104549}.filters{margin:22px 0 12px}.filters>*{flex:1 1 175px;min-width:0}input[type=search]{flex:2 1 220px}
.bar{margin:20px 0 10px}article{display:grid;grid-template-columns:145px 1fr;gap:20px;background:white;border:1px solid #dae3ec;border-radius:16px;padding:20px;margin-bottom:12px;scroll-margin:20px}article:target{outline:3px solid #109888}
aside{background:#e6f4f2;border-radius:12px;color:#065f56;padding:14px;text-align:center;align-self:start;font-weight:650}aside b{display:block;font-size:26px}aside.urgent{background:#ffe5e1;color:#982514}aside.soon{background:#fff0ce;color:#805000}aside.old{background:#eff2f5;color:#516375}
h2{font-size:21px;line-height:1.28;margin:5px 0}.meta,footer,small{font-size:14px;color:#50657b}.topic{color:#086a60;font-weight:bold;font-size:14px}.actions{margin-top:14px;font-size:14px}.actions a{margin-right:auto}.actions button{font-weight:600}footer{margin-top:20px}summary{cursor:pointer}button:focus-visible,a:focus-visible{outline:3px solid #bd7600}
@media(max-width:640px){article{display:block;padding:15px}aside{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px;margin-bottom:12px}aside b{font-size:18px}.filters>*{flex-basis:45%}input[type=search]{flex-basis:100%}.actions a{width:100%}button,select{font-size:14px}}
@media print{body{width:100%;padding:0}header,header small{color:black;background:white;padding:0}nav,.filters,button,.tabs,#next,footer{display:none}article{break-inside:avoid;padding:8px}}

.edu-mobile-hero-info-button{display:none}
@media screen and (max-width:700px){
 header{position:relative;padding:18px 16px;border-radius:16px;margin-bottom:14px}
 header h1{padding-right:48px;font-size:clamp(22px,6.2vw,28px);line-height:1.14;margin-bottom:6px}
 #year{display:block;padding-right:44px;font-size:12px}
 #intro{margin-top:8px}
  header .edu-mobile-hero-info-button {
    position: absolute;
    z-index: 6;
    top: 12px;
    right: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0 !important;
    border-radius: 50%;
    background: transparent !important;
    color: rgba(255,255,255,.96) !important;
    box-shadow: none !important;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 20px;
    font-weight: 700;
    font-style: italic;
    line-height: 1;
    cursor: pointer;
  }
  header .edu-mobile-hero-info-button::before {
    content: "";
    position: absolute;
    inset: 7px;
    border: 1px solid rgba(255,255,255,.52);
    border-radius: 50%;
    background: rgba(0,0,0,.08);
  }
  header .edu-mobile-hero-info-button:hover,
  header .edu-mobile-hero-info-button:focus-visible,
  header .edu-mobile-hero-info-button[aria-expanded="true"] {
    background: rgba(255,255,255,.10) !important;
  }
  header .edu-mobile-hero-info-button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
  header .edu-mobile-hero-info-button[aria-expanded="true"]::before {
    background: rgba(0,0,0,.16);
  }

 header .edu-mobile-hero-info-button::before{pointer-events:none}
 header .edu-mobile-hero-info-button[aria-expanded="false"] + #intro{display:none}
}
</style>
<nav><a href="ergaleia.php">← Εργαλειοθήκη Εκπαιδευτικού</a><span id="updated"></span></nav>
<header><small id="year"></small><h1>Μαθητικοί διαγωνισμοί</h1>
<button type="button" class="edu-mobile-hero-info-button" aria-controls="intro" aria-expanded="false" aria-label="Πληροφορίες εργαλείου" title="Πληροφορίες εργαλείου">i</button>
<p id="intro">Βρες τη δράση που ταιριάζει στην τάξη σου και βάλε τις προθεσμίες στο ημερολόγιό σου.</p><div id="next"></div></header>
<div class="filters"><input type="search" id="q" aria-label="Αναζήτηση" placeholder="Αναζήτηση π.χ. ρομποτική">
<select id="grade" aria-label="Βαθμίδα"><option value="">Όλες οι βαθμίδες</option></select>
<select id="topic" aria-label="Θέμα"><option value="">Όλα τα θέματα</option></select>
<button id="reset">Καθαρισμός</button></div>
<div class="actions tabs"><button data-mode="future">Προσεχώς</button><button data-mode="deadlines">Προθεσμίες</button><button data-mode="saved">Αγαπημένα</button><button data-mode="pending">Χωρίς ημερομηνία</button><button data-mode="past">Αρχείο</button></div>
<div class="bar"><strong id="count" aria-live="polite"></strong><div><button id="all">Ημερολόγιο προβολής ↓</button> <button onclick="print()">Εκτύπωση</button></div></div>
<details><summary>Πώς λειτουργούν οι υπενθυμίσεις;</summary>Άνοιξε το αρχείο .ics στην εφαρμογή ημερολογίου σου. Περιέχει ολοήμερες καταχωρίσεις με υπενθυμίσεις 7 και 1 ημέρα πριν, εφόσον υποστηρίζονται. Οι ώρες αναγράφονται στον τίτλο. Έλεγξε τις ειδοποιήσεις μετά την εισαγωγή. Αλλαγές ημερομηνιών δεν συγχρονίζονται αυτόματα. Τα αγαπημένα αποθηκεύονται σε αυτή τη συσκευή.</details>
<p id="status" role="status"></p><main></main>
<footer>Η λίστα εμπλουτίζεται σταδιακά. Έλεγξε την τελευταία προκήρυξη για όρους, τάξεις και τυχόν παρατάσεις. Με φίλτρο βαθμίδας εμφανίζονται και δράσεις που χρειάζονται επιβεβαίωση. Οι ημερομηνίες υπολογίζονται με ώρα Ελλάδας.</footer>
<script>
const infoButton=document.querySelector('.edu-mobile-hero-info-button');
function toggleIntro(open){
 const label=open?'Απόκρυψη πληροφοριών εργαλείου':'Πληροφορίες εργαλείου';
 infoButton.setAttribute('aria-expanded',String(open));
 infoButton.setAttribute('aria-label',label);
 infoButton.title=label;
}
infoButton.onclick=()=>toggleIntro(infoButton.getAttribute('aria-expanded')!=='true');
infoButton.onkeydown=event=>{if(event.key==='Escape')toggleIntro(false)};
const data=<?= json_encode($data, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) ?>;
const $=s=>document.querySelector(s), el=(tag,text,cls='')=>{let n=document.createElement(tag);n.textContent=text;n.className=cls;return n};
const fmt=d=>d.split('-').reverse().join('/'),foldText=s=>s.toLocaleLowerCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ς/g,'σ');
const greekDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens'}).format(new Date());
let today=greekDate(),mode='future',saved=new Set(),shown=[];
try{saved=new Set(JSON.parse(localStorage.getItem('edu-contests-'+data.year)||'[]'))}catch{}
const events=data.competitions.flatMap(c=>c.events.map((e,j)=>({...c,...e,key:'event-'+c.id+'-'+j}))).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
$('#year').textContent='ΣΧΟΛΙΚΟ ΕΤΟΣ '+data.year+'  /  BETA';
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
 body.append(el('div',e.topic+'  /  '+(e.deadline?'Προθεσμία':'Δράση'),'topic'),el('h2',e.title),el('strong',e.label),el('p',e.details+' · '+(e.levels.join(', ')||'Επιβεβαίωσε τη βαθμίδα στον φορέα'),'meta'));
 const actions=el('div','','actions'),link=el('a',e.link+' ↗');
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
 document.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',mode===b.dataset.mode);b.onclick=()=>{mode=b.dataset.mode;render()}});
 shown=matches.filter(tests[mode]);if(mode==='past')shown.reverse();
 const next=shown.find(e=>e.deadline&&future(e));
 $('#next').hidden=!next;
 if(next){let a=el('a',fmt(next.date)+' · '+next.title+' — '+next.label);a.href='#'+next.key;$('#next').replaceChildren(el('strong','Επόμενη προθεσμία  '),a)}
 const total=new Set(shown.map(e=>e.id)).size;
 $('#count').textContent=total+(total===1?' διοργάνωση':' διοργανώσεις')+' · '+shown.length+(shown.length===1?' εγγραφή':' εγγραφές');
 $('#all').disabled=!shown.some(future);
 $('main').replaceChildren(...shown.map(card));
 if(!shown.length)$('main').append(el('p',mode==='saved'?'Πάτησε «Αγαπημένο» σε μια διοργάνωση για να βλέπεις εδώ τις επόμενες ημερομηνίες της.':'Δεν βρέθηκαν εγγραφές σε αυτή την προβολή.'))
}
function icsText(s){return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c)}
function foldLine(s){
 let out='',length=0;
 for(let c of s){const size=new TextEncoder().encode(c).length;if(length+size>75){out+='\r\n ';length=1}out+=c;length+=size}return out
}
function download(rows){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ergaleiothiki//Diagonismoi//EL','CALSCALE:GREGORIAN'];
 for(const e of rows.filter(e=>e.date&&(e.until||e.date)>=today)){
  const end=new Date(Date.parse(e.until||e.date)+86400000).toISOString().slice(0,10);
  lines.push('BEGIN:VEVENT','UID:'+e.key+'-'+data.year.slice(0,4)+'@mmagiolad.sites.sch.gr','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'DTEND;VALUE=DATE:'+end.replaceAll('-',''),'SUMMARY:'+icsText(e.label+' — '+e.title),'DESCRIPTION:'+icsText(e.details+'\n'+e.url),'URL:'+e.url,'TRANSP:TRANSPARENT');
  for(const n of [7,1])lines.push('BEGIN:VALARM','TRIGGER:-P'+n+'D','ACTION:DISPLAY','DESCRIPTION:'+icsText(e.title+' — '+e.label),'END:VALARM');
  lines.push('END:VEVENT')
 }
 lines.push('END:VCALENDAR');
 const a=el('a','');a.href=URL.createObjectURL(new Blob([lines.map(foldLine).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));a.download='diagonismoi-'+today+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 $('#status').textContent='Άνοιξε το αρχείο .ics στο ημερολόγιό σου και έλεγξε τις ειδοποιήσεις. Περιλαμβάνει μόνο εγγραφές με ημερομηνία.'
}
$('#all').onclick=()=>download(shown);
for(let x of document.querySelectorAll('.filters input,.filters select'))x.oninput=render;
$('#reset').onclick=()=>{$('#grade').value=$('#topic').value=$('#q').value='';mode='future';render()};
setInterval(()=>{if(today!==greekDate()){today=greekDate();render()}},30000);
render();
</script></html>
