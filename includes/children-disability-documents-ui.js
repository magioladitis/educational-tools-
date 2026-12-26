/* UI controller for the 1ΓΕ/2ΓΕ 2026 documents guide. All state is in the DOM. */
(function(global){
  'use strict';
  if(typeof document==='undefined')return;
  const $=id=>document.getElementById(id);
  const root=$('childrenDisabilityGuide');
  const engine=global.ChildrenDisabilityDocuments;
  if(!root||!engine||!global.EducationSocial)return;
  const criterionSelect=$('criterion'), childRows=$('childRows'), showDocumentsBtn=$('showDocumentsBtn');
  if(!criterionSelect||!childRows||!showDocumentsBtn||!$('familyFields')||!$('adultDisabilities'))return;
  const yesNo=[['yes','Ναι'],['no','Όχι'],['unknown','Δεν γνωρίζω / δεν είμαι βέβαιος/η']];
  let serial=0, latest=null;
  const fieldId=(p,k)=>p+'-'+k;
  const val=(p,k)=>{const e=$(fieldId(p,k));return e?e.value:'';};
  const checked=(p,k)=>!!($(fieldId(p,k))||{}).checked;
  const hidden=(id,hide)=>{const e=$(id);if(e)e.hidden=!!hide;};
  const toggle=(p,k,show)=>hidden(fieldId(p,k)+'-field',!show);
  const text=(id,value)=>{const e=$(id);if(e)e.textContent=value;};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  function select(p,k,label,opts=yesNo,help=''){
    const id=fieldId(p,k);
    return '<div class="field" id="'+id+'-field"><label for="'+id+'">'+esc(label)+(help?'<small>'+esc(help)+'</small>':'')+'</label><select autocomplete="off" id="'+id+'"><option value="">— Επιλογή —</option>'+opts.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('')+'</select></div>';
  }
  function input(p,k,label,type,attributes='',help=''){
    const id=fieldId(p,k);
    const isPercent=k==='percent';
    return '<div class="field" id="'+id+'-field"><label for="'+id+'">'+esc(label)+(help?'<small>'+esc(help)+'</small>':'')+'</label><input id="'+id+'" type="'+type+'" '+attributes+' autocomplete="off"'+(isPercent?' data-guide-percent="true" aria-describedby="'+id+'-limit"':'')+'>'+(isPercent?'<small id="'+id+'-limit" class="guide-percent-feedback" role="status" aria-live="polite"></small>':'')+'</div>';
  }
  function check(p,k,label,on=false){
    const id=fieldId(p,k);
    return '<label class="guide-check" id="'+id+'-field"><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'><span>'+esc(label)+'</span></label>';
  }
  function grid(html){return '<div class="field-grid">'+html+'</div>';}
  function certificateFields(p,person){
    let h=input(p,'percent','Ποσοστό αναπηρίας (%)','number','min="0" max="100" step="any" inputmode="decimal"','Από 0% έως 100%.');
    if(person==='candidate')h+=select(p,'mental','Οφείλεται η αναπηρία, έστω και κατά ποσοστό, σε ψυχική πάθηση;');
    if(person==='spouse')h+=select(p,'marriage','Έχει συμπληρωθεί έγγαμος βίος 4 ετών στις 27/05/2026;');
    h+=select(p,'certType','Είδος πιστοποίησης αναπηρίας',[
      ['kepa','ΚΕ.Π.Α.'],['committee','Αποδεκτή Ανώτατη Υγειονομική Επιτροπή'],['supplement','Συμπληρωματική βεβαίωση ΚΕΠΑ χωρίς διάρκεια ισχύος'],['legacy','Παλαιά γνωμάτευση πριν από 01/09/2011'],['none','Δεν διαθέτω πιστοποιητικό'],['unknown','Δεν γνωρίζω']
    ],'ΑΣΥΕ, ΑΝΥΕ, ΑΑΥΕ, Ανώτατες επιτροπές Ελληνικής Αστυνομίας ή Πυροσβεστικού Σώματος, κατά την προκήρυξη.');
    h+=select(p,'validity','Διάρκεια ισχύος',[
      ['indefinite','Επ’ αόριστον / εφ’ όρου ζωής'],['irreversible','Μη αναστρέψιμη πάθηση στην τελική κρίση ΚΕΠΑ'],
      ['dates','Ορισμένη χρονική διάρκεια'],['unknown','Δεν γνωρίζω']
    ],'Για συμπληρωματική βεβαίωση, δήλωσε τη διάρκεια της αρχικής γνωμάτευσης.');
    h+=input(p,'validFrom','Έναρξη ισχύος','date')+input(p,'validTo','Λήξη ισχύος','date');
    h+=input(p,'legacyDate','Ημερομηνία έκδοσης παλαιάς γνωμάτευσης','date','max="2011-08-31"');
    h+=select(p,'original','Διαθέτεις και την αρχική γνωμάτευση με τη διάρκεια ισχύος;');
    h+=select(p,'certificateReady','Διαθέτεις το απαιτούμενο αποδεικτικό που αντιστοιχεί στο δηλωμένο ποσοστό;');
    return grid(h);
  }
  function childFields(p){
    return check(p,'countClaim','Έλεγχος μορίων αριθμού τέκνων',usesChildren())+
      check(p,'disabilityClaim','Έλεγχος μορίων αναπηρίας του τέκνου',!usesChildren()&&usesDisability())+
      '<div id="'+p+'-countFields" class="guide-subfields">'+grid(
        select(p,'age','Ηλικία τέκνου στις 27/05/2026',[
          ['under23','Δεν έχει συμπληρώσει τα 23 έτη'],['23to24','Έχει συμπληρώσει τα 23, όχι τα 25 έτη'],['25plus','Έχει συμπληρώσει τα 25 έτη'],['unknown','Δεν γνωρίζω']
        ])+
        select(p,'unmarried','Είναι άγαμο;')+
        select(p,'custody','Καλύπτεται η προϋπόθεση γονικής μέριμνας και επιμέλειας;',yesNo,'Για ενήλικο τέκνο, έλεγξε την προϋπόθεση έως την ενηλικίωση, όπου εφαρμόζεται.')+
        select(p,'activity','Σπουδάζει ή υπηρετεί τη στρατιωτική του θητεία;',[
          ['study','Σπουδές σε ΑΕΙ ή ομοταγές ίδρυμα αλλοδαπής'],['military','Εκπλήρωση στρατιωτικών υποχρεώσεων'],['none','Κανένα από τα δύο'],['unknown','Δεν γνωρίζω']
        ])+select(p,'activityProof','Διαθέτεις τη σχετική βεβαίωση σπουδών ή στρατιωτικής μονάδας;')
      )+'</div>'+
      '<div id="'+p+'-familyFields" class="guide-subfields">'+grid(
        select(p,'familyCase','Οικογενειακή περίπτωση του τέκνου',[
          ['ordinary','Χωρίς ειδική περίπτωση'],['divorce','Διαζύγιο / ακύρωση γάμου / λύση συμφώνου συμβίωσης'],
          ['unmarried','Χωρίς γάμο και χωρίς σύμφωνο συμβίωσης των γονέων'],['separation','Διάσταση / χωριστή διαβίωση'],['unknown','Δεν είμαι βέβαιος/η']
        ])+
        select(p,'proof','Υπάρχει αποδεκτό αποδεικτικό γονικής μέριμνας και επιμέλειας;')+
        select(p,'exclusive','Ασκείς πράγματι αποκλειστικά τη γονική μέριμνα ή την ασκούσες έως την ενηλικίωση;')+
        select(p,'declaration','Διαθέτεις την προβλεπόμενη Υπεύθυνη Δήλωση;')
      )+check(p,'adopted','Υιοθετημένο ή νομίμως αναγνωρισμένο τέκνο')+
        select(p,'relationship','Αποδεικνύεται η νόμιμη συγγενική σχέση στο πιστοποιητικό ή άλλο αποδεικτικό;')+'</div>'+
      '<div id="'+p+'-disabilityFields" class="guide-subfields"><h4>Πιστοποίηση αναπηρίας τέκνου</h4><p class="cap">Δεν τίθεται ηλικιακό όριο για το αυτοτελές κριτήριο αναπηρίας τέκνου.</p>'+certificateFields(p,'child')+'</div>';
  }
  function usesChildren(){return ['children','both'].includes(criterionSelect.value);}
  function usesDisability(){return ['disability','both'].includes(criterionSelect.value);}
  function children(){return Array.from(childRows.children);}
  function addChild(focus=false){
    const p='child'+(++serial);
    const el=document.createElement('section');el.className='guide-person';el.dataset.prefix=p;
    el.innerHTML='<div class="guide-person-head"><h3 id="'+p+'-heading">Τέκνο</h3><button type="button" class="secondary" data-remove-child="'+p+'">Αφαίρεση</button></div>'+childFields(p);
    el.setAttribute('aria-labelledby',p+'-heading');childRows.appendChild(el);
    if(focus){updateVisibility();const e=$(fieldId(p,usesChildren()?'countClaim':'disabilityClaim'));if(e)e.focus();}
  }
  function adult(p,label){
    return '<section class="guide-person">'+check(p,'claim',label)+'<div id="'+p+'-fields">'+certificateFields(p,p)+'</div></section>';
  }
  $('adultDisabilities').innerHTML=adult('candidate','Αναπηρία υποψηφίου/ας')+adult('spouse','Αναπηρία συζύγου');
  $('familyFields').innerHTML=select('family','origin','Αρχή έκδοσης πιστοποιητικού οικογενειακής κατάστασης',[
    ['greek','Ελληνική αρχή'],['foreign','Αλλοδαπή αρχή'],['both','Ελληνική και αλλοδαπή αρχή'],['unknown','Δεν γνωρίζω']
  ])+'<div id="greekFamilyFields">'+grid(
    select('family','request','Έχει υποβληθεί το σχετικό αίτημα επικαιροποίησης στο ΟΠΣΥΔ;')+
    select('family','identity','Συμφωνούν τα στοιχεία ταυτότητας και προκύπτουν οι δηλούμενες οικογενειακές σχέσεις;',yesNo,'Έλεγξε συμφωνία ονοματεπωνύμου, στοιχείων γονέων και ημερομηνίας γέννησης στο ΟΠΣΥΔ και στο Μητρώο Πολιτών, καθώς και τις σχέσεις τέκνων/συζύγου.')
  )+'</div><div id="foreignFamilyFields">'+grid(
    input('family','foreignDate','Ημερομηνία έκδοσης αλλοδαπού πιστοποιητικού','date','max="2026-05-27"')+
    select('family','foreignReady','Διαθέτεις το πιστοποιητικό που αποδεικνύει τις δηλούμενες σχέσεις και την τυχόν απαιτούμενη μετάφραση / επικύρωση;')
  )+'</div>';
  function syncCertificate(p){
    const type=val(p,'certType'), validity=val(p,'validity');
    const known=['kepa','committee','supplement','legacy'].includes(type);
    const irreversible=$(fieldId(p,'validity')).querySelector('option[value=irreversible]');
    if(irreversible)irreversible.disabled=!['kepa','supplement'].includes(type);
    toggle(p,'validity',known);toggle(p,'validFrom',known&&type!=='legacy'&&validity==='dates');
    toggle(p,'validTo',known&&type!=='legacy'&&validity==='dates');
    toggle(p,'legacyDate',type==='legacy');toggle(p,'original',type==='supplement');
    toggle(p,'certificateReady',known);
  }
  function syncChild(el,index){
    const p=el.dataset.prefix;
    text(p+'-heading','Τέκνο '+(index+1));
    const remove=el.querySelector('[data-remove-child]');if(remove)remove.setAttribute('aria-label','Αφαίρεση τέκνου '+(index+1));
    // In a single-criterion view all previously relevant rows stay explicit;
    // a newly added row is preselected for the currently active criterion.
    toggle(p,'countClaim',usesChildren());toggle(p,'disabilityClaim',usesDisability());
    const count=usesChildren()&&checked(p,'countClaim'),dis=usesDisability()&&checked(p,'disabilityClaim');
    hidden(p+'-countFields',!count);hidden(p+'-familyFields',!count&&!dis);hidden(p+'-disabilityFields',!dis);
    const age=val(p,'age'), activity=val(p,'activity'),kind=val(p,'familyCase'),proof=val(p,'proof');
    toggle(p,'activity',age==='23to24');
    toggle(p,'activityProof',age==='23to24'&&['study','military'].includes(activity));
    toggle(p,'proof',['divorce','unmarried','separation'].includes(kind));
    toggle(p,'exclusive',kind==='unmarried'&&proof==='no');
    toggle(p,'declaration',kind==='unmarried'&&proof==='no'&&val(p,'exclusive')==='yes');
    toggle(p,'relationship',checked(p,'adopted'));
    syncCertificate(p);
    return count||dis;
  }
  function values(p,keys){const out={};keys.forEach(k=>out[k]=val(p,k));return out;}
  const certKeys=['percent','mental','marriage','certType','validity','validFrom','validTo','legacyDate','original','certificateReady'];
  const childKeys=['age','unmarried','custody','activity','activityProof','familyCase','relationship','proof','exclusive','declaration'];
  function collect(){
    return {criterion:criterionSelect.value,
      children:children().map(el=>{const p=el.dataset.prefix;return {...values(p,childKeys),adopted:checked(p,'adopted'),countClaim:usesChildren()&&checked(p,'countClaim'),disabilityClaim:usesDisability()&&checked(p,'disabilityClaim'),disability:values(p,certKeys)};}),
      candidate:{claim:usesDisability()&&checked('candidate','claim'),...values('candidate',certKeys)},
      spouse:{claim:usesDisability()&&checked('spouse','claim'),...values('spouse',certKeys)},
      family:values('family',['origin','request','identity','foreignDate','foreignReady'])
    };
  }
  const format=n=>Number(n).toLocaleString('el-GR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const stateLabel=r=>r.state==='no'?'Δεν πληροί το κριτήριο':r.state==='pending'?'Χρειάζεται απάντηση':r.ready?'Πληροί · αποδεικτικά δηλωμένα':'Πληροί · εκκρεμή αποδεικτικά';
  function badge(state,label){return '<span class="guide-state" data-state="'+state+'">'+esc(label)+'</span>';}
  function summaryLines(m){
    const d=m.declared,p=m.documented;
    const highest=x=>x.highest?x.highest.label+' ('+format(x.highest.percent)+'%)':'Κανένα επιλέξιμο ποσοστό';
    return ['Αριθμός τέκνων: '+d.children+' · '+format(d.childrenPoints)+' μόρια',
      'Αναπηρία: '+format(d.disabilityPoints)+' μόρια · '+highest(d),
      'Σύνολο βάσει απαντήσεων: '+format(d.points)+' μόρια',
      'Σύνολο με δηλωμένα αποδεικτικά: '+format(p.points)+' μόρια'+(p.highest?' · '+highest(p):'')];
  }
  function render(){
    const active=usesChildren()||usesDisability();
    showDocumentsBtn.disabled=!active;
    hidden('guideOutput',!active);hidden('guideEmpty',active);
    text('copyGuideStatus','');
    if(!active){
      latest=null;['declaredScore','childrenScore','disabilityScore','documentedScore'].forEach(id=>text(id,'—'));
      text('guideStatus','Επίλεξε κοινωνικό κριτήριο.');text('highestDisability','');
      ['personResults','documentChecklist','guidePrintSummary'].forEach(id=>text(id,''));
      return;
    }
    const m=latest=engine.calculate(collect()),d=m.declared,p=m.documented;
    text('declaredScore',format(d.points));text('childrenScore',format(d.childrenPoints));text('disabilityScore',format(d.disabilityPoints));text('documentedScore',format(p.points));
    text('highestDisability',d.highest?'Υψηλότερο επιλέξιμο: '+d.highest.label+' ('+format(d.highest.percent)+'%).':'Δεν έχει προκύψει επιλέξιμο ποσοστό αναπηρίας.');
    text('guideStatus',m.pending?'Υπάρχουν εκκρεμείς απαντήσεις ή αποδεικτικά.':m.rows.some(r=>r.state==='no')?'Ο έλεγχος ολοκληρώθηκε με μη επιλέξιμες δηλώσεις.':'Ο ενδεικτικός έλεγχος ολοκληρώθηκε.');
    $('guidePrintSummary').innerHTML='<strong>1ΓΕ/2026 · 2ΓΕ/2026 — αναφορά 27/05/2026</strong>'+summaryLines(m).map(x=>'<div>'+esc(x)+'</div>').join('');
    $('personResults').innerHTML=m.missingGroups.map(x=>'<p class="note">'+esc(x)+'</p>').join('')+m.rows.map(r=>
      '<div class="guide-result-row"><strong>'+esc(r.label)+'</strong><div>'+badge(r.state==='yes'&&!r.ready?'pending':r.state,stateLabel(r))+'</div>'+
      (r.kind==='disability'&&r.percent!==null?'<div>Ποσοστό: '+esc(format(r.percent))+'%'+(r===d.highest?' · χρησιμοποιείται για την εκτίμηση':'')+(r===p.highest?' · με δηλωμένα αποδεικτικά':'')+'</div>':'')+
      (r.reasons.length?'<ul>'+r.reasons.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
      '</div>').join('');
    $('documentChecklist').innerHTML=m.checklist.length?m.checklist.map(x=>
      '<li>'+badge(x.ready?'yes':'pending',x.ready?'Δηλωμένο ως διαθέσιμο':'Σε εκκρεμότητα')+'<div><strong>'+esc(x.title)+'</strong></div>'+
      (x.detail?'<p>'+esc(x.detail)+'</p>':'')+'<p class="cap">Αφορά: '+esc(x.scopes.join(' · '))+'</p></li>').join(''):'<li>Δεν προκύπτουν δικαιολογητικά από τις τρέχουσες δηλώσεις.</li>';
  }
  function updateVisibility(){
    const useCount=usesChildren(),useDis=usesDisability();
    hidden('childrenQuestions',!useCount&&!useDis);hidden('disabilityQuestions',!useDis);
    const activeChildren=children().map(syncChild).some(Boolean);
    ['candidate','spouse'].forEach(p=>{hidden(p+'-fields',!useDis||!checked(p,'claim'));syncCertificate(p);});
    hidden('familyQuestions',!activeChildren&&!(useDis&&checked('spouse','claim')));
    const origin=val('family','origin');
    hidden('greekFamilyFields',!['greek','both'].includes(origin));hidden('foreignFamilyFields',!['foreign','both'].includes(origin));
    render();
  }
  function changeCriterion(){
    if(usesChildren()&&!children().length)addChild();
    updateVisibility();
  }
  function enforcePercentLimit(el,clearMessage){
    if(!el||!el.hasAttribute('data-guide-percent'))return;
    const before=el.value;
    const after=engine.normalizePercentInput(before);
    if(after!==before){
      el.value=after;
      text(el.id+'-limit',after==='100'?'Μέγιστο επιτρεπτό ποσοστό: 100%. Η τιμή διορθώθηκε.':'Ελάχιστο επιτρεπτό ποσοστό: 0%. Η τιμή διορθώθηκε.');
    }else if(clearMessage){
      text(el.id+'-limit','');
    }
  }
  function reset(){
    root.querySelectorAll('select,input').forEach(e=>{if(e.type==='checkbox')e.checked=false;else e.value='';});
    root.querySelectorAll('.guide-percent-feedback').forEach(e=>{e.textContent='';});
    childRows.textContent='';latest=null;updateVisibility();criterionSelect.focus();
  }
  function copyText(m){
    return ['Εργαλειοθήκη Εκπαιδευτικού — Οδηγός δικαιολογητικών 1ΓΕ/2ΓΕ 2026','Ημερομηνία αναφοράς: 27/05/2026',...summaryLines(m),'','Έλεγχος ανά περίπτωση:',...m.missingGroups,...m.rows.map(r=>r.label+': '+stateLabel(r)+(r.reasons.length?' — '+r.reasons.join(' '):'')),'','Δικαιολογητικά:',...m.checklist.map(x=>(x.ready?'[Δηλωμένο] ':'[Εκκρεμότητα] ')+x.title+' — '+x.scopes.join(', ')+(x.detail?' · '+x.detail:'')),'','Ενδεικτικός έλεγχος με βάση τις δηλώσεις του χρήστη, όχι επίσημη έγκριση.'].join('\n');
  }
  async function copy(){
    if(!latest)return;
    const value=copyText(latest);
    try{
      if(global.navigator&&global.navigator.clipboard&&global.navigator.clipboard.writeText){await global.navigator.clipboard.writeText(value);}
      else{
        const t=document.createElement('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';root.appendChild(t);t.select();
        let ok=false;try{ok=document.execCommand('copy');}finally{t.remove();}if(!ok)throw new Error('copy failed');
      }
      text('copyGuideStatus','Η λίστα αντιγράφηκε.');
    }catch(e){text('copyGuideStatus','Η αντιγραφή δεν επιτράπηκε από τον φυλλομετρητή. Μπορείς να επιλέξεις το κείμενο ή να το εκτυπώσεις.');}
  }
  criterionSelect.addEventListener('change',changeCriterion);
  root.addEventListener('change',e=>{if(e.target!==criterionSelect){enforcePercentLimit(e.target,false);updateVisibility();}});
  root.addEventListener('input',e=>{if(e.target.tagName==='INPUT'&&(e.target.type==='number'||e.target.type==='date')){enforcePercentLimit(e.target,true);updateVisibility();}});
  $('addChildBtn').addEventListener('click',()=>addChild(true));
  childRows.addEventListener('click',e=>{
    const button=e.target.closest('[data-remove-child]');if(!button)return;
    const card=button.closest('.guide-person');if(card)card.remove();updateVisibility();$('addChildBtn').focus();
  });
  showDocumentsBtn.addEventListener('click',()=>{updateVisibility();$('result').focus({preventScroll:true});$('result').scrollIntoView({block:'start',behavior:'smooth'});});
  $('resetBtn').addEventListener('click',reset);
  $('copyGuideBtn').addEventListener('click',copy);
  $('printGuideBtn').addEventListener('click',()=>global.print());
  // Avoid restoring sensitive DOM values when returning via history (bfcache).
  global.addEventListener('pageshow',e=>{if(e.persisted)reset();});
  changeCriterion();
})(typeof window!=='undefined'?window:globalThis);
