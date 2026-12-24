<?php require_once __DIR__ . '/includes/config.php'; ?>
<!doctype html>
<html lang="el"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Λειτουργικές ανάγκες και κενά ΕΕΠ – ΕΒΠ | Εργαλειοθήκη Εκπαιδευτικού</title>
<meta name="description" content="Υπολογισμός λειτουργικών αναγκών και ενδεικτικών κενών ΕΕΠ και ΕΒΠ σε ΣΜΕΑΕ βάσει ΦΕΚ Β΄ 7608/2026.">
<?php require __DIR__ . '/includes/head-pwa.php'; ?>
<link rel="stylesheet" href="<?= htmlspecialchars(edu_asset_url('assets/common.css'), ENT_QUOTES, 'UTF-8') ?>">
<link rel="stylesheet" href="<?= htmlspecialchars(edu_asset_url('assets/eep-ebp.css'), ENT_QUOTES, 'UTF-8') ?>">
</head><body class="edu-ui edu-calc-standard">
<?php require_once __DIR__ . '/includes/header.php'; ?>
<main class="app app-box eep-shell" id="main-content">
  <header class="hero edu-legacy-hero"><h1>Λειτουργικές ανάγκες και κενά ΕΕΠ – ΕΒΠ</h1><p>Δημόσιες ΣΜΕΑΕ · Υ.Α. 166450/ΓΔ4 · ΦΕΚ Β΄ 7608/17-12-2026</p></header>
  <div class="eep-layout">
    <aside class="eep-card eep-params">
      <h2>Παράμετροι σεναρίου</h2>
      <label for="eepMode">Τρόπος υπολογισμού</label>
      <select id="eepMode"><option value="unit">Μία σχολική μονάδα</option><option value="combined">Συστεγαζόμενο Νηπιαγωγείο &amp; Δημοτικό</option></select>
      <div id="eepUnitA">
        <h3 id="eepAHeading" hidden>Ειδικό Νηπιαγωγείο</h3>
        <div id="eepSchoolWrap"><label for="eepSchool">Τύπος σχολικής μονάδας</label><select id="eepSchool"><option value="0">Ειδικό Νηπιαγωγείο</option><option value="1">Ειδικό Δημοτικό</option><option value="2">ΕΕΕΕΚ</option><option value="3" selected>ΕΝΕΕΓΥΛ / Ειδικά Γυμνάσια–Λύκεια</option></select></div>
        <label for="eepProfile">Λειτουργικό προφίλ</label><select id="eepProfile"><option value="general">Γενικό (Ι–ΙΙ)</option><option value="special">Κινητική / πολλαπλή αναπηρία (ΙΙΙ–IV)</option></select>
        <small>Άρθρο 3 §2: κατά κύριο λόγο μαθητές με κινητική ή πολλαπλή αναπηρία, βάσει ιδρυτικής πράξης ή προφίλ.</small>
        <label for="eepN">Ενεργά φοιτούντες μαθητές (myschool)</label>
        <div class="eep-step"><button id="eepMinus" type="button" aria-label="Μείωση μαθητών">−</button><input id="eepN" type="number" min="0" step="1" value="20"><button id="eepPlus" type="button" aria-label="Αύξηση μαθητών">+</button></div>
        <input id="eepRange" aria-label="Επιλογή αριθμού μαθητών έως 300" type="range" min="0" max="300" value="20">
        <div class="eep-presets"><button type="button" data-n="20">20</button><button type="button" data-n="50">50</button><button type="button" data-n="100">100</button><button type="button" data-n="101">101</button></div>
        <fieldset><legend>Ειδικές προβλέψεις</legend><label class="eep-check"><input id="eepH" type="checkbox"> ΣΜΕΑΕ μαθητών με αναπηρία ακοής</label><label class="eep-check"><input id="eepV" type="checkbox"> ΣΜΕΑΕ μαθητών με αναπηρία όρασης</label><small>Μόνο αν τεκμηριώνεται η προϋπόθεση του άρθρου 3 §4. Οι ειδικές προβλέψεις του ΙΙ δεν μεταφέρονται αυτόματα στο IV.</small></fieldset>
      </div>
      <div id="eepUnitB" hidden>
        <h3>Ειδικό Δημοτικό</h3>
        <label for="eepProfileB">Λειτουργικό προφίλ</label><select id="eepProfileB"><option value="general">Γενικό (Ι–ΙΙ)</option><option value="special">Κινητική / πολλαπλή αναπηρία (ΙΙΙ–IV)</option></select>
        <label for="eepNB">Ενεργά φοιτούντες μαθητές</label><input id="eepNB" type="number" min="1" step="1" value="4">
        <label class="eep-check"><input id="eepHB" type="checkbox"> Αναπηρία ακοής</label><label class="eep-check"><input id="eepVB" type="checkbox"> Αναπηρία όρασης</label>
        <label class="eep-check"><input id="eepEligible" type="checkbox"> Ίδιο ή άμεσα προσβάσιμο συγκρότημα, δυνατότητα κοινής κάλυψης σύμφωνα με άρθρο 6 §2–3.</label>
      </div>
      <fieldset><legend>Ιδιαίτερες συνθήκες</legend><label class="eep-check"><input id="eepExceptional" type="checkbox"> Υπάρχουν αυξημένες ανάγκες ή ειδικές συνθήκες (άρθρα 5–6).</label></fieldset>
      <div class="eep-note">Πληκτρολόγησε μόνο συγκεντρωτικούς αριθμούς. Δεν απαιτούνται ονόματα ή διαγνωστικά στοιχεία μαθητών.</div>
      <button id="eepReset" type="button" class="secondary">Επαναφορά</button>
    </aside>
    <section class="eep-results">
      <div class="eep-toolbar"><h2>Προσομοίωση στελέχωσης</h2><div><button id="eepCsv" type="button" class="secondary">Λήψη CSV</button><button id="eepPrint" type="button" class="secondary">Εκτύπωση</button></div></div>
      <div id="eepContext" class="eep-context" role="status"></div>
      <div class="eep-metrics" aria-live="polite">
        <div class="eep-card"><span>ΕΕΠ</span><strong id="eepTotal">—</strong><small>Άθροισμα ορισμένων τιμών</small></div>
        <div class="eep-card"><span>ΕΒΠ</span><strong id="ebpTotal">—</strong><small>Από το οικείο παράρτημα</small></div>
        <div class="eep-card eep-accent"><span>ΠΕ25 · Νοσηλευτές</span><strong id="eepNurse">—</strong><small id="eepRatio">Μαθητές ανά νοσηλευτή</small></div>
        <div class="eep-card"><span>Ενδεικτικά κενά</span><strong id="eepGaps">—</strong><small id="eepGapNote">Απαιτείται διαθέσιμο προσωπικό</small></div>
      </div>
      <p class="eep-notice" id="eepNotice" hidden role="status"></p>
      <section class="eep-card eep-table-card">
        <div class="eep-table-head"><div><h2>Αποτελέσματα ανά κλάδο</h2><p>Διαθέσιμο προσωπικό: μέλη πλήρους διαθέσιμης κάλυψης, χωρίς διπλομέτρηση. Κενό πεδίο = άγνωστο, 0 = κανένα.</p></div><button type="button" id="eepZero" class="secondary">Μηδενισμός προσωπικού</button></div>
        <div class="eep-scroll" tabindex="0" aria-label="Πίνακας ανά ειδικότητα"><table><thead><tr><th scope="col">Κλάδος / Ειδικότητα</th><th scope="col">Ανάγκες</th><th scope="col">Διαθέσιμοι</th><th scope="col">Κενά</th><th scope="col">Κλιμάκιο / πηγή</th><th scope="col">Μαθητές / άτομο</th></tr></thead><tbody id="eepRows"></tbody></table></div>
        <p class="eep-footnote">Η παύλα δηλώνει ότι δεν προκύπτει αριθμός από το κριτήριο ή δεν υπάρχουν επαρκή στοιχεία· δεν ισοδυναμεί με μηδενική ανάγκη. Τα σύνολα αφορούν μόνο αριθμητικά προσδιορισμένες ανάγκες.</p>
      </section>
      <section id="eepOwn" class="eep-card eep-own" hidden><h2>Αυτοτελής αποτύπωση (άρθρο 6 §1)</h2><div class="eep-scroll"><table><thead><tr><th>Κλάδος</th><th>Νηπιαγωγείο</th><th>Δημοτικό</th></tr></thead><tbody id="eepOwnRows"></tbody></table></div></section>
    </section>
  </div>
  <?php sourceCardStart(array('title' => 'Πηγές / Νομική βάση', 'title_id' => 'eepSourcesTitle')); ?>
    <?php sourceCardLinksStart(); ?>
    <?php sourceCardLink('https://www.especial.gr/wp-content/uploads/2026/12/fek-b-7608-17-12-2026.pdf', 'ΦΕΚ Β΄ 7608/17-12-2026 (πλήρες PDF)'); ?>
    <?php sourceCardLinksEnd(); ?>
    <p>Παραρτήματα Ι–IV, σελίδες 82577–82580.</p>
    <div class="eep-legal-articles">
        <details><summary>Άρθρα 1–4 · πεδίο και επικύρωση</summary><p>Τα κριτήρια αφορούν δημόσιες ΣΜΕΑΕ και λειτουργικές ανάγκες, όχι οργανικές θέσεις. Η σχολική μονάδα χρησιμοποιεί τους ενεργά φοιτούντες του myschool κατά την αποτύπωση, η Διεύθυνση επαληθεύει και η Περιφερειακή Διεύθυνση επικυρώνει.</p></details>
        <details id="eepDeviation"><summary>Άρθρο 5 · τεκμηριωμένη απόκλιση</summary><p>Επιπλέον προσωπικό μπορεί να εγκριθεί για ένα σχολικό έτος λόγω αυξημένων αναγκών υγείας, κινητικής/πολλαπλής αναπηρίας, προσανατολισμού/ασφαλούς μετακίνησης ή ιδιαίτερων κτιριακών συνθηκών. Δεν προκύπτει αυτόματος αριθμός.</p><p>Αίτημα μετά από πρόταση συλλόγου διδασκόντων: βασικές ανάγκες, πρόσθετος αριθμός ανά ειδικότητα, λόγος, συγκεντρωτικά ποσοτικά στοιχεία, υφιστάμενο προσωπικό και κατανομή έργου, ακάλυπτες ανάγκες και ανεπαρκείς εναλλακτικές λύσεις. Η Διεύθυνση εξετάζει την κάλυψη με διαθέσιμο προσωπικό και, αν δεν επαρκεί, εισηγείται στην Περιφερειακή Διεύθυνση για αιτιολογημένη απόφαση.</p></details>
        <details><summary>Άρθρο 6 · συστέγαση</summary><p>Διατηρείται η αυτοτελής αποτύπωση. Για Νηπιαγωγείο και Δημοτικό έως 14 μαθητές συνολικά, εφαρμόζεται το άθροισμα των μαθητών σε κάθε οικείο πίνακα και λαμβάνεται η μεγαλύτερη αριθμητική τιμή ανά κλάδο. Ελάχιστο 2 ΕΒΠ αν αυτοτελώς απαιτείται τουλάχιστον 1 σε κάθε μονάδα. Ειδικές ανάγκες ή ειδική στελέχωση ακοής/όρασης απαιτούν διοικητικό έλεγχο. Κοινή αξιοποίηση προϋποθέτει νόμιμο εβδομαδιαίο πρόγραμμα και διακριτή διοικητική πράξη.</p></details>
        <details><summary>Άρθρα 7–8 · παρακολούθηση</summary><p>Η Περιφερειακή Διεύθυνση συντάσσει ετήσια έκθεση έως 30 Ιουνίου. Τα παραρτήματα μπορούν να αναθεωρηθούν με νέα απόφαση.</p></details>
    </div>
        <p class="source-disclaimer">Ενδεικτικός υπολογισμός, όχι επικύρωση κενών ή δικαίωμα πρόσληψης. Για μερική διάθεση, ωράρια ή ήδη εγκεκριμένη απόκλιση απαιτείται ξεχωριστός υπηρεσιακός έλεγχος.</p>
  <?php sourceCardEnd(); ?>
  <noscript><p>Για τον διαδραστικό υπολογισμό απαιτείται JavaScript.</p></noscript>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
<script src="<?= htmlspecialchars(edu_asset_url('includes/eep-ebp-rules.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
<script src="<?= htmlspecialchars(edu_asset_url('assets/eep-ebp.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
<script src="<?= htmlspecialchars(edu_asset_url('assets/common.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
</body></html>
