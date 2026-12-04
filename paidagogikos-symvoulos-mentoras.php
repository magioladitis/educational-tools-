<?php require_once __DIR__ . '/includes/config.php'; ?>
<?php require_once __DIR__ . '/includes/components/calculator-layout.php'; ?>
<!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Παιδαγωγικός Σύμβουλος – Μέντορας | Εργαλειοθήκη Εκπαιδευτικού</title>
<meta name="description" content="Έλεγχος προϋπηρεσίας, υπολογισμός μορίων και αριθμού μεντόρων ανά σχολική μονάδα.">
<?php require __DIR__ . '/includes/head-pwa.php'; ?>
<link rel="stylesheet" href="<?= htmlspecialchars(edu_asset_url('assets/common.css'), ENT_QUOTES, 'UTF-8') ?>">
</head>
<body class="edu-ui edu-calc-standard">
<?php require_once __DIR__ . '/includes/header.php'; ?>
<?php calculatorContainerStart(array('class' => 'app app-box edu-modernized')); ?>
<?php calculatorHero(array(
    'class' => 'hero edu-legacy-hero',
    'title' => 'Παιδαγωγικός Σύμβουλος – Μέντορας',
    'intro_html' => 'Έλεγχος προϋποθέσεων ορισμού, αριθμού μεντόρων και μορίων επιλογής για την Πρωτοβάθμια και τη Δευτεροβάθμια Εκπαίδευση.'
)); ?>
<?php calculatorColumnsStart(); ?>
<?php calculatorMainStart(); ?>
<form id="mentorForm">
  <section class="card" aria-labelledby="mentorSchool">
    <h2 id="mentorSchool">Σχολική μονάδα</h2>
    <div class="field-grid">
      <div class="field">
        <label for="mentorSchoolType">Βαθμίδα και οργανικότητα σχολείου</label>
        <select id="mentorSchoolType" name="school" required>
          <option value="">Επίλεξε σχολική μονάδα</option>
          <option value="primarySmall">Πρωτοβάθμια έως 5θέσια</option>
          <option value="primary">Πρωτοβάθμια 6θέσια και άνω</option>
          <option value="secondary">Δευτεροβάθμια</option>
        </select>
      </div>
      <div class="field" id="mentorSupportedField">
        <label for="mentorSupported">Εκπαιδευτικοί προς υποστήριξη</label>
        <input id="mentorSupported" name="supported" type="number" min="0" step="1" required aria-describedby="mentorSupportedHelp">
        <small id="mentorSupportedHelp">Νεοδιοριζόμενοι ή πρόσφατα τοποθετημένοι μόνιμοι, αναπληρωτές και ωρομίσθιοι με έως 5 έτη προϋπηρεσίας.</small>
      </div>
    </div>
    <p id="mentorDirectorField"><label><input type="checkbox" id="mentorDirector" name="director"> Υπηρετώ ως Διευθυντής/ντρια ή Προϊστάμενος/η της σχολικής μονάδας</label></p>
    <p id="mentorSchoolNotice" role="status" hidden></p>
  </section>
  <section class="card" id="mentorCandidateFields" aria-labelledby="mentorCandidate">
    <h2 id="mentorCandidate">Στοιχεία υποψηφιότητας και μόρια</h2>
    <div class="field-grid">
      <div class="field"><label for="mentorTeaching">Έτη διδακτικής προϋπηρεσίας</label><input id="mentorTeaching" name="teaching" type="number" min="0" max="45" step="any" required aria-describedby="mentorServiceLimit"></div>
      <div class="field"><label for="mentorEducation">Έτη εκπαιδευτικής προϋπηρεσίας</label><input id="mentorEducation" name="education" type="number" min="0" max="45" step="any" required aria-describedby="mentorServiceLimit"></div>
    </div>
    <p id="mentorServiceLimit" class="small-note">Έως 45 έτη ανά πεδίο.</p>
    <fieldset>
      <legend>Ξένες γλώσσες</legend>
      <p id="mentorLanguageHelp">Δήλωσε κάθε γλώσσα μία φορά, στο ανώτερο επίπεδο που διαθέτεις.</p>
      <div id="mentorLanguages"></div>
      <div class="actions">
        <button id="mentorAddLanguage" class="secondary" type="button">Προσθήκη γλώσσας</button>
      </div>
      <template id="mentorLanguageTemplate">
        <div class="field-grid" data-language-row>
          <label class="field">Γλώσσα
            <input name="languageName" type="text" list="mentorLanguageOptions" aria-describedby="mentorLanguageHelp">
            <small data-language-error role="status" hidden></small>
          </label>
          <label class="field">Επίπεδο γνώσης
            <select name="languageLevel">
              <option value="0.5">Καλή (B2) · 0,5</option>
              <option value="1">Πολύ καλή (C1) · 1</option>
              <option value="1.5">Άριστη (C2) · 1,5</option>
            </select>
          </label>
          <div class="actions">
            <button type="button" class="secondary" data-remove-language>Αφαίρεση γλώσσας</button>
          </div>
        </div>
      </template>
      <datalist id="mentorLanguageOptions">
        <option value="Αγγλικά">
        <option value="Γαλλικά">
        <option value="Γερμανικά">
        <option value="Ισπανικά">
        <option value="Ιταλικά">
      </datalist>
    </fieldset>
    <div class="field-grid">
      <label><input type="checkbox" name="doctorate"> Συναφές διδακτορικό · 4</label>
      <label><input type="checkbox" name="masters"> Συναφές μεταπτυχιακό ή συναφής διετής μετεκπαίδευση · 3</label>
      <label><input type="checkbox" name="secondMasters"> Δεύτερος μεταπτυχιακός τίτλος · 1</label>
      <label><input type="checkbox" name="priorRole"> Προηγούμενη θητεία σε θέση του άρθρου 4 ή ως επιμορφωτής/τρια · 4</label>
      <label><input type="checkbox" name="ictA"> Πιστοποίηση ΤΠΕ Α΄ επιπέδου · 1</label>
      <label><input type="checkbox" name="ictB"> Πιστοποίηση ΤΠΕ Β΄ επιπέδου · 2</label>
      <label><input type="checkbox" name="organic"> Οργανική θέση στην ίδια σχολική μονάδα · 2</label>
    </div>
    <details>
      <summary>Ποιες προηγούμενες θητείες μοριοδοτούνται;</summary>
      <p>Μέντορας, Ενδοσχολικός Συντονιστής, Σχολικός Σύμβουλος, Συντονιστής Εκπαιδευτικού Έργου, Στέλεχος Εκπαίδευσης ή Επιμορφωτής. Το εργαλείο αποδίδει 4 μόρια συνολικά για αυτό το κριτήριο.</p>
    </details>
    <div class="actions">
      <button type="submit" data-edu-primary-action="true" data-edu-result-target="#mentorResult">Έλεγχος &amp; υπολογισμός</button>
      <button class="secondary" type="reset">Καθαρισμός</button>
    </div>
    <noscript><p>Ο υπολογισμός χρειάζεται ενεργοποιημένη JavaScript.</p></noscript>
  </section>
