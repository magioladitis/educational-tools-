/* ΥΑ 166450/ΓΔ4, ΦΕΚ Β 7608/17-12-2026, σ. 82577–82580.
 * Each array gives inclusive lower bounds, indexed by required headcount minus one.
 * No matching interval = null, not zero. Column order: kindergarten, primary, EEEEK, secondary.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EepEbpRules=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const schools=['Ειδικό Νηπιαγωγείο','Ειδικό Δημοτικό','ΕΕΕΕΚ','ΕΝΕΕΓΥΛ / Ειδικά Γυμνάσια–Λύκεια'];
const branches=[
 ['PE21','ΠΕ21','Λογοθεραπευτές'],['PE23','ΠΕ23','Ψυχολόγοι'],['PE25','ΠΕ25','Σχολικοί νοσηλευτές'],
 ['PE28','ΠΕ28','Φυσικοθεραπευτές'],['PE29','ΠΕ29','Εργοθεραπευτές'],['PE30','ΠΕ30','Κοινωνικοί λειτουργοί'],
 ['PE22','ΠΕ22','Επαγγελματικοί σύμβουλοι'],['PE31V','ΠΕ31 ΚΠΔΚΔ','Κινητικότητα, προσανατολισμός, δεξιότητες καθημερινής διαβίωσης'],
 ['PE31H','ΠΕ31 ΝΓ','Νοηματική γλώσσα'],['EBP','ΕΒΠ','Ειδικό βοηθητικό προσωπικό']
];
const general={
 EBP:[[3,8,15,22,29,36,43,50,57,64],[3,8,15,22,31,41,51,61,71,81,91],[3,8,15,22,31,41,56,71,86,101,121,141,161,181,201,221],[15,41,81,131,181]],
 PE21:[[5,22,36],[5,29,71],[20,81,201],[40,151]],
 PE23:[[7,29],[7,36,71],[8,41,101,201],[10,51,121]],
 PE25:[[7,29],[7,36],[15,51],[20,101]],
 PE28:[[15],[26],[51],[101]],
 PE29:[[5,22,36],[5,29,71],[15,61,121,201],[40,151]],
 PE30:[[7,29],[7,36,71],[8,41,101,201],[10,51,121]],
 PE22:[[],[],[20,81,181],[15,81,181]],
 PE31V:[[],[],[],[]], PE31H:[[],[],[],[]]
};
const special={
 EBP:[[3,5,9,16,21],[3,5,9,16,21,26,31,37,43,51,61],[3,5,9,16,21,26,31,37,43,51,59,67,74,81,91,101],[3,5,9,16,21,26,31,37,43,51,61,71]],
 PE21:[[4,15],[4,22,43],[15,41],[7,36]],
 PE23:[[7,29],[7,29,61],[7,29,61],[7,29,61]],
 PE25:[[5],[4,29],[10,36],[7,31]],
 PE28:[[4,11,21],[4,11,31,61],[10,41],[4,11,31,61]],
 PE29:[[4,15],[4,22,43],[15,41],[7,36]],
 PE30:[[7,29],[7,29,61],[7,29,61],[7,29,61]],
 PE22:[[],[],[40,101],[20,81]],
 PE31V:[[],[],[2],[]], PE31H:[[],[],[],[]]
};
function validUnit(u){return u&&Number.isInteger(u.school)&&u.school>=0&&u.school<4&&Number.isSafeInteger(u.n)&&u.n>=0&&['general','special'].includes(u.profile);}
function lookup(bounds,n){
 let k=0;while(k<bounds.length&&n>=bounds[k])k++;
 if(!k)return {need:null,basis:bounds.length?'Κάτω από '+bounds[0]+' μαθητές':'Δεν ορίζεται αριθμός στον πίνακα'};
 return {need:k,basis:k===bounds.length?'≥ '+bounds[k-1]+' μαθητές':bounds[k-1]+'–'+(bounds[k]-1)+' μαθητές'};
}
function unit(u,n=u.n){
 if(!validUnit(u)||!Number.isSafeInteger(n)||n<0)throw Error('Μη έγκυρα στοιχεία σχολείου');
 const s=u.profile==='special',table=s?special:general;
 return branches.map(([id,code,name])=>{
   const annex=id==='EBP'?(s?'ΙΙΙ':'Ι'):(s?'IV':'ΙΙ');
   let x=lookup(table[id][u.school],n);
   if(!s&&id==='PE21'&&u.hearing){if(x.need===null)x={need:1,basis:'Ελάχιστο 1 λόγω αναπηρίας ακοής'};else x.basis+=' · ελάχιστο 1 λόγω αναπηρίας ακοής';}
   if(!s&&id==='PE31V')x=u.vision?{need:1,basis:'Ειδική πρόβλεψη αναπηρίας όρασης'}:{need:null,basis:'Ειδική πρόβλεψη δεν εφαρμόζεται'};
   if(!s&&id==='PE31H')x=u.hearing?{need:1,basis:'Ειδική πρόβλεψη αναπηρίας ακοής'}:{need:null,basis:'Ειδική πρόβλεψη δεν εφαρμόζεται'};
   return {id,code,name,annex,...x};
 });
}
function combined(a,b,eligible,exceptional){
 const ownA=unit(a),ownB=unit(b),total=a.n+b.n;
 const sensory=a.hearing||a.vision||b.hearing||b.vision;
 let reason='';
 if(a.school!==0||b.school!==1||!eligible||a.n<1||b.n<1||total>14)reason='Απαιτούνται δύο συστεγαζόμενες μονάδες (Νηπιαγωγείο και Δημοτικό), με 1–14 ενεργούς μαθητές συνολικά και οι προϋποθέσεις του άρθρου 6.';
 else if(exceptional||sensory)reason='Άρθρο 6 §5: απαιτείται εξατομικευμένος διοικητικός έλεγχος· δεν εφαρμόζεται αυτόματα συνδυασμός.';
 if(reason)return {rows:null,ownA,ownB,total,reason};
 const x=unit(a,total),y=unit(b,total);
 const rows=x.map((r,i)=>{
   let need=r.need===null&&y[i].need===null?null:Math.max(r.need||0,y[i].need||0);
   let floor=false;
   if(r.id==='EBP'&&ownA[i].need>=1&&ownB[i].need>=1&&need<2){need=2;floor=true;}
   return {...r,need,annex:'Άρθρο 6 §3–4 / '+r.annex+' & '+y[i].annex,basis:'Νηπ.: '+(r.need??'—')+' ('+r.basis+'), Δημ.: '+(y[i].need??'—')+' ('+y[i].basis+')'+(floor?' · ελάχιστο 2 ΕΒΠ':'')};
 });
 return {rows,ownA,ownB,total,reason:''};
}
function gap(need,staff){return need===null||staff===null||!Number.isSafeInteger(staff)||staff<0?null:Math.max(0,need-staff);}
return {schools,branches,general,special,lookup,unit,combined,gap,validUnit};
});
