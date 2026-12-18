<?php require_once __DIR__ . '/includes/config.php'; ?>
<!DOCTYPE html>
<html lang="el">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php require __DIR__ . '/includes/head-pwa.php'; ?>
  <title>Υπολογισμός υποχρεωτικού ωραρίου εκπαιδευτικών, ΕΕΠ και ΕΒΠ</title>
  <link rel="stylesheet" href="<?php echo htmlspecialchars(edu_asset_url('assets/common.css'), ENT_QUOTES, 'UTF-8'); ?>">
</head>
<body class="edu-ui edu-calc-standard edu-page-teaching-hours">
<?php require_once __DIR__ . '/includes/header.php'; ?>
<?php require_once __DIR__ . '/includes/components/calculator-layout.php'; ?>

<?php calculatorContainerStart(array('class' => 'app')); ?>
  <?php calculatorHero(array(
    'title' => 'Υπολογισμός υποχρεωτικού ωραρίου',
    'intro_html' => 'Υπολόγισε το εβδομαδιαίο <strong>υποχρεωτικό ωράριο</strong> εκπαιδευτικών σε Νηπιαγωγείο, Δημοτικό ή Δευτεροβάθμια Εκπαίδευση, καθώς και το υποχρεωτικό ωράριο υποστηρικτικού έργου ΕΕΠ και ΕΒΠ.',
    'badges' => array('Πρωτοβάθμια', 'Δευτεροβάθμια', 'ΕΕΠ', 'ΕΒΠ', 'Ώρες / εβδομάδα')
  )); ?>

  <?php calculatorColumnsStart(); ?>
    <?php calculatorMainStart(); ?>
      <?php calculatorCardStart(array('title' => 'Στοιχεία προσωπικού')); ?>
        <div class="field-grid">
          <div class="field">
            <label for="level">Κατηγορία προσωπικού / βαθμίδα</label>
            <select id="level">
              <option value="primary">Πρωτοβάθμια Εκπαίδευση</option>
              <option value="secondary">Δευτεροβάθμια Εκπαίδευση</option>
              <option value="eep">Ειδικό Εκπαιδευτικό Προσωπικό (ΕΕΠ)</option>
              <option value="ebp">Ειδικό Βοηθητικό Προσωπικό (ΕΒΠ)</option>
            </select>
          </div>
          <div class="field" id="serviceYearsField">
            <label for="serviceYears">Συμπληρωμένα έτη υπηρεσίας<small>Αναγνωρισμένος χρόνος για τη μείωση του ωραρίου.</small></label>
            <input id="serviceYears" type="number" min="0" max="50" step="1" value="0" inputmode="numeric">
          </div>
          <div class="field" id="serviceMonthsField">
            <label for="serviceMonths">Επιπλέον μήνες υπηρεσίας</label>
            <input id="serviceMonths" type="number" min="0" max="11" step="1" value="0" inputmode="numeric">
          </div>
          <div class="field" id="serviceDaysField">
            <label for="serviceDays">Επιπλέον ημέρες υπηρεσίας</label>
            <input id="serviceDays" type="number" min="0" max="29" step="1" value="0" inputmode="numeric">
          </div>
        </div>

        <?php calculatorDisclosure(array(
          'id' => 'serviceInfo',
          'summary' => 'Ποιος χρόνος υπηρεσίας προσμετράται;',
          'html' => 'Για τη μείωση του ωραρίου λαμβάνεται υπόψη ο <strong>αναγνωρισμένος χρόνος υπηρεσίας</strong> που προβλέπεται από τις σχετικές διατάξεις. Για τους εκπαιδευτικούς περιλαμβάνονται και οι προσφερθείσες υπηρεσίες ως αναπληρωτή/ωρομίσθιου κατόπιν πρόσληψης από το ΥΠΑΙΘ, όπως π.χ. σε ΚΕΣΥ/ΚΕΔΑΣΥ. Καταχώρισε το υπόλοιπο ημερών όπως προκύπτει από την αναγνωρισμένη υπηρεσία (0–29 ημέρες). <a href="https://diavgeia.gov.gr/doc/4%CE%99%CE%9949-%CE%9F9?inline=true" target="_blank" rel="noopener noreferrer">Δες ποια προϋπηρεσία προσμετράται ↗</a>'
        )); ?>

        <div id="primaryFields">
          <div class="field-grid">
            <div class="field">
              <label for="schoolType">Τύπος σχολικής μονάδας</label>
              <select id="schoolType">
                <option value="primary">Δημοτικό Σχολείο</option>
                <option value="kindergarten">Νηπιαγωγείο</option>
              </select>
            </div>
            <div class="field">
              <label for="primaryRole">Ιδιότητα</label>
              <select id="primaryRole">
                <option value="teacher">Εκπαιδευτικός / Προϊστάμενος ολιγοθέσιου</option>
                <option value="director">Διευθυντής/ντρια</option>
                <option value="vice_director">Υποδιευθυντής/ντρια Δημοτικού</option>
              </select>
            </div>
            <div class="field">
              <label for="organicity">Οργανικότητα σχολικής μονάδας <small>Αριθμός θέσεων</small></label>
              <input id="organicity" type="number" min="1" max="30" step="1" value="6" inputmode="numeric">
            </div>
          </div>
          <?php calculatorDisclosure(array(
            'summary' => 'Πότε εφαρμόζεται η μείωση στην Πρωτοβάθμια;',
            'html' => 'Στην Πρωτοβάθμια, όταν το απαιτούμενο όριο υπηρεσίας για μείωση ωραρίου συμπληρώνεται έως τις <strong>31 Δεκεμβρίου</strong>, η μείωση εφαρμόζεται από 1η Σεπτεμβρίου του ίδιου σχολικού έτους. Καταχώρισε τον χρόνο υπηρεσίας που πρέπει να ληφθεί υπόψη για το σχολικό έτος που ελέγχεις.'
          )); ?>
        </div>

        <div id="secondaryFields" class="hidden">
          <div class="field-grid">
            <div class="field">
              <label for="secondaryRole">Ιδιότητα</label>
              <select id="secondaryRole">
                <option value="teacher">Εκπαιδευτικός</option>
                <option value="director">Διευθυντής/ντρια Γυμνασίου / Λυκείου / ΕΠΑ.Λ.</option>
                <option value="lab_director">Διευθυντής/ντρια Εργαστηριακού Κέντρου</option>
                <option value="vice_or_sector">Υποδιευθυντής/ντρια ή Υπεύθυνος/η Τομέα Ε.Κ.</option>
                <option value="lab_responsible">Υπεύθυνος/η Εργαστηρίου</option>
                <option value="epal_ek_lab_sector">Υπεύθυνος/η εργαστηρίου τομέα/ειδικότητας Ε.Κ. ή ΕΠΑ.Λ.</option>
              </select>
            </div>
            <div class="field" id="branchField">
              <label for="hourCategory">Κατηγορία / κλάδος ωραρίου</label>
              <select id="hourCategory">
                <option value="PE">ΠΕ — Πανεπιστημιακής Εκπαίδευσης</option>
                <option value="TE01">ΤΕ εργαστηριακών κλάδων (κλίμακα πρώην ΤΕ01)</option>
                <option value="DE01_ARCH">ΔΕ01 — Αρχιτεχνίτες</option>
                <option value="DE01_TECH">ΔΕ01 — Τεχνίτες</option>
              </select>
            </div>
            <div class="field hidden" id="sectionsField">
              <label for="sections">Αριθμός τμημάτων σχολικής μονάδας</label>
              <small id="sectionsHint">Προσμέτρησε μόνο τα τμήματα τάξεων με αριθμό μαθητών τουλάχιστον ίσο με το μισό του προβλεπόμενου ανώτατου αριθμού μαθητών ανά τμήμα.</small>
              <select id="sections" aria-describedby="sectionsHint">
                <option value="3-5">3–5 τμήματα</option>
                <option value="6-9">6–9 τμήματα</option>
                <option value="10-12">10–12 τμήματα</option>
                <option value="13+">Πάνω από 12 τμήματα</option>
              </select>
            </div>
          </div>
          <?php calculatorDisclosure(array(
            'summary' => 'Κλίμακες ωραρίου στη Δευτεροβάθμια',
            'html' => 'Στη Δευτεροβάθμια τα όρια εφαρμόζονται με ακρίβεια ημέρας. Για εκπαιδευτικούς <strong>ΠΕ</strong>: <strong>έως 6 έτη: 23 ώρες</strong>, από <strong>6 έτη και 1 ημέρα έως 12 έτη: 21 ώρες</strong> και από <strong>12 έτη και 1 ημέρα: 20 ώρες</strong>. Για την κλίμακα <strong>ΤΕ01</strong>: <strong>έως 7 έτη: 24 ώρες</strong>, από <strong>7 έτη και 1 ημέρα έως 13 έτη: 21 ώρες</strong> και από <strong>13 έτη και 1 ημέρα: 20 ώρες</strong>. Με τη διατηρούμενη ρύθμιση του ν. 2413/1996, στα <strong>20 συμπληρωμένα έτη</strong> εφαρμόζεται επιπλέον μείωση δύο ωρών. Η εγκύκλιος 141076/Ε3/04-11-2021 επισημαίνει ότι στη Δευτεροβάθμια η μείωση ισχύει <strong>από τη συμπλήρωση του απαιτούμενου χρόνου υπηρεσίας</strong>.'
          )); ?>
          <?php calculatorDisclosure(array(
            'summary' => 'Ειδικές μειώσεις για εργαστήρια Ε.Κ. / ΕΠΑ.Λ.',
            'html' => 'Για υπευθύνους εργαστηρίων τομέων/ειδικοτήτων Ε.Κ. ή ΕΠΑ.Λ. εφαρμόζεται η ειδική μείωση δύο ωρών με κατώτερο όριο 18, όπου συντρέχουν οι νόμιμες προϋποθέσεις. Δεν εφαρμόζεται ως μείωση για ευθύνη εργαστηρίου Πληροφορικής ή Φυσικών Επιστημών στις περιπτώσεις που ο νόμος ορίζει ως εξωδιδακτική απασχόληση.'
          )); ?>
        </div>

        <div id="modelSchoolFields">
          <div class="field-grid">
            <div class="field">
              <label for="modelSchool">Πρότυπο / Πειραματικό σχολείο</label>
              <select id="modelSchool">
                <option value="no">Όχι</option>
                <option value="yes">Ναι</option>
              </select>
            </div>
            <div class="field hidden" id="approvedActivityField">
              <label for="approvedActivityHours">Εγκεκριμένες ώρες για δράσεις Π.Σ. / ΠΕΙ.Σ.<small>Καταχώρισε τις ώρες που ορίζει η απόφαση της Δ.Ε.Π.Π.Σ.</small></label>
              <select id="approvedActivityHours" disabled>
                <option value="0">0 ώρες</option>
                <option value="1">1 ώρα</option>
                <option value="2">2 ώρες</option>
              </select>
            </div>
            <div class="field hidden" id="ibCoordinatorField">
              <label for="ibCoordinator">Ορισμός ως συντονιστή/τριας IB σε Πρότυπο ή Πειραματικό ΓΕΛ</label>
              <select id="ibCoordinator" disabled>
                <option value="no">Όχι</option>
                <option value="yes">Ναι</option>
              </select>
            </div>
          </div>
          <?php calculatorDisclosure(array(
            'summary' => 'Δράσεις, όμιλοι και συντονισμός IB',
            'html' => 'Για καινοτόμες δράσεις μπορούν να διατεθούν έως <strong>2 ώρες</strong> από το διδακτικό ωράριο, μετά από πρόταση του ΕΠ.Ε.Σ. και έγκριση της Δ.Ε.Π.Π.Σ. Οι ώρες ομίλων και ενισχυτικής διδασκαλίας προσμετρώνται στη συμπλήρωση του διδακτικού ωραρίου. Ο ορισμός ως συντονιστή/τριας του Διεθνούς Απολυτηρίου (IB) σε Πρότυπο ή Πειραματικό ΓΕΛ μειώνει το διδακτικό ωράριο κατά <strong>4 ώρες εβδομαδιαίως</strong>.'
          )); ?>
        </div>

        <div id="eepFields" class="hidden">
          <?php calculatorDisclosure(array(
            'summary' => 'Πώς διαμορφώνεται το ωράριο ΕΕΠ;',
            'html' => 'Για το <strong>Ειδικό Εκπαιδευτικό Προσωπικό (ΕΕΠ)</strong> που εργάζεται στις σχολικές μονάδες που καλύπτει η Υ.Α. 66079/Δ3/2018, το εβδομαδιαίο υποχρεωτικό ωράριο <strong>υποστηρικτικού έργου</strong> είναι: <strong>25 ώρες έως και 5 έτη</strong>, <strong>24 ώρες πάνω από 5 έως και 10 έτη</strong>, <strong>23 ώρες πάνω από 10 έως και 15 έτη</strong>, <strong>22 ώρες πάνω από 15 έως και 20 έτη</strong> και <strong>21 ώρες πάνω από 20 έτη</strong> υπηρεσίας. Οι ώρες αντιστοιχούν σε διδακτικές ώρες και υλοποιούνται παράλληλα με το διδακτικό ωρολόγιο πρόγραμμα της σχολικής μονάδας.'
          )); ?>
        </div>

        <div id="ebpFields" class="hidden">
          <?php calculatorDisclosure(array(
            'summary' => 'Τι ισχύει για το ΕΒΠ;',
            'html' => 'Για το <strong>Ειδικό Βοηθητικό Προσωπικό (ΕΒΠ)</strong> το εβδομαδιαίο υποχρεωτικό ωράριο <strong>υποστηρικτικού έργου</strong> είναι <strong>30 ώρες</strong>. Δεν πρόκειται για διδακτικό ωράριο και δεν μειώνεται με βάση τα έτη υπηρεσίας.'
          )); ?>
        </div>

        <?php calculatorDisclosure(array(
          'summary' => 'Ειδικές περιπτώσεις και εξαιρέσεις',
          'html' => '<strong>Ειδικές περιπτώσεις:</strong> Σε Δημοτικό που έχει ενταχθεί στο Σύστημα Δικτύου Σχολικών Βιβλιοθηκών, οι <strong>3 ώρες</strong> του/της ορισμένου/ης Υπευθύνου λειτουργίας θεωρούνται διδακτικές· στη Δευτεροβάθμια δεν προβλέπεται αντίστοιχη μείωση. Επίσης, άλλες υπηρεσιακές διευκολύνσεις δεν εφαρμόζονται αυτόματα από τον παρόντα βασικό υπολογισμό.'
        )); ?>

        <?php calculatorActions(array(
          array('id' => 'resetBtn', 'class' => 'secondary', 'label' => 'Καθαρισμός')
        )); ?>
      <?php calculatorCardEnd(); ?>

      <?php calculatorDisclosure(array(
        'summary' => 'Τι ακριβώς υπολογίζει το εργαλείο;',
        'html' => '<p>Το εργαλείο υπολογίζει το <strong>διδακτικό ωράριο</strong> των εκπαιδευτικών και το <strong>ωράριο υποστηρικτικού έργου</strong> για ΕΕΠ/ΕΒΠ.</p><p>Για τους εκπαιδευτικούς Πρωτοβάθμιας και Δευτεροβάθμιας, η υποχρεωτική παραμονή πέρα από τη διδασκαλία αφορά υπηρεσίες που αναθέτει ο Διευθυντής ή ο Προϊστάμενος της σχολικής μονάδας. Η συνολική παραμονή, μαζί με τη διδασκαλία, έχει ανώτατο όριο <strong>6 ώρες ημερησίως και 30 ώρες εβδομαδιαίως</strong>, με τις νόμιμες επιφυλάξεις. Για ΕΕΠ/ΕΒΠ εφαρμόζονται οι ειδικές διατάξεις της Υ.Α. 66079/Δ3/2018.</p><p>Ο γονέας παιδιού μέχρι δύο ετών απαλλάσσεται από τις πρόσθετες υπηρεσίες, με την επιφύλαξη της περ. α΄ της παρ. 2 του άρθρου 53 του ν. 2721/1999. Για εκπαιδευτικούς που δικαιούνται μείωση του εργασιακού ωραρίου κατά μία ώρα ημερησίως λόγω αναπηρίας τέκνου ή συζύγου, η μείωση εφαρμόζεται στο εξωδιδακτικό μέρος του ωραρίου.</p>'
      )); ?>
    <?php calculatorMainEnd(); ?>

    <?php calculatorResultsStart(array('aria_live' => 'polite')); ?>
      <?php calculatorScoreHeader(array(
        'value' => '24',
        'value_id' => 'hoursResult',
        'label' => 'ώρες / εβδομάδα',
        'cap' => 'Υποχρεωτικό διδακτικό ωράριο',
        'cap_id' => 'hoursCap'
      )); ?>
      <?php calculatorResultRow(array('label' => 'Κατηγορία / βαθμίδα', 'value' => 'Πρωτοβάθμια', 'value_id' => 'levelResult')); ?>
      <?php calculatorResultRow(array('label' => 'Υπηρεσία', 'value' => '0 έτη', 'value_id' => 'serviceResult')); ?>
      <div id="modelSchoolResult" class="hidden">
        <?php calculatorResultRow(array('label' => 'Κατανομή ωραρίου', 'value' => '—', 'value_id' => 'modelSchoolBreakdown')); ?>
      </div>
      <?php calculatorResultRow(array('label' => 'Χρόνος μέχρι την επόμενη μείωση ωραρίου', 'value' => '—', 'value_id' => 'nextReductionResult')); ?>
      <?php calculatorDisclosure(array(
        'class' => 'edu-result-disclosure',
        'summary' => 'Πώς προέκυψε το αποτέλεσμα;',
        'html' => '<div id="ruleResult">—</div>'
      )); ?>
      <?php calculatorResultMessage(array('variant' => 'status', 'id' => 'statusResult', 'html' => 'Συμπλήρωσε τα στοιχεία για να δεις το ωράριο.')); ?>
    <?php calculatorResultsEnd(); ?>
  <?php calculatorColumnsEnd(); ?>
