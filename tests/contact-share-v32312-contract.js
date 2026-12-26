'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const php=read('epikoinonia.php'),header=read('includes/header.php'),footer=read('includes/footer.php'),config=read('includes/config.php'),script=read('assets/contact-share.js');
const publicUrl=config.match(/define\('EDU_TOOLS_PUBLIC_URL', '([^']+)'\)/)[1];
const email=config.match(/define\('EDU_TOOLS_CONTACT_EMAIL', '([^']+)'\)/)[1];
const vcard=read('assets/contact-marios.vcf');
assert.match(header,/href="epikoinonia.php#contact"/);assert.match(header,/href="epikoinonia.php#share"/);assert.match(header,/data-edu-share/);
assert.match(footer,/href="epikoinonia.php#contact"/);
assert.ok(vcard.includes('EMAIL;TYPE=INTERNET:'+email+'\r\n')&&vcard.includes('URL:'+publicUrl+'\r\n'));
assert.ok(vcard.startsWith('BEGIN:VCARD\r\n')&&vcard.endsWith('END:VCARD\r\n'));
for(const target of ['www.facebook.com/sharer/sharer.php','viber://forward','api.whatsapp.com/send','mailto:?subject='])assert.ok(php.includes(target));
for(const file of ['contact-vcard-qr.png','toolbox-share-qr.png'])assert.ok(fs.readFileSync(path.join(root,'assets/icons',file)).subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')));
assert.match(php,/readonly value="<\?= \$contactH\(\$publicUrl\) \?>"/);assert.ok(!script.includes('location.href'));
function setup(navigator,execCommand=()=>false){
  const element=()=>({hidden:true,textContent:'',value:publicUrl,events:{},addEventListener(e,fn){this.events[e]=fn;},focus(){this.focused=true;},select(){this.selected=true;}});
  const dom={shareUrl:element(),copyShare:element(),nativeShare:element(),shareStatus:element()};
  const ctx={navigator,document:{readyState:'complete',getElementById:id=>dom[id],execCommand}};
  vm.runInNewContext(script,ctx);
  return dom;
}
(async()=>{
  let copied,shared;
  const d=setup({clipboard:{writeText:async x=>{copied=x;}},share:async x=>{shared=x;}});
  assert.equal(d.copyShare.hidden,false);assert.equal(d.nativeShare.hidden,false);
  d.copyShare.events.click();await Promise.resolve();assert.equal(copied,publicUrl);assert.match(d.shareStatus.textContent,/αντιγράφηκε/);
  d.nativeShare.events.click();await Promise.resolve();assert.equal(shared.url,publicUrl);
  const noNative=setup({},()=>false);assert.equal(noNative.nativeShare.hidden,true);
  noNative.copyShare.events.click();assert.equal(noNative.shareUrl.selected,true);assert.match(noNative.shareStatus.textContent,/επιλεγεί/);
  const denied=setup({clipboard:{writeText:async()=>{throw new Error('denied');}}},()=>true);
  denied.copyShare.events.click();await Promise.resolve();await Promise.resolve();assert.match(denied.shareStatus.textContent,/αντιγράφηκε/);
  console.log('PASS contact menu, contact vCard, QR assets, canonical links, copy and native share with fallback');
})().catch(err=>{console.error(err);process.exit(1)});
