<?php require_once __DIR__ . '/includes/config.php'; ?>
<!DOCTYPE html>
<html lang="el">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php require __DIR__ . '/includes/head-pwa.php'; ?>
  <title>Οδηγός δικαιολογητικών τέκνων και αναπηρίας</title>
  <link rel="stylesheet" href="<?php echo htmlspecialchars(edu_asset_url('assets/common.css'), ENT_QUOTES, 'UTF-8'); ?>">
  <link rel="stylesheet" href="<?php echo htmlspecialchars(edu_asset_url('assets/children-disability.css'), ENT_QUOTES, 'UTF-8'); ?>">
</head>
<body data-edu-draft-persist="off" class="edu-ui edu-calc-standard edu-page-children-disability">
<?php require_once __DIR__ . '/includes/header.php'; ?>
<?php require_once __DIR__ . '/includes/components/calculator-layout.php'; ?>
<div class="app" id="childrenDisabilityGuide">
<?php calculatorHero(array(
    'title' => 'Οδηγός δικαιολογητικών τέκνων και αναπηρίας',
    'intro' => 'Εξατομικευμένος έλεγχος κοινωνικών κριτηρίων και αποδεικτικών για τους πίνακες Γενικής Εκπαίδευσης.',
    'badges' => array('1ΓΕ/2026', '2ΓΕ/2026', 'Ημερομηνία αναφοράς: 27/05/2026')
)); ?>
<div class="note guide-date-note"><strong>Χρόνος αναφοράς:</strong> λήξη αιτήσεων ΑΣΕΠ 27/05/2026, ώρα 14:00. Η προθεσμία επικαιροποίησης δικαιολογητικών στο ΟΠΣΥΔ ήταν 29/05/2026, ώρα 14:00. Για άλλη προκήρυξη απαιτείται νέος έλεγχος.</div>
<noscript><p class="note">Για τον διαδραστικό έλεγχο χρειάζεται ενεργοποιημένη JavaScript.</p></noscript>
<?php calculatorColumnsStart(); ?>
<?php calculatorMainStart(array('id'=>'guideInputs')); ?>
  <?php calculatorCardStart(array('title'=>'Κοινωνικά κριτήρια')); ?>
    <div class="field">
      <label for="criterion">Ποιο κριτήριο θέλεις να ελέγξεις;</label>
      <select id="criterion" autocomplete="off">
        <option value="">— Επιλογή —</option>
        <option value="children">Αριθμός τέκνων</option>
        <option value="disability">Αναπηρία</option>
        <option value="both">Τέκνα και αναπηρία</option>
      </select>
    </div>
    <p class="cap">Δεν ζητούνται ονόματα, αριθμοί μητρώου ή διαγνώσεις. Οι απαντήσεις δεν αποθηκεύονται σε πρόχειρο και ο υπολογισμός γίνεται στη συσκευή σου.</p>
  <?php calculatorCardEnd(); ?>

  <?php calculatorCardStart(array('id'=>'childrenQuestions','title'=>'Τέκνα','attrs'=>array('hidden'=>true))); ?>
    <p class="cap">Πρόσθεσε ένα πλαίσιο για κάθε τέκνο που θέλεις να ελέγξεις. Το ίδιο τέκνο μπορεί να αφορά και τα δύο κριτήρια.</p>
    <div id="childRows"></div>
    <button class="secondary guide-add" type="button" id="addChildBtn">+ Προσθήκη τέκνου</button>
  <?php calculatorCardEnd(); ?>

  <?php calculatorCardStart(array('id'=>'disabilityQuestions','title'=>'Αναπηρία υποψηφίου / συζύγου','attrs'=>array('hidden'=>true))); ?>
    <p class="cap">Για αναπηρία τέκνου χρησιμοποίησε το αντίστοιχο πλαίσιο στην ενότητα «Τέκνα». Μοριοδοτείται μόνο το υψηλότερο επιλέξιμο ποσοστό.</p>
    <div id="adultDisabilities"></div>
  <?php calculatorCardEnd(); ?>

  <?php calculatorCardStart(array('id'=>'familyQuestions','title'=>'Πιστοποιητικό οικογενειακής κατάστασης','attrs'=>array('hidden'=>true))); ?>
    <p class="cap">Κοινός έλεγχος για τις δηλώσεις τέκνων ή συζύγου. Επίλεξε και τις δύο αρχές αν χρειάζονται διαφορετικά πιστοποιητικά.</p>
    <div id="familyFields"></div>
  <?php calculatorCardEnd(); ?>
  <div class="actions edu-actions">
    <button type="button" id="showDocumentsBtn" data-edu-primary-action="true" data-edu-result-target="#result" disabled>Δικαιολογητικά και αποτέλεσμα</button>
    <button type="button" class="secondary" id="resetBtn">Καθαρισμός</button>
  </div>