</form>
<?php calculatorMainEnd(); ?>
<?php calculatorResultsStart(array('id' => 'mentorResult', 'aria_live' => 'polite')); ?>
<?php calculatorScoreHeader(array('value_id' => 'mentorTotal', 'value_html' => '—', 'label' => 'Ενδεικτικά μόρια κριτηρίων')); ?>
<?php calculatorResultRow(array('label_html' => 'Αριθμός μεντόρων', 'value_html' => '—', 'value_id' => 'mentorCount')); ?>
<?php calculatorResultMessage(array('id' => 'mentorStatus', 'variant' => 'status', 'text' => 'Συμπλήρωσε τα στοιχεία και πάτησε «Έλεγχος & υπολογισμός».')); ?>
<p id="mentorIctNote" hidden>Η Υ.Α. δίνει χωριστά μόρια για ΤΠΕ Α΄ και Β΄ επιπέδου. Το εύρος δείχνει το σύνολο με το ανώτερο επίπεδο μόνο και το σύνολο αν προσμετρηθούν και οι δύο πιστοποιήσεις.</p>
<details id="mentorDetails" hidden>
  <summary>Ανάλυση μορίων</summary>
  <ul id="mentorBreakdown"></ul>
</details>
<?php calculatorResultsEnd(); ?>
<?php calculatorColumnsEnd(); ?>
<?php calculatorContainerEnd(); ?>

<?php sourceCardStart(array('title' => 'Καθήκοντα και νομική βάση', 'title_id' => 'mentorSources')); ?>
  <p>Ο/Η Διευθυντής/ντρια ή Προϊστάμενος/η της σχολικής μονάδας ορίζει τον μέντορα για ένα σχολικό έτος. Επιτρέπεται η παράλληλη ανάληψη καθηκόντων Ενδοσχολικού Συντονιστή.</p>
  <p>Ο μέντορας καθοδηγεί τους εκπαιδευτικούς στην ένταξή τους στο σχολείο, οργανώνει μαζί τους τουλάχιστον τρεις διδασκαλίες μέσα στο διδακτικό έτος και υποβάλλει ετήσια έκθεση. Ασκεί τα καθήκοντά του εντός του εργασιακού και εκτός του διδακτικού ωραρίου.</p>
<?php sourceCardLinksStart(); ?>
<?php sourceCardLink('https://www.minedu.gov.gr/publications/docs2020/102919_%CE%A0%CE%91%CE%99%CE%94%CE%91%CE%93%CE%A9%CE%93%CE%99%CE%9A%CE%9F%CE%A3_%CE%A3%CE%A5%CE%9C%CE%92%CE%9F%CE%A5%CE%9B%CE%9F%CE%A3_%CE%9C%CE%95%CE%9D%CE%A4%CE%9F%CE%A1%CE%91%CE%A3.pdf', 'Υ.Α. 102919/ΓΔ4/24-08-2022 · άρθρα 1–4'); ?>
<?php sourceCardLink('https://api.et.gr/apiFEK/2/2022/4509/pdf', 'ΦΕΚ Β΄ 4509/25-08-2022'); ?>
<?php sourceCardLink('https://api.et.gr/apiFEK/1/2021/136/pdf', 'Ν. 4823/2021 · άρθρο 93'); ?>
<?php sourceCardLinksEnd(); ?>
<?php sourceCardEnd(); ?>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
<script src="<?= htmlspecialchars(edu_asset_url('includes/language-calculations.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
<script src="<?= htmlspecialchars(edu_asset_url('assets/mentor.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
<script src="<?= htmlspecialchars(edu_asset_url('assets/common.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
</body>
</html>
