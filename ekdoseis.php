<?php
// Independent of the shared header so a broken include can be diagnosed.
if (function_exists('ini_set')) ini_set('display_errors','0');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
function escRelease($s){return htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
$history=[
'3.23.0'=>['Ιστορικό και έλεγχος λειτουργίας','Ο αριθμός έκδοσης στο υποσέλιδο ανοίγει αυτή τη σελίδα. Μπορείς να ελέγξεις την εγκατάσταση και τα αποθηκευμένα αντίγραφα στη συσκευή σου.'],
'3.22.229'=>['Εργαλεία εκτός σύνδεσης και ημερολόγιο','Τα παλιότερα αντίγραφα διατηρούνται μέχρι να ολοκληρωθεί η ανανέωση. Στους διαγωνισμούς επιλέγεις υπενθυμίσεις 7 ή 1 ημέρα πριν, και τις δύο ή καμία.'],
'3.22.228'=>['Πηγές και μεταθέσεις','Έξι στοχευμένοι έλεγχοι πηγών και χωριστή παρουσίαση των προθεσμιών ανάκλησης ανά βαθμίδα.'],
'3.22.227'=>['Προσβασιμότητα και στατιστικά','Βελτιώθηκε η πλοήγηση με πληκτρολόγιο στα εργαλεία 33 και 34 και ο χειρισμός αποτυχίας καταγραφής.'],
'3.22.226'=>['Ενιαίος κατάλογος','Συνεχής αρίθμηση 1–42 και ένταξη των μαθητικών διαγωνισμών στον κατάλογο και στην αποθήκευση εκτός σύνδεσης.']
];
$checks=[];
function checkRelease($label,$test){
 global $checks;
 try{$value=$test();}catch(Throwable $e){$value=false;}
 $checks[$label]=$value;
}
checkRelease('PHP και έκδοση εφαρμογής',function(){
 require_once __DIR__.'/includes/config.php';
 return PHP_VERSION_ID>=70400 && defined('EDU_TOOLS_VERSION') && EDU_TOOLS_VERSION!=='unknown';
});
$ver=defined('EDU_TOOLS_VERSION')?EDU_TOOLS_VERSION:'unknown';
$paths=[];
checkRelease('Κατάλογος και αρχεία εργαλείων',function()use(&$paths){
 $catalog=require __DIR__.'/includes/tools-catalog.php';
 $items=$catalog['tools']??[];
 $nums=array_column($items,'number');sort($nums);
 if(!$items||$nums!==range(1,count($items)))return false;
 foreach($items as $item){
  $file=$item['href']??'';
  if(!preg_match('/^[a-z0-9-]+[.]php$/D',$file)||isset($paths[$file])||!isset($catalog['groups'][$item['group']])||!is_readable(__DIR__.'/'.$file))return false;
  $paths[$file]=true;
 }
 return count($paths).' εργαλεία';
});
checkRelease('Κοινά αρχεία εμφάνισης',function(){
 foreach(['includes/header.php','includes/footer.php','includes/head-pwa.php','includes/components/source-card.php','includes/components/page-hero.php','assets/common.css','assets/common.js','assets/pwa.js','assets/offline-manager.js','assets/offline-status.js'] as $name)
 if(!is_readable(__DIR__.'/'.$name)||!filesize(__DIR__.'/'.$name))return false;
 return true;
});
checkRelease('Λίστα σελίδων εκτός σύνδεσης',function()use($paths){
 $js=file_get_contents(__DIR__.'/assets/offline-registry.js');
 if(!preg_match('/pages: Object.freeze\((\[.*?\])\),/s',$js,$m)||!is_readable(__DIR__.'/service-worker.js'))return false;
 $pages=json_decode($m[1],true);
 if(!$pages||count($pages)!==count(array_unique($pages)))return false;
 $excluded=['kena-sxoleion-login.php','ypologismos-didaktikon-anagkon.php'];
 if(array_intersect($excluded,$pages)||array_diff(array_keys($paths),$excluded,$pages))return false;
 foreach($pages as $page)if(!preg_match('/^[a-z0-9-]+[.]php$/D',$page)||!is_readable(__DIR__.'/'.$page))return false;
 return count($pages).' σελίδες';
});
checkRelease('Δεδομένα διαγωνισμών',function(){
 $data=json_decode(file_get_contents(__DIR__.'/diagonismoi.json'),true);
 if(empty($data['year'])||empty($data['competitions'])||!is_array($data['competitions']))return false;
 $ids=[];
 foreach($data['competitions'] as $c){
 if(!isset($c['id'])||isset($ids[$c['id']])||empty($c['title'])||!is_array($c['events']??null)||!is_array($c['levels']??null))return false;
 $ids[$c['id']]=true;$keys=[];
 foreach($c['events'] as $e){
 if(empty($e['label']))return false;
 $key=$e['eventId']??$e['label'];if(isset($keys[$key]))return false;$keys[$key]=true;
 foreach(['date','until'] as $k)if(!empty($e[$k])&&(!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D',$e[$k],$m)||!checkdate($m[2],$m[3],$m[1])))return false;
 if(!empty($e['until'])&&(empty($e['date'])||$e['until']<$e['date']))return false;
 }}
 return count($ids).' διοργανώσεις';
});
checkRelease('Μητρώο πηγών',function(){
 require_once __DIR__.'/includes/legal-audit.php';
 $n=legalAuditSummaryCounts();
 return $n['total']>0?$n['total'].' εγγραφές · για επανέλεγχο '.$n['review_due']:false;
});
checkRelease('Στατιστικά · δυνατότητα εγγραφής',function(){
 require_once __DIR__.'/includes/analytics-store.php';
 $dir=eduAnalyticsDataDir();
 $file=$dir.'/'.date('Y-m').'.php';
 return is_dir($dir)&&is_writable($dir)&&(!file_exists($file)||(is_file($file)&&is_writable($file)));
});
$bad=count(array_filter($checks,function($v){return $v===false;}));
?>
<!doctype html><html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Εκδόσεις και έλεγχος λειτουργίας | Εργαλειοθήκη Εκπαιδευτικού</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#16344d;background:#f3f7fa;font:16px/1.55 system-ui,sans-serif}main{max-width:970px;margin:auto;padding:28px 16px}a{color:#145398}header{background:#12385b;color:white;border-radius:20px;padding:24px;margin:18px 0}header span{color:#a7f3e5;font-weight:bold}h1{font-size:clamp(24px,4vw,34px);line-height:1.2;margin:8px 0}h2{font-size:21px;margin:0 0 12px}h3{font-size:16px;margin:4px 0}p{margin:6px 0}section{background:white;border:1px solid #d6e1ea;border-radius:18px;padding:20px;align-self:start}.grid{display:grid;grid-template-columns:1.1fr 1fr;gap:16px}article,.row{border-top:1px solid #dce5eb;padding:12px 0}article p,small{font-size:14px;color:#415b70}b{color:#006a59}.row{display:flex;justify-content:space-between;gap:10px;font-size:14px}.row b{text-align:right}.warn{color:#973b08}button{border:none;background:#15549b;color:white;border-radius:10px;padding:12px;font:inherit;cursor:pointer;margin:8px 2px}button+button{background:#e8f0fa;color:#143b63}#device{background:#edf5fc;padding:12px;border-radius:10px;font-size:14px}a:focus-visible,button:focus-visible{outline:3px solid orange}@media(max-width:760px){.grid{grid-template-columns:1fr}section{padding:16px}}@media print{button,main>a{display:none}.grid{display:block}}
</style></head>
<body><main id="main-content"><a href="ergaleia.php">← Εργαλειοθήκη Εκπαιδευτικού</a>
<header><span>Έκδοση <?=escRelease($ver)?></span><h1>Εκδόσεις και έλεγχος λειτουργίας</h1><p>Δες τι άλλαξε και έλεγξε αν λειτουργούν τα βασικά μέρη της εφαρμογής.</p></header>
<div class="grid"><section><h2>Έλεγχος λειτουργίας</h2><div id="report">
<strong class="<?=$bad?'warn':''?>"><?=count($checks)-$bad?> από <?=count($checks)?> έλεγχοι εγκατάστασης επιτυχείς</strong>
<p><small>Έκδοση <?=escRelease($ver)?> · <?=gmdate('d/m/Y H:i')?> UTC</small></p>
<?php foreach($checks as $label=>$value):?><div class="row"><span><?=escRelease($label)?></span><b class="<?=$value===false?'warn':''?>"><?=$value===false?'Χρειάζεται έλεγχο':($value===true?'ΟΚ':escRelease($value))?></b></div><?php endforeach;?>
<div id="device" role="status">Ο έλεγχος της συσκευής απαιτεί JavaScript.</div></div>
<button onclick="location.reload()">Νέος έλεγχος</button><button id="copy">Αντιγραφή αναφοράς</button><p id="result" role="status"></p>
<small>Ο έλεγχος εξετάζει αρχεία, δομή δεδομένων και δικαιώματα εγγραφής. Δεν γράφει στατιστικά και δεν επαληθεύει τους υπολογισμούς. Η αναφορά μένει στη συσκευή σου.</small>
<p><a href="ergaleia.php#eduOfflineHeading">Ενημέρωση αποθηκευμένων σελίδων</a></p><a href="nomiki-epikairotita.php">Μητρώο πηγών</a></section>
<section><h2>Ιστορικό εκδόσεων</h2><small>19 Δεκεμβρίου 2026</small>
<?php foreach($history as $num=>$item):?><article><b><?=escRelease($num)?><?=$num===$ver?' · Τρέχουσα':''?></b><h3><?=escRelease($item[0])?></h3><p><?=escRelease($item[1])?></p></article><?php endforeach;?></section></div></main>
<script>
const device=document.querySelector('#device'),sw=navigator.serviceWorker;
let timer;
function refresh(){
 clearTimeout(timer);
 if(!sw||!sw.controller){device.textContent='Δεν υπάρχει ενεργή υπηρεσία offline σε αυτή τη σελίδα. Άνοιξε την αρχική σελίδα και δοκίμασε ξανά.';return}
 device.textContent='Έλεγχος αποθηκευμένων σελίδων…';
 timer=setTimeout(()=>device.textContent='Δεν απάντησε η υπηρεσία offline. Δοκίμασε ξανά.',6000);
 sw.controller.postMessage({type:'EDU_OFFLINE_GET_STATUS'});
}
if(sw){
 sw.addEventListener('controllerchange',refresh);
 sw.addEventListener('message',e=>{
 const d=e.data;if(e.source!==sw.controller||!d||d.type!=='EDU_OFFLINE_STATUS')return;
 clearTimeout(timer);
 device.textContent='Συσκευή · Έκδοση '+d.revision+' · '+d.saved.length+' από '+d.total+' σελίδες αποθηκευμένες.'+(d.revision!==<?=json_encode($ver)?>?' Διαφορετική έκδοση. Άνοιξε ξανά την αρχική σελίδα.':'')+(d.previous?' Για ανανέωση από προηγούμενες εκδόσεις '+d.previous+'.':'');
 });
}
refresh();
document.querySelector('#copy').onclick=async()=>{
 const r=document.querySelector('#report');try{await navigator.clipboard.writeText(r.innerText);document.querySelector('#result').textContent='Η αναφορά αντιγράφηκε.'}catch(e){const range=document.createRange();range.selectNodeContents(r);getSelection().removeAllRanges();getSelection().addRange(range);document.querySelector('#result').textContent='Επίλεξε Αντιγραφή για το επιλεγμένο κείμενο.'}
};
</script></body></html>
