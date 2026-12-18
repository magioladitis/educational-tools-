<?php
require_once __DIR__ . '/includes/config.php';
$catalog = require __DIR__ . '/includes/tools-catalog.php';
require_once __DIR__ . '/includes/components/tool-card.php';

$groups = isset($catalog['groups']) && is_array($catalog['groups']) ? $catalog['groups'] : array();
$tools = isset($catalog['tools']) && is_array($catalog['tools']) ? $catalog['tools'] : array();
// Register the competition calendar once, even if the shared catalogue already lists it.
$hasContestCalendar = false;
$usedToolNumbers = array();
foreach ($tools as $entry) {
    if (isset($entry['href']) && basename((string) parse_url($entry['href'], PHP_URL_PATH)) === 'diagonismoi.php') {
        $hasContestCalendar = true;
    }
    if (isset($entry['number'])) {
        $usedToolNumbers[(int) $entry['number']] = true;
    }
}
if (!$hasContestCalendar) {
    $calendarNumber = 102;
    while (isset($usedToolNumbers[$calendarNumber])) {
        ++$calendarNumber;
    }
    array_unshift($tools,
        array(
            'number' => $calendarNumber,
            'href' => 'diagonismoi.php',
            'group' => 'ypiresiaka',
            'categories' => 'σχολική μονάδα μαθητικοί διαγωνισμοί',
            'search' => 'διαγωνισμοί μαθητικοί ημερολόγιο προκηρύξεις προθεσμίες συμμετοχή φεστιβάλ',
            'tag' => 'Σχολικές δράσεις • BETA',
            'tag_class' => 'green',
            'new' => true,
            'title' => 'Μαθητικοί διαγωνισμοί',
            'description' => 'Βρες διαγωνισμούς ανά βαθμίδα και θέμα και πρόσθεσε υπενθυμίσεις στο ημερολόγιό σου.'
        )
    );
    $catalog['tools'] = $tools;
}

$toolsByGroup = array();
$groupCounts = array();

foreach ($groups as $groupSlug => $groupConfig) {
    $toolsByGroup[$groupSlug] = array();
    $groupCounts[$groupSlug] = 0;
}

foreach ($tools as $tool) {
    $groupSlug = isset($tool['group']) ? (string) $tool['group'] : '';
    if ($groupSlug !== '' && isset($toolsByGroup[$groupSlug])) {
        $toolsByGroup[$groupSlug][] = $tool;
        $groupCounts[$groupSlug]++;
    }
}

$categoryToneClasses = array(
    'green' => 'category-card--green',
    'orange' => 'category-card--orange',
    'purple' => 'category-card--purple',
    'teal' => 'category-card--teal'
);

$initialGroup = 'all';
if (isset($_GET['group'])) {
    $requestedGroup = (string) $_GET['group'];
    if (isset($groups[$requestedGroup])) {
        $initialGroup = $requestedGroup;
    }
}

