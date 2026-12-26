<?php
require_once __DIR__ . '/includes/config.php';
$contactH = static function ($value) { return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); };
$publicUrl = EDU_TOOLS_PUBLIC_URL;
$shareTitle = EDU_TOOLS_NAME;
$shareText = $shareTitle . ' — ' . $publicUrl;
$contactSubject = 'Εργαλειοθήκη Εκπαιδευτικού — Επικοινωνία';
$shareLinks = array(
    'Facebook' => 'https://www.facebook.com/sharer/sharer.php?u=' . rawurlencode($publicUrl),
    'Viber' => 'viber://forward?text=' . rawurlencode($shareText),
    'WhatsApp' => 'https://api.whatsapp.com/send?text=' . rawurlencode($shareText),
    'Email' => 'mailto:?subject=' . rawurlencode($shareTitle) . '&body=' . rawurlencode($shareText)
);
?>
<!doctype html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <?php require __DIR__ . '/includes/head-pwa.php'; ?>
  <title>Επικοινωνία και κοινοποίηση · <?= $contactH(EDU_TOOLS_NAME) ?></title>
  <link rel="stylesheet" href="<?= $contactH(edu_asset_url('assets/common.css')) ?>">
  <link rel="stylesheet" href="<?= $contactH(edu_asset_url('assets/contact-share.css')) ?>">
  <link rel="alternate" type="text/vcard" href="<?= $contactH(edu_asset_url('assets/contact-marios.vcf')) ?>" title="Στοιχεία επικοινωνίας">
  <script defer src="<?= $contactH(edu_asset_url('assets/contact-share.js')) ?>"></script>
</head>
<body class="edu-ui edu-calc-standard edu-page-contact" data-edu-draft-persist="off">
<?php require_once __DIR__ . '/includes/header.php'; ?>
<main class="app edu-contact-page" id="main-content">
  <?php eduPageHero(array('title' => 'Επικοινωνία και κοινοποίηση', 'intro' => 'Επικοινωνήστε για διορθώσεις, προτάσεις και σχόλια σχετικά με την Εργαλειοθήκη Εκπαιδευτικού.')); ?>
  <section class="card edu-contact-card" id="contact" aria-labelledby="contactHeading">
    <div class="edu-contact-content">
      <h2 id="contactHeading">Επικοινωνία</h2>
      <p class="edu-contact-author"><?= $contactH(EDU_TOOLS_AUTHOR) ?> <span>· <?= $contactH(EDU_TOOLS_AUTHOR_ROLES) ?></span></p>
      <p>Για θέματα σχετικά με τα εργαλεία, προτάσεις βελτίωσης ή αναφορά σφάλματος, μπορείτε να μου στείλετε email.</p>
      <div class="edu-contact-actions">
        <a class="edu-contact-button edu-contact-primary" href="mailto:<?= $contactH(EDU_TOOLS_CONTACT_EMAIL) ?>?subject=<?= $contactH(rawurlencode($contactSubject)) ?>"><span aria-hidden="true">✉</span><?= $contactH(EDU_TOOLS_CONTACT_EMAIL) ?></a>
        <a class="edu-contact-button" href="<?= $contactH(edu_asset_url('assets/contact-marios.vcf')) ?>" download="Marios-Magioladitis.vcf" type="text/vcard">Αποθήκευση επαφής</a>
        <a class="edu-contact-button" href="https://blogs.sch.gr/mmagiolad/">Προσωπικό ιστολόγιο</a>
      </div>
      <p class="edu-contact-caption">Η επαφή περιλαμβάνει το όνομα, το email και τον σύνδεσμο της Εργαλειοθήκης. Εισαγάγετέ την στις επαφές της συσκευής σας.</p>
    </div>
    <figure class="edu-contact-qr">
      <img src="<?= $contactH(edu_asset_url('assets/icons/contact-vcard-qr.png')) ?>" width="200" height="200" alt="QR code για τα στοιχεία επικοινωνίας του Μάριου Μαγιολαδίτη">
      <figcaption>Σαρώστε για αποθήκευση επαφής.</figcaption>
    </figure>
  </section>
  <section class="card edu-contact-card" id="share" aria-labelledby="shareHeading">
    <div class="edu-contact-content">
      <h2 id="shareHeading">Μοιραστείτε την Εργαλειοθήκη</h2>
      <p>Στείλτε τον σύνδεσμο σε συναδέλφους. Κοινοποιείται μόνο η κεντρική σελίδα, όχι τα στοιχεία που συμπληρώνετε στα εργαλεία.</p>
      <div class="edu-share-grid">
        <?php foreach ($shareLinks as $label => $href) { ?>
        <a class="edu-contact-button edu-share-platform edu-share-<?= $contactH(strtolower($label)) ?>" href="<?= $contactH($href) ?>"<?php if ($label === 'Facebook' || $label === 'WhatsApp') { ?> target="_blank" rel="noopener noreferrer"<?php } ?>><?= $contactH($label) ?></a>
        <?php } ?>
        <button class="edu-contact-button edu-share-platform" type="button" id="copyShare" hidden>Αντιγραφή</button>
        <button class="edu-contact-button edu-share-platform edu-contact-primary" type="button" id="nativeShare" hidden>Κοινοποίηση…</button>
      </div>
      <label class="edu-share-label" for="shareUrl">Σύνδεσμος Εργαλειοθήκης</label>
      <input id="shareUrl" class="edu-share-url" type="url" readonly value="<?= $contactH($publicUrl) ?>" autocomplete="off">
      <p class="edu-share-status" id="shareStatus" role="status" aria-live="polite"></p>
      <p class="edu-contact-caption">Το Viber απαιτεί εγκατεστημένη εφαρμογή. Μπορείτε επίσης να αντιγράψετε τον σύνδεσμο.</p>
    </div>
    <figure class="edu-contact-qr">
      <img src="<?= $contactH(edu_asset_url('assets/icons/toolbox-share-qr.png')) ?>" width="200" height="200" alt="QR code που ανοίγει την Εργαλειοθήκη Εκπαιδευτικού">
      <figcaption>Σαρώστε για άνοιγμα στο κινητό.</figcaption>
    </figure>
  </section>
</main>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
<script src="<?= $contactH(edu_asset_url('assets/common.js')) ?>"></script>
</body>
</html>
