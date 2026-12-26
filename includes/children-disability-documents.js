/* 1ΓΕ/2026–2ΓΕ/2026, Κεφ. Γ' κοινωνικά κριτήρια και Κεφ. Δ' παρ. 6–7.
 * DOM-free guide: distinguishes substantive criteria from evidence readiness.
 * Shared scoring uses EducationSocial.calculate; no storage or network.
 */
(function(global){
  'use strict';
  const CYCLE=Object.freeze({
    label:'1ΓΕ/2026 · 2ΓΕ/2026', deadline:'2026-05-27', deadlineLabel:'27/05/2026',
    foreignEarliest:'2026-02-27', opsydDeadline:'2026-05-29'
  });
  const doc=(title,ready,detail='')=>({title,ready:!!ready,detail});
  const validDate=v=>{
    if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
    const d=new Date(v+'T00:00:00Z');
    return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
  };
  function allReady(docs){return docs.every(d=>d.ready);}
  function familyDocs(f={}){
    const out=[];
    const greek=f.origin==='greek'||f.origin==='both';
    const foreign=f.origin==='foreign'||f.origin==='both';
    if(!greek&&!foreign)return [doc('Πιστοποιητικό οικογενειακής κατάστασης — προσδιόρισε την αρχή έκδοσης',false,'Για ελληνική αρχή γίνεται αυτεπάγγελτη αναζήτηση. Για αλλοδαπή αρχή προσκομίζεται πιστοποιητικό.')];
    if(greek){
      out.push(doc('Αυτεπάγγελτη αναζήτηση ελληνικού πιστοποιητικού οικογενειακής κατάστασης',
        f.request==='yes'&&f.identity==='yes',
        (f.request==='yes'?'Δηλώθηκε ότι έχει υποβληθεί αίτημα επικαιροποίησης στο ΟΠΣΥΔ.':'Υποβολή σχετικού αιτήματος επικαιροποίησης στο ΟΠΣΥΔ.')+' '+
        (f.identity==='yes'?'Δηλώθηκε συμφωνία στοιχείων και επαρκή στοιχεία συγγενικής σχέσης.':'Έλεγξε ή διόρθωσε τα στοιχεία του/της υποψηφίου/ας (ονοματεπώνυμο, γονείς, ημερομηνία γέννησης) στον ΟΠΣΥΔ ή στο Μητρώο Πολιτών μέσω του Δήμου, και έλεγξε ότι προκύπτουν οι δηλούμενες συγγενικές σχέσεις.')));
    }
    if(foreign){
      const inRange=validDate(f.foreignDate)&&f.foreignDate>=CYCLE.foreignEarliest&&f.foreignDate<=CYCLE.deadline;
      out.push(doc('Πιστοποιητικό οικογενειακής κατάστασης αλλοδαπής αρχής',inRange&&f.foreignReady==='yes',
        'Για τις 1ΓΕ/2ΓΕ 2026: έκδοση από 27/02/2026 έως τη λήξη των αιτήσεων ΑΣΕΠ στις 27/05/2026 (14:00).'+
        (inRange?' Η δηλωμένη ημερομηνία εμπίπτει στο τρίμηνο.':' Δεν έχει επιβεβαιωθεί αποδεκτή ημερομηνία έκδοσης.')+
        (f.foreignReady==='yes'?'':' Επιβεβαίωσε ότι διαθέτεις το πιστοποιητικό με τις δηλούμενες συγγενικές σχέσεις και την τυχόν απαιτούμενη μετάφραση/επικύρωση.')));
    }
    return out;
  }
  function specialDocs(c={}){
    const kind=c.familyCase;
    const relationship=(c.adopted||kind==='adopted')?[doc('Επιβεβαίωση νόμιμης συγγενικής σχέσης',c.relationship==='yes',
      'Τα υιοθετημένα ή νομίμως αναγνωρισμένα τέκνα συνυπολογίζονται με τους ίδιους όρους. Εάν η σχέση δεν προκύπτει από το οικογενειακό πιστοποιητικό, απαιτείται έλεγχος του κατάλληλου αποδεικτικού.')]:[];
    if(kind==='ordinary'||kind==='adopted')return relationship;
    return [...relationship,...custodyDocs(c)];
  }
  function custodyDocs(c){
    const kind=c.familyCase;
    if(!['divorce','unmarried','separation'].includes(kind))return [doc('Ειδική οικογενειακή κατάσταση',false,'Επιβεβαίωσε αν χρειάζεται πρόσθετη απόδειξη γονικής μέριμνας και επιμέλειας.')];
    if(c.proof==='yes')return [doc('Αποδεικτικό γονικής μέριμνας και επιμέλειας',true,'Δικαστική απόφαση, συμβολαιογραφική πράξη λύσης γάμου, έγγραφη συμφωνία, κοινή ψηφιακή δήλωση ή άλλη αποδεκτή συμφωνία, κατά περίπτωση.')];
    if(kind==='unmarried'&&c.proof==='no'&&c.exclusive==='yes')return [doc('Υπεύθυνη Δήλωση αποκλειστικής άσκησης γονικής μέριμνας',c.declaration==='yes',
      'Μόνο για τέκνο χωρίς γάμο και χωρίς σύμφωνο συμβίωσης, όταν δεν υπάρχει προβλεπόμενο αποδεικτικό και ασκείται πράγματι αποκλειστικά η γονική μέριμνα έως τη λήξη της αίτησης ή ασκούνταν μέχρι την ενηλικίωση.')];
    return [doc('Αποδεικτικό γονικής μέριμνας και επιμέλειας',false,
      kind==='separation'?'Σε περίπτωση διάστασης έλεγξε την πραγματική ρύθμιση γονικής μέριμνας και επιμέλειας και τα τυχόν απαιτούμενα δικαιολογητικά.':
      'Έλεγξε την ειδική περίπτωση και το προβλεπόμενο αποδεικτικό. Η ειδική Υπεύθυνη Δήλωση δεν υποκαθιστά γενικά τη δικαστική απόφαση ή συμφωνία.')];
  }
  function childRule(c={}){
    const reasons=[],pending=[];
    if(c.age==='25plus')reasons.push('Έχει συμπληρωθεί το 25ο έτος.');
    else if(c.age==='23to24'){
      if(c.activity==='none')reasons.push('Στα 23–24 έτη απαιτούνται επιλέξιμες σπουδές ή στρατιωτική θητεία.');
      else if(!['study','military'].includes(c.activity))pending.push('Επιβεβαίωσε σπουδές ή στρατιωτική θητεία.');
    }else if(c.age!=='under23')pending.push('Επιβεβαίωσε την ηλικία κατά τη λήξη της αίτησης.');
    if(c.unmarried==='no')reasons.push('Το τέκνο δεν είναι άγαμο.');
    else if(c.unmarried!=='yes')pending.push('Επιβεβαίωσε ότι το τέκνο είναι άγαμο.');
    if(c.custody==='no')reasons.push('Δεν καλύπτεται η προϋπόθεση γονικής μέριμνας και επιμέλειας.');
    else if(c.custody!=='yes')pending.push('Επιβεβαίωσε τη γονική μέριμνα και επιμέλεια.');
    return {state:reasons.length?'no':pending.length?'pending':'yes',reasons:[...reasons,...pending]};
  }
  function certificate(c={}){
    let ready=false, detail='';
    const type=c.certType;
    if(type==='none')return doc('Αποδεκτό πιστοποιητικό αναπηρίας',false,'Δεν δηλώθηκε διαθέσιμο πιστοποιητικό.');
    if(type==='legacy'){
      ready=validDate(c.legacyDate)&&c.legacyDate<'2011-09-01'&&c.validity==='indefinite'&&c.certificateReady==='yes';
      return doc('Γνωμάτευση προ της 01/09/2011',ready,'Από αρμόδια παλαιά πρωτοβάθμια υγειονομική επιτροπή και με επ’ αόριστον κρίση.');
    }
    if(!['kepa','committee','supplement'].includes(type))return doc('Αποδεκτό πιστοποιητικό αναπηρίας',false,'Επιβεβαίωσε τον φορέα και το είδος πιστοποίησης.');
    if(c.validity==='indefinite'){
      ready=true; detail='Δηλώθηκε ισχύς εφ’ όρου ζωής/επ’ αόριστον.';
    }else if(c.validity==='irreversible'&&['kepa','supplement'].includes(type)){
      ready=true; detail='Δηλώθηκε μη αναστρέψιμη πάθηση στην τελική κρίση ΚΕΠΑ.';
    }else if(c.validity==='dates'){
      ready=validDate(c.validFrom)&&validDate(c.validTo)&&c.validFrom<=CYCLE.deadline&&c.validTo>=CYCLE.deadline&&c.validFrom<=c.validTo;
      detail=ready?'Η δηλωμένη περίοδος ισχύος καλύπτει την 27/05/2026.':'Η περίοδος δεν καλύπτει με βεβαιότητα τη λήξη της αίτησης ΑΣΕΠ (27/05/2026).';
    }else detail='Επιβεβαίωσε τη χρονική ισχύ της πιστοποίησης κατά τη λήξη της αίτησης.';
    if(type==='supplement'){
      ready=ready&&c.original==='yes';
      detail+=' Η συμπληρωματική βεβαίωση χωρίς διάρκεια ισχύος δεν επαρκεί μόνη της· χρειάζεται και η αρχική γνωμάτευση όπου αναγράφεται η ισχύς.';
    }
    ready=ready&&c.certificateReady==='yes';
    if(c.certificateReady!=='yes')detail+=' Επιβεβαίωσε ότι διαθέτεις το απαιτούμενο αποδεικτικό.';
    return doc(type==='kepa'?'Πιστοποιητικό ΚΕΠΑ':type==='committee'?'Πιστοποιητικό αποδεκτής Ανώτατης Υγειονομικής Επιτροπής':'Αρχική και συμπληρωματική βεβαίωση ΚΕΠΑ',ready,detail);
  }
  // Keep the user's valid decimal text and blank input intact. Clamp only
  // out-of-range numbers entered through the guide fields, before scoring.
  function normalizePercentInput(raw){
    const value=String(raw==null?'':raw);
    if(value.trim()===''||!Number.isFinite(Number(value)))return value;
    const n=Number(value);
    return n<0||n>100?String(global.EducationSocial.clampPercent(n)):value;
  }
  function disabilityRule(person,c={}){
    const reasons=[],pending=[];
    const raw=c.percent;
    const n=raw===''||raw==null?NaN:Number(raw);
    const valid=Number.isFinite(n)&&n>=0&&n<=100;
    if(!valid)pending.push('Συμπλήρωσε έγκυρο ποσοστό από 0 έως 100%.');
    else if(n<global.EducationSocial.RULES.minDisabilityPercent)reasons.push('Ποσοστό μικρότερο από 50%.');
    if(person==='candidate'){
      if(c.mental==='yes')reasons.push('Για τον/την υποψήφιο/α δεν μοριοδοτείται ποσοστό που οφείλεται, έστω εν μέρει, σε ψυχική πάθηση.');
      else if(c.mental!=='no')pending.push('Επιβεβαίωσε την προϋπόθεση για ψυχική πάθηση.');
    }
    if(person==='spouse'){
      if(c.marriage==='no')reasons.push('Ο έγγαμος βίος δεν έχει συμπληρώσει 4 έτη.');
      else if(c.marriage!=='yes')pending.push('Επιβεβαίωσε τετραετία έγγαμου βίου κατά τη λήξη της αίτησης.');
    }
    return {state:reasons.length?'no':pending.length?'pending':'yes',reasons:[...reasons,...pending],percent:valid?n:null};
  }
  function calculate(options={}){
    const useChildren=['children','both'].includes(options.criterion);
    const useDisability=['disability','both'].includes(options.criterion);
    const children=Array.isArray(options.children)?options.children:[];
    const family=familyDocs(options.family);
    const rows=[];
    function addCount(c,i){
      const rule=childRule(c);
      const docs=rule.state==='no'?[]:[...family,...specialDocs(c)];
      if(rule.state!=='no'&&c.age==='23to24'&&c.activity==='study')docs.push(doc('Βεβαίωση σπουδών από το οικείο ίδρυμα',c.activityProof==='yes','Α.Ε.Ι. ημεδαπής ή ομοταγές ίδρυμα αλλοδαπής.'));
      if(rule.state!=='no'&&c.age==='23to24'&&c.activity==='military')docs.push(doc('Βεβαίωση υπηρεσίας από τη στρατιωτική μονάδα',c.activityProof==='yes'));
      rows.push({kind:'count',label:'Τέκνο '+(i+1)+' · αριθμός τέκνων',state:rule.state,reasons:rule.reasons,ready:rule.state==='yes'&&allReady(docs),docs});
    }
    function addDisability(person,c,label,child){
      const rule=disabilityRule(person,c);
      const docs=rule.state==='no'?[]:[certificate(c),...(person==='candidate'?[]:family),...(child?specialDocs(child):[])];
      rows.push({kind:'disability',person,label,state:rule.state,reasons:rule.reasons,percent:rule.percent,ready:rule.state==='yes'&&allReady(docs),docs});
    }
    if(useChildren)children.forEach((c,i)=>{if(c.countClaim)addCount(c,i);});
    if(useDisability){
      if(options.candidate&&options.candidate.claim)addDisability('candidate',options.candidate,'Υποψήφιος/α · αναπηρία');
      if(options.spouse&&options.spouse.claim)addDisability('spouse',options.spouse,'Σύζυγος · αναπηρία');
      children.forEach((c,i)=>{if(c.disabilityClaim)addDisability('child',c.disability||{},'Τέκνο '+(i+1)+' · αναπηρία',c);});
    }
    function score(predicate){
      const selected=rows.filter(predicate);
      const highest=selected.filter(x=>x.kind==='disability').sort((a,b)=>b.percent-a.percent)[0]||null;
      const model=global.EducationSocial.calculate({
        children:selected.filter(x=>x.kind==='count').length,
        uncappedChildren:true,
        candidateDisability:highest&&highest.person==='candidate'?highest.percent:0,
        spouseDisability:highest&&highest.person==='spouse'?highest.percent:0,
        childDisability:highest&&highest.person==='child'?highest.percent:0,
        marriageYears4Plus:true,candidateMentalCondition:false
      });
      return {points:model.points,childrenPoints:model.childrenPoints,disabilityPoints:model.disabilityPoints,highest,children:model.children};
    }
    const declared=score(r=>r.state==='yes');
    const documented=score(r=>r.ready);
    // Consolidate common family documents but keep scopes of individual evidence.
    const checklist=new Map();
    rows.forEach(r=>r.docs.forEach(d=>{
      const scope=family.includes(d)?'common-family':r.label.split(' · ')[0];
      const key=[scope,d.title,d.detail,d.ready].join('|');
      if(!checklist.has(key))checklist.set(key,{...d,scopes:[]});
      checklist.get(key).scopes.push(r.label);
    }));
    const missingGroups=[];
    if(useChildren&&!rows.some(r=>r.kind==='count'))missingGroups.push('Δεν έχει δηλωθεί τέκνο για μοριοδότηση αριθμού τέκνων.');
    if(useDisability&&!rows.some(r=>r.kind==='disability'))missingGroups.push('Δεν έχει δηλωθεί πρόσωπο για μοριοδότηση αναπηρίας.');
    return {rows,declared,documented,checklist:Array.from(checklist.values()),missingGroups,
      pending:missingGroups.length>0||rows.some(r=>r.state==='pending'||r.state==='yes'&&!r.ready)};
  }
  global.ChildrenDisabilityDocuments=Object.freeze({CYCLE,calculate,childRule,disabilityRule,normalizePercentInput,certificate,familyDocs,specialDocs});
})(typeof window!=='undefined'?window:globalThis);
