<?php
/** Shared project footer. */
require_once __DIR__ . '/config.php';
?>
<footer class="edu-tools-global-footer" data-version="<?= htmlspecialchars(EDU_TOOLS_VERSION, ENT_QUOTES, 'UTF-8') ?>">
  <div class="edu-tools-global-footer__inner">
    <span>Σχεδιασμός &amp; υλοποίηση: <?= htmlspecialchars(EDU_TOOLS_AUTHOR, ENT_QUOTES, 'UTF-8') ?> (<?= htmlspecialchars(EDU_TOOLS_AUTHOR_ROLES, ENT_QUOTES, 'UTF-8') ?>), <?= htmlspecialchars(EDU_TOOLS_YEAR, ENT_QUOTES, 'UTF-8') ?></span>
    <span class="edu-tools-global-footer__meta"><a href="epikoinonia.php#contact">Επικοινωνία</a><span aria-hidden="true"> · </span><a href="nomiki-epikairotita.php">Νομική επικαιρότητα</a><span aria-hidden="true"> · </span><a href="statistika-idiotikotita.php">Στατιστικά &amp; ιδιωτικότητα</a><span aria-hidden="true"> · </span><a href="ekdoseis.php" class="edu-tools-global-footer__version" title="Ιστορικό εκδόσεων και διαγνωστικός έλεγχος">Έκδοση <?= htmlspecialchars(EDU_TOOLS_VERSION, ENT_QUOTES, 'UTF-8') ?></a></span>
  </div>
</footer>