$flags = ENT_QUOTES;
if (defined('ENT_SUBSTITUTE')) {
    $flags = $flags | ENT_SUBSTITUTE;
}
$h = function ($value) use ($flags) {
    return htmlspecialchars((string) $value, $flags, 'UTF-8');
};
?>
<!DOCTYPE html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0" name="viewport">
  <style>
    /* Keep the directory readable while the shared stylesheet downloads. */
    :where(.edu-tools-directory) {
      margin: 0;
      background: #f4f7fb;
      color: #18202b;
      font: 16px/1.55 Arial, Helvetica, sans-serif;
    }
    :where(.edu-tools-directory a) { color: #174ea6; }
    :where(.edu-tools-global-header__inner, .edu-tools-directory .page-shell) {
      max-width: 1180px;
      margin: 0 auto;
      padding: 18px 22px;
    }
    :where(.edu-tools-global-nav, .edu-tools-directory .category-grid) {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    :where(.edu-tools-directory .hero) {
      background: linear-gradient(135deg, #174ea6, #1f6feb);
      color: #fff;
      border-radius: 22px;
      padding: clamp(20px, 4vw, 42px);
    }
    :where(.edu-tools-directory .hero h1) {
      margin: 0 0 12px;
      font-size: clamp(30px, 5vw, 44px);
      line-height: 1.12;
    }
    :where(.edu-tools-directory .toolbar) { margin-top: 24px; }
    :where(.edu-tools-directory #toolSearch) {
      box-sizing: border-box;
      width: 100%;
      padding: 12px;
      font: inherit;
    }
    :where(.edu-tools-directory .tool-card) { display: block; }
    :where(.edu-tools-directory .no-results[aria-hidden="true"]) { display: none; }
    :where(.edu-tools-directory .edu-tools-sr-only, .edu-tools-directory .edu-skip-link:not(:focus)) {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  </style>
  <?php
  // Defer the offline notice stylesheet on the directory only.
  ob_start();
  require __DIR__ . '/includes/head-pwa.php';
  $eduDirectoryPwaHead = ob_get_clean();
  $eduOfflineStatusLink = '<link rel="stylesheet" href="' . $h(edu_asset_url('assets/offline-status.css')) . '">';
  $eduDeferredOfflineStatusLink = substr($eduOfflineStatusLink, 0, -1) . ' media="print" onload="this.media=\'all\'">';
  echo str_replace(
      $eduOfflineStatusLink,
      $eduDeferredOfflineStatusLink . '<noscript>' . $eduOfflineStatusLink . '</noscript>',
      $eduDirectoryPwaHead
  );
  ?>
  <meta content="Εργαλειοθήκη Εκπαιδευτικού: δωρεάν εργαλεία για ΑΣΕΠ, αναπληρωτές, ειδική αγωγή, αποσπάσεις, μεταθέσεις, σχολική μονάδα, ΣΔΕ και ΣΑΕΚ." name="description">
  <title>Εργαλειοθήκη Εκπαιδευτικού</title>
  <?php $eduDirectoryStyles = $h(edu_asset_url('assets/common.css')); ?>
  <link rel="stylesheet" href="<?php echo $eduDirectoryStyles; ?>" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="<?php echo $eduDirectoryStyles; ?>"></noscript>
</head>
<body class="edu-ui edu-tools-directory">
<?php
// Keep the shared menu and script order while letting the directory paint first.
ob_start();
require_once __DIR__ . '/includes/header.php';
$eduDirectoryHeader = ob_get_clean();
$eduCalculatorScript = '~<script(?=\s+src="includes/(?:specialty-code-normalization|education-core|education-print)\.js(?:\?[^"]*)?"\s*></script>)~';
echo preg_replace($eduCalculatorScript, '<script defer', $eduDirectoryHeader) ?? $eduDirectoryHeader;
?>

<main class="page-shell" id="main-content">
  <section class="hero">
    <span class="hero-kicker">ΔΩΡΕΑΝ ΕΡΓΑΛΕΙΑ ΓΙΑ ΕΚΠΑΙΔΕΥΤΙΚΟΥΣ</span>
    <h1>Εργαλειοθήκη Εκπαιδευτικού</h1>
    <p>Υπολογιστές, έλεγχοι και οδηγοί οργανωμένοι πλέον σε θεματικές ενότητες, ώστε να βρίσκεις γρηγορότερα το εργαλείο που χρειάζεσαι.</p>
    <div class="hero-meta" aria-label="Σύνοψη Εργαλειοθήκης">
      <span><?php echo count($tools); ?> διαθέσιμα εργαλεία</span>
    </div>
  </section>

  <section class="edu-personal-tools" data-edu-personal-tools aria-labelledby="personalToolsTitle" hidden>
    <div class="directory-section__heading">
      <div>
        <span class="section-kicker">ΓΡΗΓΟΡΗ ΠΡΟΣΒΑΣΗ</span>
        <h2 id="personalToolsTitle">Για σένα</h2>
      </div>
    </div>
    <div class="edu-personal-tools__grid">
      <section class="edu-personal-tools__group" data-edu-personal-group="recent" aria-labelledby="recentToolsTitle" hidden>
        <h3 id="recentToolsTitle">Πρόσφατα</h3>
        <div class="edu-personal-tools__list" data-edu-personal-list="recent"></div>
      </section>
      <section class="edu-personal-tools__group" data-edu-personal-group="favorites" aria-labelledby="favoriteToolsTitle" hidden>
        <h3 id="favoriteToolsTitle">Αγαπημένα</h3>
        <div class="edu-personal-tools__list" data-edu-personal-list="favorites"></div>
      </section>
    </div>
  </section>

  <section aria-labelledby="toolSearchHeading" class="toolbar" id="tools-directory" data-initial-filter="<?php echo $h($initialGroup); ?>">
    <h2 class="edu-tools-sr-only" id="toolSearchHeading">Αναζήτηση εργαλείων</h2>
    <div class="search-wrap">
      <input aria-label="Αναζήτηση εργαλείου" autocomplete="off" id="toolSearch" placeholder="Αναζήτηση π.χ. μόρια, παράβολο, ωράριο, απόσπαση..." type="search">
    </div>
    <div class="active-category-filter" id="activeCategoryFilter" role="status" aria-live="polite" hidden>
      <span id="activeCategoryText"></span>
      <button class="active-category-filter__clear" id="clearCategoryFilter" type="button">Καθαρισμός</button>
    </div>
    <div aria-live="polite" class="results-line" id="resultsLine" role="status"></div>
  </section>

  <section class="directory-section" id="tool-categories" aria-labelledby="toolCategoriesTitle">
    <div class="directory-section__heading">
      <div>
        <span class="section-kicker">ΞΕΚΙΝΑ ΑΠΟ ΕΔΩ</span>
        <h2 id="toolCategoriesTitle">Κατηγορίες εργαλείων</h2>
      </div>
    </div>

    <div class="category-grid">
      <?php foreach ($groups as $groupSlug => $groupConfig) {
          $title = isset($groupConfig['title']) ? $groupConfig['title'] : $groupSlug;
          $short = isset($groupConfig['short']) ? $groupConfig['short'] : '';
          $tone = isset($groupConfig['tone']) ? $groupConfig['tone'] : 'blue';
          ?>
      <a
        class="category-card<?php echo isset($categoryToneClasses[$tone]) ? ' ' . $h($categoryToneClasses[$tone]) : ''; ?>"
        data-directory-filter="<?php echo $h($groupSlug); ?>"
        data-directory-label="<?php echo $h($title); ?>"
        href="ergaleia.php?group=<?php echo rawurlencode($groupSlug); ?>#tools-directory"
      >
        <span class="category-card__icon" aria-hidden="true"><?php echo $h($short); ?></span>
        <span class="category-card__body">
          <strong><?php echo $h($title); ?></strong>
        </span>
      </a>
      <?php } ?>
    </div>
  </section>

  <div class="tool-groups" id="toolGroups">
    <?php foreach ($groups as $groupSlug => $groupConfig) {
        $title = isset($groupConfig['title']) ? $groupConfig['title'] : $groupSlug;
        $groupTools = isset($toolsByGroup[$groupSlug]) ? $toolsByGroup[$groupSlug] : array();
        ?>
    <section class="tool-group" data-tool-group="<?php echo $h($groupSlug); ?>" id="group-<?php echo $h($groupSlug); ?>" aria-labelledby="groupTitle-<?php echo $h($groupSlug); ?>">
      <div class="tool-group__heading">
        <div>
          <h2 id="groupTitle-<?php echo $h($groupSlug); ?>"><?php echo $h($title); ?></h2>
        </div>
      </div>
      <div class="tools-grid">
        <?php foreach ($groupTools as $tool) {
            renderDirectoryToolCard($tool);
        } ?>
      </div>
    </section>
    <?php } ?>
  </div>

  <div aria-hidden="true" class="no-results" id="noResults">
    <p>Δεν βρέθηκε εργαλείο με αυτά τα κριτήρια.</p>
    <button type="button" id="resetToolDirectory">Εμφάνιση όλων των εργαλείων</button>
  </div>

  <section class="edu-offline-manager" aria-labelledby="eduOfflineHeading">
    <h2 id="eduOfflineHeading">Χρήση εργαλείων χωρίς Internet</h2>
    <p>Αποθήκευσε τις δημόσιες σελίδες και τους απαραίτητους πόρους για πρόσβαση εκτός σύνδεσης. Οι εφαρμογές σύνδεσης χρήστη και οι λειτουργίες διακομιστή εξαιρούνται.</p>
    <button type="button" id="eduOfflineSaveAll">Αποθήκευση εργαλείων για offline χρήση</button>
    <p class="edu-offline-manager__status" id="eduOfflineManagerStatus" role="status" aria-live="polite">Έλεγχος αποθηκευμένων εργαλείων…</p>
  </section>

  <section class="info-grid info-grid-single">
    <div class="notice">
      <strong>Σημαντική σημείωση:</strong>
      Τα εργαλεία παρέχουν ενδεικτική πληροφόρηση και δεν αντικαθιστούν τις επίσημες προκηρύξεις, εγκυκλίους και οδηγίες των αρμόδιων φορέων. Πριν από την οριστική υποβολή αίτησης, ελέγχετε πάντοτε τα επίσημα έγγραφα και τα στοιχεία που εμφανίζονται στο ΑΣΕΠ ή/και στο ΟΠΣΥΔ.
    </div>
  </section>
</main>

<script defer src="<?php echo $h(edu_asset_url('assets/tools-directory.js')); ?>"></script>
<script defer src="<?php echo $h(edu_asset_url('assets/offline-manager.js')); ?>"></script>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
<script defer src="<?php echo $h(edu_asset_url('assets/common.js')); ?>"></script>
</body>
</html>
