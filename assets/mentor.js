(() => {
  'use strict';

  const form = document.getElementById('mentorForm');
  const details = document.getElementById('mentorDetails');
  const count = document.getElementById('mentorCount');
  const status = document.getElementById('mentorStatus');
  const total = document.getElementById('mentorTotal');
  const breakdown = document.getElementById('mentorBreakdown');
  const initialStatus = status.textContent;
  const ictNote = document.getElementById('mentorIctNote');
  const format = new Intl.NumberFormat('el-GR');
  const criterion = [
    ['doctorate', 'Συναφές διδακτορικό', 4],
    ['masters', 'Συναφές μεταπτυχιακό ή διετής μετεκπαίδευση', 3],
    ['secondMasters', 'Δεύτερος μεταπτυχιακός τίτλος', 1],
    ['priorRole', 'Προηγούμενη θητεία', 4],
    ['organic', 'Οργανική θέση στην ίδια μονάδα', 2],
  ];

  const languages = document.getElementById('mentorLanguages');
  const languageTemplate = document.getElementById('mentorLanguageTemplate');
  const addLanguage = document.getElementById('mentorAddLanguage');

  const schoolType = document.getElementById('mentorSchoolType');
  const supportedField = document.getElementById('mentorSupportedField');
  const supportedInput = document.getElementById('mentorSupported');
  const candidateFields = document.getElementById('mentorCandidateFields');
  const director = document.getElementById('mentorDirector');
  const directorField = document.getElementById('mentorDirectorField');
  const schoolNotice = document.getElementById('mentorSchoolNotice');
  const schoolRestriction = 'Ο θεσμός δεν εφαρμόζεται σε σχολικές μονάδες Πρωτοβάθμιας έως 5θέσιες.';

  const directorRestriction = 'Ο/Η Διευθυντής/ντρια ή Προϊστάμενος/η της μονάδας δεν μπορεί να οριστεί μέντορας.';

  function syncAvailability(smallSchool, isDirector) {
    director.disabled = smallSchool;
    directorField.hidden = smallSchool;
    const restriction = smallSchool ? schoolRestriction : isDirector ? directorRestriction : '';
    const blocked = Boolean(restriction);
    supportedInput.disabled = blocked;
    supportedField.hidden = blocked;
    candidateFields.hidden = blocked;
    candidateFields.querySelectorAll('input, select, button').forEach(control => {
      control.disabled = blocked;
    });
    schoolNotice.hidden = !blocked;
    schoolNotice.textContent = restriction;

    count.textContent = smallSchool ? '0' : '—';
    total.textContent = '—';
    status.textContent = smallSchool ? 'Δεν ορίζεται μέντορας.' : isDirector ? 'Κώλυμα ορισμού λόγω θέσης ευθύνης.' : initialStatus;
    delete status.dataset.eligibility;
    ictNote.hidden = true;
    details.hidden = true;
    details.open = false;
    breakdown.replaceChildren();
  }

  function updateAvailability() {
    syncAvailability(schoolType.value === 'primarySmall', director.checked);
  }

  schoolType.addEventListener('change', updateAvailability);
  director.addEventListener('change', updateAvailability);

  ['mentorTeaching', 'mentorEducation'].forEach(id => {
    window.EducationCore.bindBoundedNumberInput(document.getElementById(id));
  });

  function validateLanguages() {
    const seen = new Set();
    let firstDuplicate = null;
    languages.querySelectorAll('[data-language-row]').forEach(row => {
      const field = row.querySelector('input');
      const error = row.querySelector('[data-language-error]');
      const key = window.EducationLanguages.resolveLanguage('other', field.value).key.replace(/ς/g, 'σ');
      const duplicate = key && seen.has(key);
      const message = duplicate ? 'Η γλώσσα έχει ήδη δηλωθεί. Κράτησε μία καταχώριση στο ανώτερο επίπεδο.' : '';
      field.setCustomValidity(message);
      if (duplicate) {
        field.setAttribute('aria-invalid', 'true');
        firstDuplicate = firstDuplicate || field;
      } else {
        field.removeAttribute('aria-invalid');
      }
      error.textContent = message;
      error.hidden = !duplicate;
      if (key) seen.add(key);
    });
    return firstDuplicate;
  }

  languages.addEventListener('input', validateLanguages);

  addLanguage.addEventListener('click', () => {
    const row = languageTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector('[data-remove-language]').addEventListener('click', () => {
      row.remove();
      validateLanguages();
      addLanguage.focus();
    });
    languages.append(row);
    row.querySelector('input').focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (schoolType.value === 'primarySmall' || director.checked) return;
    const duplicate = validateLanguages();
    if (duplicate) {
      duplicate.reportValidity();
      return;
    }
    const fields = new FormData(form);
    const teachers = Number(fields.get('supported'));
    const teaching = Number(fields.get('teaching'));
    const education = Number(fields.get('education'));
    const positions = teachers === 0 ? 0 : teachers <= 8 ? 1 : teachers <= 16 ? 2 : 3;
    count.textContent = format.format(positions);

    const mainThreshold = teaching >= 15 || education >= 10;
    const fallbackThreshold = teaching >= 7 || education >= 6;
    if (positions === 0) {
      status.textContent = 'Με μηδέν εκπαιδευτικούς προς υποστήριξη, δεν ορίζεται μέντορας.';
    } else if (mainThreshold) {
      status.textContent = 'Καλύπτεις το βασικό όριο: 15 έτη διδακτικής ή 10 έτη εκπαιδευτικής προϋπηρεσίας.';
    } else if (fallbackThreshold) {
      status.textContent = 'Καλύπτεις το εναλλακτικό όριο: 7 έτη διδακτικής ή 6 έτη εκπαιδευτικής προϋπηρεσίας. Εφαρμόζεται όταν δεν καλύπτεται το βασικό όριο κατά την επιλογή.';
    } else {
      status.textContent = 'Η προϋπηρεσία σου είναι κάτω από τα όρια του άρθρου 4.';
    }

    const canBeSelected = positions > 0 && fallbackThreshold;
    status.dataset.eligibility = canBeSelected ? (mainThreshold ? 'basic_pass' : 'review') : 'not_met';

    const bothIct = fields.has('ictA') && fields.has('ictB');
    const ict = fields.has('ictB') ? 2 : fields.has('ictA') ? 1 : 0;
    const levels = fields.getAll('languageLevel');
    const languageEntries = fields.getAll('languageName').map((name, index) => ({
      language: 'other',
      otherText: name,
      points: name.trim() ? Number(levels[index]) : 0,
    }));
    const languageScores = window.EducationLanguages.calculatePair(languageEntries);
    const rows = [
      ['Προϋπηρεσία', fallbackThreshold ? 4 : 0],
      ...criterion.map(([name, label, points]) => [label, fields.has(name) ? points : 0]),
      ['Πιστοποίηση ΤΠΕ', ict],
      ...languageScores.accepted.map(({ label, points }) => ['Ξένη γλώσσα · ' + label, points]),
    ];
    const sum = rows.reduce((points, [, value]) => points + value, 0);
    const score = bothIct ? format.format(sum) + '–' + format.format(sum + 1) : format.format(sum);
    total.textContent = score;
    ictNote.hidden = !bothIct;

    breakdown.replaceChildren();
    rows.forEach(([label, points]) => {
      const line = document.createElement('li');
      const displayPoints = label === 'Πιστοποίηση ΤΠΕ' && bothIct ? '2–3' : format.format(points);
      line.textContent = label + ' · ' + displayPoints;
      breakdown.append(line);
    });
    details.hidden = false;
  });

  form.addEventListener('reset', () => {
    languages.replaceChildren();
    syncAvailability(false, false);
  });

  updateAvailability();
})();
