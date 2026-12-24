(function(){
'use strict';
const R=window.EepEbpRules,$=id=>document.getElementById(id);
const root=document.querySelector('main.eep-shell');
if(!R||!root)return;
const getInt=id=>{const el=$(id),v=el.value;return v!==''&&el.validity.valid&&Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):null;};
const check=id=>$(id).checked,fmt=v=>v===null?'—':String(v),ratio=(n,x)=>x?new Intl.NumberFormat('el-GR',{maximumFractionDigits:1}).format(n/x):'—';
const state={rows:null,total:null,context:'',own:null};
const staff={unit:{},combined:{}};
const staffEls={};
const mode=()=>$('eepMode').value;
let lastMode=mode();
function create(tag,txt){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;return el;}
function cell(tr,txt){const el=create('td',txt);tr.appendChild(el);return el;}
function init(){
 R.branches.forEach(([id,code,name])=>{
   const tr=create('tr');if(id==='PE25')tr.className='eep-nurse-row';
   const th=create('th');th.scope='row';th.append(create('b',code),create('span',name));tr.appendChild(th);
   const need=cell(tr,'—'),st=cell(tr),input=create('input');input.type='number';input.min='0';input.step='1';input.setAttribute('aria-label','Διαθέσιμοι '+code);st.appendChild(input);
   const gap=cell(tr,'—'),basis=cell(tr,'—'),rat=cell(tr,'—');
   staffEls[id]={input,need,gap,basis,rat};input.addEventListener('input',()=>{staff[mode()][id]=input.value;refreshGaps();});
   $('eepRows').appendChild(tr);
 });
}
function unit(b=false){return {school:mode()==='combined'?(b?1:0):Number($('eepSchool').value),n:getInt(b?'eepNB':'eepN'),profile:$(b?'eepProfileB':'eepProfile').value,hearing:check(b?'eepHB':'eepH'),vision:check(b?'eepVB':'eepV')};}
function clear(){
 state.rows=null;state.own=null;state.total=null;state.context='';
 ['eepTotal','ebpTotal','eepNurse','eepGaps'].forEach(id=>$(id).textContent='—');
 $('eepRatio').textContent='Μαθητές ανά νοσηλευτή';$('eepGapNote').textContent='Δεν υπάρχει αριθμητικό αποτέλεσμα';
 Object.values(staffEls).forEach(o=>{[o.need,o.gap,o.basis,o.rat].forEach(e=>e.textContent='—');});
 Object.values(staffEls).forEach(o=>o.input.disabled=true);$('eepZero').disabled=true;
 $('eepOwnRows').replaceChildren();$('eepOwn').hidden=true;$('eepCsv').disabled=true;$('eepPrint').disabled=true;
}
function notice(msg){$('eepNotice').hidden=!msg;$('eepNotice').textContent=msg;}
function showOwn(c){
 state.own=c;
 $('eepOwn').hidden=false;
 c.ownA.forEach((r,i)=>{
  const tr=create('tr');cell(tr,r.code);cell(tr,fmt(r.need)+' · '+r.annex+' ('+r.basis+')');const b=c.ownB[i];cell(tr,fmt(b.need)+' · '+b.annex+' ('+b.basis+')');$('eepOwnRows').appendChild(tr);
 });
}
function refresh(){
 clear();
 const combined=mode()==='combined';
 $('eepSchoolWrap').hidden=combined;$('eepAHeading').hidden=!combined;$('eepUnitB').hidden=!combined;
 if(mode()!==lastMode){
   Object.keys(staffEls).forEach(id=>staffEls[id].input.value=staff[mode()][id]??'');
   lastMode=mode();
 }
 const a=unit(),b=combined?unit(true):null;
 if(a.n!==null)$('eepRange').value=Math.min(300,a.n);
 if(!R.validUnit(a)||(combined&&!R.validUnit(b))){$('eepContext').textContent='Εισάγετε έγκυρους μη αρνητικούς ακέραιους αριθμούς μαθητών.';notice('');return;}
 let rows,total=a.n;
 const profile=u=>u.profile==='special'?'Ειδικό προφίλ ΙΙΙ–IV':'Γενικό προφίλ Ι–ΙΙ';
 let msg=check('eepExceptional')?'Ειδικές συνθήκες: απαιτείται τεκμηριωμένο αίτημα και διοικητική κρίση (άρθρο 5). Δεν προστίθενται αυτόματα θέσεις.':'';
 if((a.n===0&&(a.hearing||a.vision))||(combined&&b.n===0&&(b.hearing||b.vision))){$('eepContext').textContent='Οι ειδικές προβλέψεις απαιτούν ενεργά φοιτούντες μαθητές.';notice('Ελέγξτε τα στοιχεία φοίτησης και την ειδική προϋπόθεση.');return;}
 if(combined){
   const c=R.combined(a,b,check('eepEligible'),check('eepExceptional'));
   showOwn(c);total=c.total;
   state.context='Συστεγαζόμενα: Νηπ. '+a.n+' ('+profile(a)+') · Δημ. '+b.n+' ('+profile(b)+') · Σύνολο '+total;
   $('eepContext').textContent=state.context;
   if(!c.rows){notice(c.reason+' Εμφανίζεται μόνο η αυτοτελής αποτύπωση.');$('eepPrint').disabled=false;$('eepCsv').disabled=false;return;}
   rows=c.rows;
 }else{
   state.context=R.schools[a.school]+' · '+a.n+' μαθητές · '+profile(a)+(a.hearing?' · Αναπηρία ακοής':'')+(a.vision?' · Αναπηρία όρασης':'');
   rows=R.unit(a);
   if(a.profile==='special'&&(a.hearing||a.vision))msg+=(msg?' ':'')+'Το Παράρτημα IV δεν περιλαμβάνει τους γενικούς κανόνες ακοής/όρασης του ΙΙ. Εξετάστε τυχόν ειδική στελέχωση διοικητικά.';
 }
 $('eepContext').textContent=state.context;
 notice(msg);if(check('eepExceptional'))$('eepDeviation').open=true;
 state.rows=rows;state.total=total;Object.values(staffEls).forEach(o=>o.input.disabled=false);$('eepZero').disabled=false;
 rows.forEach(r=>{const o=staffEls[r.id];o.need.textContent=fmt(r.need);o.basis.textContent=r.basis+' · '+(combined?r.annex:'Παρ. '+r.annex);o.rat.textContent=ratio(total,r.need);});
 const eep=rows.filter(r=>r.id!=='EBP'&&r.need!==null);
 $('eepTotal').textContent=eep.length?eep.reduce((s,r)=>s+r.need,0):'—';
 $('ebpTotal').textContent=fmt(rows.find(r=>r.id==='EBP').need);
 const nurse=rows.find(r=>r.id==='PE25').need;$('eepNurse').textContent=fmt(nurse);$('eepRatio').textContent=nurse?ratio(total,nurse)+' μαθητές ανά νοσηλευτή':'Δεν ορίζεται αριθμός';
 $('eepCsv').disabled=false;$('eepPrint').disabled=false;refreshGaps();
}
function staffVal(id){const el=staffEls[id].input;return el.value!==''&&el.validity.valid&&Number.isSafeInteger(Number(el.value))&&Number(el.value)>=0?Number(el.value):null;}
function refreshGaps(){
 if(!state.rows)return;
 let count=0,known=0,sum=0;
 state.rows.forEach(r=>{
   const o=staffEls[r.id],st=staffVal(r.id),g=R.gap(r.need,st);o.input.setAttribute('aria-invalid',String(o.input.value!==''&&st===null));
   o.gap.textContent=fmt(g);o.gap.classList.toggle('eep-gap',g>0);
   if(r.need!==null){count++;if(g!==null){known++;sum+=g;}}
 });
 $('eepGaps').textContent=count&&known===count?sum:'—';
 $('eepGapNote').textContent=count?(known===count?'Για αριθμητικά ορισμένες ανάγκες':known+' / '+count+' κλάδοι συμπληρωμένοι'):'Δεν ορίζονται αριθμητικές ανάγκες';
}
function exportCSV(){
 const lines=[['Λειτουργικές ανάγκες και κενά ΕΕΠ – ΕΒΠ'],['ΥΑ 166450/ΓΔ4 · ΦΕΚ Β 7608/17-12-2026'],[state.context],[$('eepNotice').hidden?'':$('eepNotice').textContent],['Παύλα = δεν ορίζεται αριθμός ή λείπουν στοιχεία, όχι μηδέν.']];
 if(state.rows){
 lines.push(['Κλάδος','Ειδικότητα','Ανάγκες','Διαθέσιμοι','Ενδεικτικά κενά','Πηγή','Κλιμάκιο','Μαθητές/άτομο']);
 state.rows.forEach(r=>lines.push([r.code,r.name,fmt(r.need),fmt(staffVal(r.id)),fmt(R.gap(r.need,staffVal(r.id))),r.annex,r.basis,ratio(state.total,r.need)]));
 }
 if(state.own){lines.push([],['Αυτοτελής αποτύπωση','Νηπιαγωγείο','Δημοτικό']);state.own.ownA.forEach((r,i)=>lines.push([r.code,fmt(r.need),fmt(state.own.ownB[i].need)]));}
 lines.push([],['Ενδεικτική αποτύπωση, όχι διοικητική επικύρωση.']);
 const csv='\uFEFF'+lines.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=create('a');a.href=url;a.download='eep-ebp-apotelesmata.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
init();
['eepMode','eepSchool','eepProfile','eepProfileB','eepN','eepNB','eepH','eepV','eepHB','eepVB','eepEligible','eepExceptional'].forEach(id=>$(id).addEventListener('input',refresh));
$('eepRange').addEventListener('input',()=>{$('eepN').value=$('eepRange').value;refresh();});
$('eepMinus').addEventListener('click',()=>{$('eepN').value=Math.max(0,(getInt('eepN')??0)-1);refresh();});
$('eepPlus').addEventListener('click',()=>{$('eepN').value=Math.min(Number.MAX_SAFE_INTEGER,(getInt('eepN')??0)+1);refresh();});
root.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{$('eepN').value=b.dataset.n;refresh();}));
$('eepZero').addEventListener('click',()=>{Object.keys(staffEls).forEach(id=>{staffEls[id].input.value='0';staff[mode()][id]='0';});refreshGaps();});
$('eepReset').addEventListener('click',()=>{
 $('eepMode').value='unit';$('eepSchool').value='3';$('eepProfile').value=$('eepProfileB').value='general';$('eepN').value='20';$('eepNB').value='4';
 ['eepH','eepV','eepHB','eepVB','eepEligible','eepExceptional'].forEach(id=>$(id).checked=false);
 staff.unit={};staff.combined={};Object.values(staffEls).forEach(o=>o.input.value='');refresh();
});
$('eepCsv').addEventListener('click',exportCSV);$('eepPrint').addEventListener('click',()=>window.print());
refresh();
})();
