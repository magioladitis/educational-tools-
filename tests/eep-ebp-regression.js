'use strict';
const assert=require('assert'),R=require('../includes/eep-ebp-rules.js');
let checks=0;function eq(a,b){assert.deepStrictEqual(a,b);checks++;}
const u=(school,n,profile='general',hearing=false,vision=false)=>({school,n,profile,hearing,vision});
const need=(unit,id)=>R.unit(unit).find(x=>x.id===id).need;
// Independent literal inclusive ends, transcribed from the published tables, not from thresholds.
const G={
 EBP:[[3,7,14,21,28,35,42,49,56,63],[3,7,14,21,30,40,50,60,70,80,90],[3,7,14,21,30,40,55,70,85,100,120,140,160,180,200,220],[15,40,80,130,180]],
 PE21:[[5,21,35],[5,28,70],[20,80,200],[40,150]],
 PE23:[[7,28],[7,35,70],[8,40,100,200],[10,50,120]],
 PE25:[[7,28],[7,35],[15,50],[20,100]],
 PE28:[[15],[26],[51],[101]],
 PE29:[[5,21,35],[5,28,70],[15,60,120,200],[40,150]],
 PE30:[[7,28],[7,35,70],[8,40,100,200],[10,50,120]],
 PE22:[[],[],[20,80,180],[15,80,180]],
 PE31V:[[],[],[],[]], PE31H:[[],[],[],[]]
};
const S={
 EBP:[[3,4,8,15,20],[3,4,8,15,20,25,30,36,42,50,60],[3,4,8,15,20,25,30,36,42,50,58,66,73,80,90,100],[3,4,8,15,20,25,30,36,42,50,60,70]],
 PE21:[[4,14],[4,21,42],[15,40],[7,35]],
 PE23:[[7,28],[7,28,60],[7,28,60],[7,28,60]],
 PE25:[[5],[4,28],[10,35],[7,30]],
 PE28:[[4,10,20],[4,10,30,60],[10,40],[4,10,30,60]],
 PE29:[[4,14],[4,21,42],[15,40],[7,35]],
 PE30:[[7,28],[7,28,60],[7,28,60],[7,28,60]],
 PE22:[[],[],[40,100],[20,80]],
 PE31V:[[],[],[2],[]], PE31H:[[],[],[],[]]
};
for(const [profile,table] of [['general',G],['special',S]])for(const [id,cols] of Object.entries(table))for(let school=0;school<4;school++)for(let n=0;n<=350;n++){
 const a=cols[school];let expected=null;
 if(a.length&&n>=a[0]){expected=1;for(let i=1;i<a.length;i++)if(n>a[i])expected++;}
 eq(need(u(school,n,profile),id),expected);
}
for(let school=0;school<4;school++){
 eq(need(u(school,1,'general',true),'PE21'),1);
 eq(need(u(school,200,'general',true),'PE21'),need(u(school,200),'PE21'));
 eq(need(u(school,20,'general',true),'PE31H'),1);
 eq(need(u(school,20,'general',false,true),'PE31V'),1);
 eq(need(u(school,1,'special',true,true),'PE31H'),null);
}
const screenshot=R.unit(u(3,20,'general',true));eq(screenshot.filter(x=>x.id!=='EBP').reduce((s,x)=>s+(x.need||0),0),6);eq(screenshot.find(x=>x.id==='EBP').need,1);
let c=R.combined(u(0,3),u(1,3),true,false);eq(c.rows.find(x=>x.id==='EBP').need,2);
eq(R.combined(u(0,7),u(1,7),true,false).rows.find(x=>x.id==='PE21').need,1);
eq(R.combined(u(0,7,'special'),u(1,7),true,false).rows.find(x=>x.id==='EBP').need,3);
eq(R.combined(u(0,7),u(1,8),true,false).rows,null);
eq(R.combined(u(0,6),u(1,4),false,false).rows,null);
eq(R.combined(u(0,6,'general',true),u(1,4),true,false).rows,null);
eq(R.combined(u(0,6),u(1,4),true,true).rows,null);
eq(R.gap(2,1),1);eq(R.gap(1,3),0);eq(R.gap(null,0),null);eq(R.gap(2,null),null);eq(R.gap(2,-1),null);eq(R.gap(2,0.5),null);
assert.throws(()=>R.unit(u(0,-1)));assert.throws(()=>R.unit(u(0,1.5)));assert.throws(()=>R.unit(u(4,4)));
console.log(checks+' assertions passed');