<?php calculatorMainEnd(); ?>
<?php calculatorResultsStart(array('id'=>'guideSummary')); ?>
  <h2>Εκτίμηση μορίων</h2>
  <?php calculatorScoreHeader(array('value_id'=>'declaredScore','value'=>'—','label'=>'Μόρια βάσει απαντήσεων')); ?>
  <div class="result-row"><span>Αριθμός τέκνων</span><strong id="childrenScore">—</strong></div>
  <div class="result-row"><span>Αναπηρία</span><strong id="disabilityScore">—</strong></div>
  <div class="result-row"><span>Με δηλωμένα αποδεικτικά</span><strong id="documentedScore">—</strong></div>
  <p class="cap" id="highestDisability"></p>
  <p id="guideStatus" class="note" role="status" aria-live="polite">Επίλεξε κοινωνικό κριτήριο.</p>
  <p class="cap">Η εκτίμηση με δηλωμένα αποδεικτικά δεν αποτελεί πιστοποίηση ή έγκριση από ΑΣΕΠ/ΟΠΣΥΔ.</p>
<?php calculatorResultsEnd(); ?>
<?php calculatorColumnsEnd(); ?>

<?php calculatorCardStart(array('id'=>'result','title'=>'Έλεγχος και λίστα δικαιολογητικών','attrs'=>array('tabindex'=>'-1'))); ?>
  <p id="guideEmpty" class="cap">Συμπλήρωσε τις επιλογές για να εμφανιστεί εδώ η εξατομικευμένη λίστα.</p>
  <div id="guideOutput" hidden>
    <div id="guidePrintSummary"></div>
    <h3>Ανά τέκνο / πρόσωπο</h3>
    <div id="personResults"></div>
    <h3>Συγκεντρωτική λίστα</h3>
    <p class="cap">Τα κοινά δικαιολογητικά εμφανίζονται μία φορά. Οι ενδείξεις βασίζονται αποκλειστικά στις απαντήσεις σου.</p>
    <ul class="guide-doc-list" id="documentChecklist"></ul>
    <div class="actions edu-actions guide-output-actions">
      <button type="button" class="secondary" id="copyGuideBtn">Αντιγραφή λίστας</button>
      <button type="button" class="secondary" id="printGuideBtn">Εκτύπωση / PDF</button>
    </div>
    <p id="copyGuideStatus" class="cap" role="status"></p>
  </div>
<?php calculatorCardEnd(); ?>
<p class="cap guide-disclaimer">Ενδεικτικός οδηγός για τις 1ΓΕ/2026 και 2ΓΕ/2026. Δεν υποκαθιστά την επίσημη προκήρυξη, τις οδηγίες του ΑΣΕΠ ή τον διοικητικό έλεγχο του ΟΠΣΥΔ.</p>
<?php sourceCardStart(); ?>
  <p>Προκηρύξεις ΑΣΕΠ <strong>1ΓΕ/2026 (ΦΕΚ ΑΣΕΠ 21/29.04.2026)</strong> και <strong>2ΓΕ/2026 (ΦΕΚ ΑΣΕΠ 22/29.04.2026)</strong>, Κεφάλαιο Γ΄ (κοινωνικά κριτήρια) και Κεφάλαιο Δ΄ (αποδεικτικά, αριθμός τέκνων και αναπηρία). Η αναζήτηση του ελληνικού πιστοποιητικού οικογενειακής κατάστασης γίνεται αυτεπάγγελτα μετά το σχετικό αίτημα στο ΟΠΣΥΔ.</p>
  <?php sourceCardLinksStart(); ?>
  <?php sourceCardLink('https://info.asep.gr/node/78700', '1ΓΕ/2026 — ΑΣΕΠ'); ?>
  <?php sourceCardLink('https://info.asep.gr/node/78701', '2ΓΕ/2026 — ΑΣΕΠ'); ?>
  <?php sourceCardLink('https://info.asep.gr/node/78799', 'Προθεσμίες και οδηγίες ΟΠΣΥΔ — ΑΣΕΠ'); ?>
  <?php sourceCardLinksEnd(); ?>
<?php sourceCardEnd(); ?>
</div>
<script src="<?php echo htmlspecialchars(edu_asset_url('includes/social-calculations.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<script src="<?php echo htmlspecialchars(edu_asset_url('includes/children-disability-documents.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<script src="<?php echo htmlspecialchars(edu_asset_url('includes/children-disability-documents-ui.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
<script src="<?php echo htmlspecialchars(edu_asset_url('assets/common.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
</body>
</html>