<?php calculatorContainerEnd(); ?>

<?php sourceCardStart(); ?>
  <p>Ο υπολογισμός βασίζεται στις ισχύουσες ρυθμίσεις για το εβδομαδιαίο υποχρεωτικό διδακτικό ωράριο των εκπαιδευτικών και για το εβδομαδιαίο υποχρεωτικό ωράριο υποστηρικτικού έργου ΕΕΠ/ΕΒΠ. Στην Πρωτοβάθμια λαμβάνονται υπόψη η οργανικότητα, η ιδιότητα και ο χρόνος υπηρεσίας· στη Δευτεροβάθμια ο κλάδος, ο χρόνος υπηρεσίας και η διοικητική θέση· στο ΕΕΠ ο χρόνος υπηρεσίας.</p>
  <?php sourceCardLinksStart(); ?>
    <?php sourceCardLink('https://www.esos.gr/sites/default/files/articles-2023/13502300.pdf', 'ΥΠΑΙΘΑ — Απάντηση στη Βουλή 164067/ΥΣ (01/12/2026) — διδακτικό και εργασιακό ωράριο ↗'); ?>
    <?php sourceCardLink('https://diavgeia.gov.gr/doc/%CE%A9%CE%9C%CE%A5%CE%A846%CE%9C%CE%A4%CE%9B%CE%97-%CE%A814?inline=true', 'ΔΙΑΥΓΕΙΑ — 141076/Ε3/04-11-2021 (ΩΜΥΨ46ΜΤΛΗ-Ψ14) — ωράριο και υπερωριακή διδασκαλία ↗'); ?>
    <?php sourceCardLink('https://www.minedu.gov.gr/news/17496-25-01-16-orario-ekpaideftikon-se-protovathmia-kai-defterovathmia-ekpaidefsi', 'ΥΠΑΙΘΑ — Ωράριο εκπαιδευτικών ↗'); ?>
    <?php sourceCardLink('https://diavgeia.gov.gr/doc/4%CE%99%CE%9949-%CE%9F9?inline=true', 'ΥΠΑΙΘ — Εγκύκλιος Φ.361.23/12/123995/Δ1 (20-12-2010) — Προϋπηρεσία για μείωση ωραρίου ↗'); ?>
    <?php sourceCardLink('https://www.minedu.gov.gr/publications/docs2016/leitourgia__nhpio.pdf', 'ΥΠΑΙΘΑ — Ωράριο Νηπιαγωγών / λειτουργία Νηπιαγωγείων ↗'); ?>
    <?php sourceCardLink('https://www.minedu.gov.gr/publications/docs2018/EPAL_N_4547_FEK_102A_12-06-2018.pdf', 'Ν. 4547/2018, άρθρο 49 — Δημοτικά / Υποδιευθυντές ↗'); ?>
    <?php sourceCardLink('https://www.e-nomothesia.gr/kat-oikonomia/n-4152-2013.html', 'Ν. 4152/2013 — Δευτεροβάθμια ↗'); ?>
    <?php sourceCardLink('https://www.minedu.gov.gr/site/17496-25-01-16-orario-ekpaideftikon-se-protovathmia-kai-defterovathmia-ekpaidefsi', 'ΥΠΑΙΘ — Διευκρινίσεις για την εγκύκλιο 123948/Δ2/06-09-2013 ↗'); ?>
    <?php sourceCardLink('https://www.e-nomothesia.gr/kat-ekpaideuse/n-2413-1996.html', 'Ν. 2413/1996, άρθρο 48 παρ. 3 — μείωση στα 20 έτη ↗'); ?>
    <?php sourceCardLink('https://www.e-nomothesia.gr/kat-ekpaideuse/deuterobathmia-ekpaideuse/upourgike-apophase-66079-d3-2018.html', 'Υ.Α. 66079/Δ3/2018 (Β΄ 1585) — ωράριο ΕΕΠ / ΕΒΠ ↗'); ?>
    <?php sourceCardLink('https://www.e-nomothesia.gr/kat-ekpaideuse/nomos-4386-2016-phek-83a-11-5-2016-ruthmiseis-gia-thn-ereyna.html', 'Ν. 4386/2016 — Εργαστήρια Ε.Κ./ΕΠΑ.Λ. ↗'); ?>
    <?php sourceCardLink('https://diavgeia.gov.gr/doc/6%CE%94%CE%99246%CE%9D%CE%9A%CE%A0%CE%94-29%CE%A4?inline=true', 'ΔΙΑΥΓΕΙΑ — 132906/Ε3/06-11-2024 (6ΔΙ246ΝΚΠΔ-29Τ) — εργαστήρια και σχολικές βιβλιοθήκες ↗'); ?>
    <?php sourceCardLink('https://www.e-nomothesia.gr/kat-ekpaideuse/deuterobathmia-ekpaideuse/upourgike-apophase-78054-d6-2020.html', 'Υ.Α. 78054/Δ6/2020 (Β΄ 2494) — δράσεις, όμιλοι και ενισχυτική διδασκαλία ↗'); ?>
    <?php sourceCardLink('https://www.iep.edu.gr/images/IEP/Dioikisi_Domi/Ti_einai_to_iep/Nomoi/2024_%CE%BD46922020_%CE%BA%CF%89%CE%B4%CE%B9%CE%BA.pdf', 'Ν. 4692/2020, άρθρο 17 παρ. 5 — προσμέτρηση ωρών ομίλων ↗'); ?>
    <?php sourceCardLink('https://www.alfavita.gr/sites/default/files/2026-11/diathesi_ekpaideftikon_protipa.pdf', 'Δ.Ε.Π.Π.Σ. — έγκριση δράσεων και διάθεση ωρών 2026–2027 (ΑΔΑ ΨΚ5Ψ46ΝΚΠΔ-2Υ6) ↗'); ?>
    <?php sourceCardLink('https://www.iep.edu.gr/wp-content/uploads/2025/06/%CE%A5%CE%91_46245_%CE%946.pdf', 'Υ.Α. 46245/Δ6/2025 (Β΄ 2183) — ωράριο συντονιστών IB ↗'); ?>
  <?php sourceCardLinksEnd(); ?>
  <?php sourceCardDisclaimerStart(); ?>Το αποτέλεσμα είναι ενημερωτικό και δεν υποκαθιστά υπηρεσιακή πράξη καθορισμού ωραρίου.<?php sourceCardDisclaimerEnd(); ?>
<?php sourceCardEnd(); ?>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
<script src="<?php echo htmlspecialchars(edu_asset_url('includes/teaching-hours-calculations.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<script src="<?php echo htmlspecialchars(edu_asset_url('assets/common.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
<script src="<?php echo htmlspecialchars(edu_asset_url('includes/teaching-hours-ui.js'), ENT_QUOTES, 'UTF-8'); ?>"></script>
</body>
</html>
