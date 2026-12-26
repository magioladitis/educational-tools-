<?php
// Diagnostics use shared navigation when it renders safely, with independent fallbacks.
if (function_exists('ini_set')) ini_set('display_errors','0');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
function escRelease($s){return htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
$history=[
'3.23.13'=>['Άδειες εκπαιδευτικών · 26/12/2026','Άρθρο 108 Ν. 5371/2026: ανατροφή τέκνων, προηγούμενες διευκολύνσεις, εξαιρέσεις ταυτόχρονης χρήσης και συναντήσεις με ΚΕ.Δ.Α.Σ.Υ./φορείς, με ισχύ από 18/09/2026. Χωριστή τεκμηρίωση για αναπληρωτές / ΙΔΟΧ.'],
'3.23.12'=>['Επικοινωνία και κοινοποίηση · 26/12/2026','Νέες επιλογές στο κοινό μενού και το υποσέλιδο: στοιχεία επικοινωνίας, αποθήκευση επαφής, QR, Facebook, Viber, WhatsApp, email, αντιγραφή και κοινοποίηση της Εργαλειοθήκης.'],
'3.23.11'=>['Όριο ποσοστού αναπηρίας · 26/12/2026','Στον οδηγό δικαιολογητικών το ποσοστό αναπηρίας περιορίζεται κατά την εισαγωγή στο διάστημα 0–100%, για υποψήφιο, σύζυγο και κάθε τέκνο, με σαφές μήνυμα αυτόματης διόρθωσης.'],
'3.23.10'=>['Οδηγός δικαιολογητικών τέκνων και αναπηρίας · 26/12/2026','Νέος διαδραστικός έλεγχος ανά τέκνο και πρόσωπο, μοριοδότηση με τους κανόνες 1ΓΕ/2ΓΕ 2026, έλεγχος ισχύος αποδεικτικών, συγκεντρωτική λίστα, αντιγραφή και εκτύπωση, χωρίς αποθήκευση των απαντήσεων.'],
'3.23.9'=>['Απόσπαση εξωτερικού — αυτόματη μοριοδότηση ανά χώρα · 26/12/2026','Δήλωση πιστοποιημένων γλωσσών μία φορά, αυτόματος βασικός ή εναλλακτικός πίνακας ανά προτίμηση βάσει Παραρτημάτων ΙΙ–ΙΙΙ, διακριτή δεύτερη γλώσσα και ξεχωριστός έλεγχος δίγλωσσης θέσης.'],
'3.23.8'=>['Χρονολόγιο υπηρεσιακών μεταβολών — αποσπάσεις εξωτερικού · 26/12/2026','Προστέθηκε η ετήσια διαδικασία νέων αποσπάσεων εκπαιδευτικών στο εξωτερικό για Π.Ε. και Δ.Ε., με τεκμηριωμένες περιόδους αιτήσεων 2020–2026 και ενδεικτική περίοδο παρακολούθησης για το 2027.'],
'3.23.7'=>['Απόσπαση εξωτερικού — δίγλωσση θέση και κωλύματα · 26/12/2026','Η άγνωστη ακόμη θέση δεν εμποδίζει τη μοριοδότηση. Ο έλεγχος δίγλωσσης διδασκαλίας εμφανίζεται με επιφύλαξη όπου απαιτείται επιβεβαίωση Γ1/C1. Τα κωλύματα εμφανίζονται δίπλα στο σχετικό πεδίο.'],
'3.23.6'=>['Ειδικό επιμίσθιο εξωτερικού · 26/12/2026','Νέα συχνή ερώτηση για την καταβολή επιμισθίου επιπλέον των τακτικών αποδοχών, με τους κανόνες του 2026 για τα έτη απόσπασης και συνδέσμους στα σχετικά ΦΕΚ. Οι υπολογισμοί παραμένουν ίδιοι.'],
'3.23.5'=>['Ενιαία εμφάνιση πηγών ΕΕΠ – ΕΒΠ · 25/12/2026','Η νομική τεκμηρίωση μεταφέρθηκε στο κοινό πτυσσόμενο πλαίσιο Πηγές / Νομική βάση, κάτω από τον υπολογιστή και σε όλο το πλάτος. Οι υπολογισμοί παραμένουν ίδιοι.'],
'3.23.4'=>['Διόρθωση εμφάνισης ΕΕΠ – ΕΒΠ · 25/12/2026','Διορθώθηκε η σύγκρουση του ID του κύριου περιεχομένου με την κοινή προσβασιμότητα, ώστε να εφαρμόζονται οι ειδικοί κανόνες διάταξης, οι κάρτες και η εκτύπωση. Οι υπολογισμοί δεν άλλαξαν.'],
'3.23.3'=>['Λειτουργικές ανάγκες και κενά ΕΕΠ – ΕΒΠ · 25/12/2026','Νέο εργαλείο 43 (BETA), με τα Παραρτήματα Ι–IV της ΥΑ 166450/ΓΔ4, υπολογισμό ενδεικτικών κενών, συνδυαστικό σενάριο συστέγασης, CSV και εκτύπωση.'],
'3.23.2'=>['Μαθητικοί διαγωνισμοί · 23/12/2026','Προστέθηκαν NextGen Innovators 2027 και Video-πειράματα στο Γυμνάσιο 2027 (ΠΑΝΕΚΦΕ), με προθεσμίες, συνδέσμους και εξαγωγή ημερολογίου με υπενθυμίσεις 7 και 1 ημέρα πριν. Διατηρήθηκε η ενημέρωση της 21/12.'],
'3.23.1'=>['Κοινή εμφάνιση εκδόσεων','Η σελίδα εκδόσεων απέκτησε την κοινή κεφαλίδα και το κοινό υποσέλιδο. Αν κάποια από τις εξαρτήσεις τους παρουσιάσει σφάλμα, διατηρεί απλή πλοήγηση και εμφανίζει το αποτέλεσμα του ελέγχου.'],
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
// Buffer each shared fragment separately. A failed include must not leave
// partially emitted markup or prevent the diagnostic report from rendering.
function releaseFragment($file, $marker, $endMarker = '') {
 $path=__DIR__.'/includes/'.$file;
 if(!is_readable($path)||!filesize($path))return null;
 $level=ob_get_level();
 ob_start();
 try {
  require $path;
  $html=ob_get_clean();
  if(!empty($eduHeaderIssues)||strpos($html,$marker)===false||
     ($endMarker!==''&&strpos($html,$endMarker)===false))return null;
  return $html;
 } catch(Throwable $e) {
  while(ob_get_level()>$level)ob_end_clean();
  if(function_exists('error_log'))error_log('[edu-release] Shared fragment failed: '.$file);
  return null;
 }
}
$sharedCss=function_exists('edu_asset_url')&&is_readable(__DIR__.'/assets/common.css')&&filesize(__DIR__.'/assets/common.css');
$releaseHead=$sharedCss?releaseFragment('head-pwa.php','rel="manifest"'):null;
$releaseHeader=$sharedCss?releaseFragment('header.php','class="edu-tools-global-header"','</header>'):null;
$releaseFooter=$sharedCss?releaseFragment('footer.php','class="edu-tools-global-footer"','</footer>'):null;
if(!$sharedCss||$releaseHead===null||$releaseHeader===null||$releaseFooter===null){
 $checks['Κοινά αρχεία εμφάνισης']=false;
}
$bad=count(array_filter($checks,function($v){return $v===false;}));
?>
<!doctype html><html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Εκδόσεις και έλεγχος λειτουργίας | Εργαλειοθήκη Εκπαιδευτικού</title>
<?php if($releaseHead!==null)echo $releaseHead; ?>
<?php if($sharedCss): ?><link rel="stylesheet" href="<?=escRelease(edu_asset_url('assets/common.css'))?>"><?php endif; ?>
<style>
*{box-sizing:border-box}
body.edu-page-releases{margin:0;color:#16344d;background:#f3f7fa;font:16px/1.55 Arial,Helvetica,sans-serif}
.release-page{max-width:1060px;margin:0 auto;padding:0 16px 24px}
.release-page a,.release-fallback-nav a,.release-fallback-footer a{color:#145398}
.release-hero{background:linear-gradient(135deg,#173b7a,#1f6feb);color:#fff;border-radius:18px;padding:28px;margin:18px 0;box-shadow:0 6px 20px rgba(28,39,55,.10)}
.release-hero span{display:inline-block;color:#dbeafe;font-weight:bold}
.release-hero h1{font-size:clamp(25px,4vw,36px);line-height:1.2;margin:8px 0;color:#fff}
.release-hero p{color:#e9f1ff}
.release-page h2{font-size:21px;margin:0 0 12px}
.release-page h3{font-size:16px;margin:4px 0}
.release-page p{margin:6px 0}
.release-page .release-card{background:white;border:1px solid #d6e1ea;border-radius:18px;padding:20px;align-self:start;min-width:0}
.release-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px}
.release-page article,.release-row{border-top:1px solid #dce5eb;padding:12px 0}
.release-page article p,.release-page small{font-size:14px;color:#415b70}
.release-page b{color:#006a59}
.release-row{display:flex;justify-content:space-between;gap:12px;font-size:14px;align-items:flex-start}
.release-row span{min-width:0}
.release-row b{text-align:right;max-width:48%;overflow-wrap:anywhere}
.release-page .warn{color:#973b08}
.release-page button{border:none;background:#15549b;color:white;border-radius:10px;padding:12px;font:inherit;cursor:pointer;margin:8px 2px}
.release-page button+button{background:#e8f0fa;color:#143b63}
#device{background:#edf5fc;padding:12px;border-radius:10px;font-size:14px}
.release-page a:focus-visible,.release-page button:focus-visible,.release-fallback-nav a:focus-visible{outline:3px solid orange}
.release-fallback-nav,.release-fallback-footer{max-width:1180px;margin:14px auto;padding:14px 16px;border:1px solid #d6e1ea;border-radius:12px;background:#fff;display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px}
.release-fallback-nav a:first-child{font-weight:bold}
.release-fallback-footer{justify-content:center;text-align:center}
.release-page .release-fallback-note{margin:0 0 16px;padding:12px 15px;border:1px solid #f1d0a6;border-radius:10px;background:#fff4df;color:#794313}
@media(max-width:760px){.release-grid{grid-template-columns:minmax(0,1fr)}.release-page .release-card{padding:16px}.release-hero{padding:20px}.release-page{padding-inline:10px}}
@media print{.release-page button,.release-fallback-nav,.edu-tools-global-header{display:none}.release-grid{display:block}}
</style></head>
<body class="edu-ui edu-calc-standard edu-page-releases">
<?php if($releaseHeader!==null): echo $releaseHeader; else: ?>
<nav class="release-fallback-nav" aria-label="Βασική πλοήγηση">
 <a href="ergaleia.php">← Εργαλειοθήκη Εκπαιδευτικού</a>
 <a href="ergaleia.php#tools-directory">Όλα τα εργαλεία</a>
 <a href="prothesmies.php">Προθεσμίες</a>
</nav>
<?php endif; ?>
<main id="main-content" class="release-page" tabindex="-1">
<section class="release-hero"><span>Έκδοση <?=escRelease($ver)?></span><h1>Εκδόσεις και έλεγχος λειτουργίας</h1><p>Δες τι άλλαξε και έλεγξε αν λειτουργούν τα βασικά μέρη της εφαρμογής.</p></section>
<?php if($releaseHead===null||$releaseHeader===null||$releaseFooter===null): ?>
<p class="release-fallback-note" role="status">Ορισμένα κοινά στοιχεία εμφάνισης δεν φορτώθηκαν. Ο διαγνωστικός έλεγχος παραμένει διαθέσιμος.</p>
<?php endif; ?>
<div class="release-grid"><section class="release-card"><h2>Έλεγχος λειτουργίας</h2><div id="report">
<strong class="<?=$bad?'warn':''?>"><?=count($checks)-$bad?> από <?=count($checks)?> έλεγχοι εγκατάστασης επιτυχείς</strong>
<p><small>Έκδοση <?=escRelease($ver)?> · <?=gmdate('d/m/Y H:i')?> UTC</small></p>
<?php foreach($checks as $label=>$value):?><div class="release-row"><span><?=escRelease($label)?></span><b class="<?=$value===false?'warn':''?>"><?=$value===false?'Χρειάζεται έλεγχο':($value===true?'ΟΚ':escRelease($value))?></b></div><?php endforeach;?>
<div id="device" role="status">Ο έλεγχος της συσκευής απαιτεί JavaScript.</div></div>
<button onclick="location.reload()">Νέος έλεγχος</button><button id="copy">Αντιγραφή αναφοράς</button><p id="result" role="status"></p>
<small>Ο έλεγχος εξετάζει αρχεία, δομή δεδομένων και δικαιώματα εγγραφής. Δεν γράφει στατιστικά και δεν επαληθεύει τους υπολογισμούς. Η αναφορά μένει στη συσκευή σου.</small>
<p><a href="ergaleia.php#eduOfflineHeading">Ενημέρωση αποθηκευμένων σελίδων</a></p><a href="nomiki-epikairotita.php">Μητρώο πηγών</a></section>
<section class="release-card"><h2>Ιστορικό εκδόσεων</h2><small>19 Δεκεμβρίου 2026</small>
<?php foreach($history as $num=>$item):?><article><b><?=escRelease($num)?><?=$num===$ver?' · Τρέχουσα':''?></b><h3><?=escRelease($item[0])?></h3><p><?=escRelease($item[1])?></p></article><?php endforeach;?></section></div></main>
<?php if($releaseFooter!==null): echo $releaseFooter; else: ?>
<footer class="release-fallback-footer">
 <span>Μάριος Μαγιολαδίτης · Εργαλειοθήκη Εκπαιδευτικού</span>
 <a href="nomiki-epikairotita.php">Νομική επικαιρότητα</a>
 <a href="statistika-idiotikotita.php">Στατιστικά &amp; ιδιωτικότητα</a>
 <span>Έκδοση <?=escRelease($ver)?></span>
</footer>
<?php endif; ?>
<?php if($sharedCss&&is_readable(__DIR__.'/assets/common.js')): ?>
<script src="<?=escRelease(edu_asset_url('assets/common.js'))?>" defer></script>
<?php endif; ?>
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
