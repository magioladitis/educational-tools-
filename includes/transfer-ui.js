/*
 * Browser UI controller for ypologismos-morion-metathesis.php.
 * Calculation/business rules stay in transfer-calculations.js so the same
 * engine can be reused by a future mobile client.
 */
(function (global) {
  'use strict';
  var byId = function (id) { return document.getElementById(id); };
  var initialized = false;
  function isEaeMode(mode){ return ['smeae','eae_sensory','kedasy'].indexOf(mode)!==-1; }
  var rowCounter = 0;
  var msdRows = null;
  var serviceRows = null;
  var serviceRowCounter = 0;

  var TYPE_LABELS = {
    school: 'Σχολική μονάδα / οργανική / προσωρινή τοποθέτηση',
    prison: 'Σχολική μονάδα σε κατάστημα κράτησης (+5/έτος)',
    digital_tutoring: 'Ψηφιακό Φροντιστήριο (+6/έτος)',
    listed_service_bonus2: 'ΥΠΑΙΘΑ / ΠΔΕ / ΔΔΕ / ΙΕΠ κ.ά. (+2/έτος)',
    other_secondment: 'Λοιπή απόσπαση / φορέας — πλησιέστερη σχολική μονάδα',
    recognized_prior: 'Αναγνωρισμένη προϋπηρεσία — πλησιέστερη σχολική μονάδα',
    abroad_europe: 'Απόσπαση εξωτερικού — Ευρώπη (Α΄)',
    abroad_america: 'Απόσπαση εξωτερικού — Αμερική (Β΄)',
    abroad_other: 'Απόσπαση εξωτερικού — λοιπές χώρες (Γ΄)',
    study_leave: 'Άδεια υπηρεσιακής εκπαίδευσης με αποδοχές (Α΄)'
  };

  var CATEGORY_OPTIONS = [
    ['A', 'Α΄ — 1'], ['B', 'Β΄ — 2'], ['G', 'Γ΄ — 3'], ['D', 'Δ΄ — 4'],
    ['E', 'Ε΄ — 5'], ['ST', 'ΣΤ΄ — 6'], ['Z', 'Ζ΄ — 7'], ['H', 'Η΄ — 8'],
    ['TH', 'Θ΄ — 9'], ['I', 'Ι΄ — 10'], ['IA', 'ΙΑ΄ — 11'], ['IB', 'ΙΒ΄ — 12'], ['IG', 'ΙΓ΄ — 14']
  ];

  var esc = global.EducationTransferHtmlEscape.escapeHtml;

  function formatPoints(value) {
    return Number(value || 0).toLocaleString('el-GR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  // Direct registry point values must stop at the current UI maximum as the
  // user types or pastes, rather than invalidating the complete score. Keep
  // intermediate decimals and the original comma/point when within range.
  // Only the two explicitly marked direct-entry fields use this guard.
  function capTransferDirectPoints(el) {
    if (!el || !el.getAttribute) return;
    var max = Number(el.getAttribute('data-transfer-direct-points-cap'));
    if (!Number.isFinite(max) || max <= 0) return;
    var raw = String(el.value).trim().replace(',', '.');
    if (/^\d+(?:\.\d*)?$/.test(raw) && Number(raw) > max) el.value = String(max);
  }

  function clampInput(el, max) {
    if (!el || el.value === '') return;
    var n = Number(el.value);
    if (!Number.isFinite(n)) { el.value = ''; return; }
    el.value = String(Math.max(0, Math.min(max, Math.floor(n))));
  }

  // Keep fractional years (0.1 precision); do not use the integer-only clampInput() here.
  function clampAreaYears(el) {
    if (!el || el.value === '') return;
    var n = Number(el.value);
    if (!Number.isFinite(n)) return;
    if (n < 0) el.value = '0';
    else if (n > 45) el.value = '45';
  }

  // v3.22.137: the HTML max attribute alone does not prevent typing/pasting >50.
  // Preserve decimal years (e.g. 2.5); unlike service-year fields, do not floor.
  function clampInterculturalYears(el) {
    if (!el || el.value === '') return;
    var n = Number(el.value);
    if (!Number.isFinite(n)) { el.value = ''; return; }
    if (n < 0) el.value = '0';
    else if (n > 50) el.value = '50';
  }

  function addServicePeriod(initial,options) {
    options = options || {};
    serviceRowCounter += 1;
    var index = serviceRowCounter;
    var row = document.createElement('section');
    row.className = 'transfer-service-period';
    row.innerHTML = '<div class="transfer-service-row-head"><strong>Περίοδος #' + index + '</strong><button type="button" class="remove-row remove-service-period">Αφαίρεση</button></div>' +
      '<div class="field"><label for="service-period-description-' + index + '">Περιγραφή (προαιρετική)</label><input type="text" maxlength="120" id="service-period-description-' + index + '" placeholder="π.χ. Σχολείο ή αναγνωρισμένη προϋπηρεσία"></div>' +
      '<div class="field-grid transfer-service-grid">' +
      '<div class="field"><label for="service-period-years-' + index + '">Έτη</label><input type="number" class="service-period-years" id="service-period-years-' + index + '" min="0" max="50" step="1" value="0"></div>' +
      '<div class="field"><label for="service-period-months-' + index + '">Μήνες</label><input type="number" class="service-period-months" id="service-period-months-' + index + '" min="0" max="11" step="1" value="0"></div>' +
      '<div class="field"><label for="service-period-days-' + index + '">Ημέρες</label><input type="number" class="service-period-days" id="service-period-days-' + index + '" min="0" max="29" step="1" value="0"></div></div>';
    serviceRows.appendChild(row);
    if(initial){['years','months','days'].forEach(function(key){if(initial[key]!=null)row.querySelector('.service-period-' + key).value=String(initial[key]);});}
    if(!options.silent)calculate();
  }

  function readServicePeriod(row) {
    return { years:row.querySelector('.service-period-years').value,
      months:row.querySelector('.service-period-months').value,
      days:row.querySelector('.service-period-days').value };
  }

  function syncServiceMode() {
    var mode = byId('serviceMode').value;
    byId('servicePointsDirectPanel').style.display = mode === 'points' ? '' : 'none';
    byId('serviceDirectPanel').style.display = mode === 'direct' ? '' : 'none';
    byId('servicePeriodsPanel').style.display = mode === 'periods' ? '' : 'none';
  }

  function categoryOptionsHtml() {
    return CATEGORY_OPTIONS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('');
  }

  function typeOptionsHtml() {
    return Object.keys(TYPE_LABELS).map(function (key) { return '<option value="' + key + '">' + esc(TYPE_LABELS[key]) + '</option>'; }).join('');
  }

  function addRow(initial, options) {
    options = options || {};
    rowCounter += 1;
    initial = initial || {};
    var row = document.createElement('section');
    row.className = 'transfer-service-row';
    row.dataset.rowId = String(rowCounter);
    row.innerHTML =
      '<div class="transfer-service-row-head"><strong>Υπηρέτηση #' + rowCounter + '</strong><span class="transfer-row-score">0 μόρια Μ.Σ.Δ.</span></div>' +
      '<div class="field-grid transfer-service-grid">' +
        '<div class="field transfer-type-field"><label>Είδος υπηρέτησης</label><select class="msd-type">' + typeOptionsHtml() + '</select></div>' +
        '<div class="field transfer-category-field"><label>Κατηγορία / πλησιέστερο σχολείο</label><select class="msd-category">' + categoryOptionsHtml() + '</select></div>' +
        '<div class="field"><label>Έτη</label><input class="msd-years" type="number" min="0" max="50" step="1" value="0" inputmode="numeric"></div>' +
        '<div class="field"><label>Μήνες</label><input class="msd-months" type="number" min="0" max="11" step="1" value="0" inputmode="numeric"></div>' +
        '<div class="field"><label>Ημέρες <small>15+ → μήνας</small></label><input class="msd-days" type="number" min="0" max="29" step="1" value="0" inputmode="numeric"></div>' +
        '<div class="field transfer-weekdays-field"><label>Ημέρες / εβδομάδα <small class="msd-weekdays-hint">έως 5/5</small></label><input class="msd-weekdays" type="number" min="0" max="5" step="0.01" value="5" inputmode="decimal"></div>' +
      '</div>' +
      '<div class="check-row transfer-remote-row"><label><input class="msd-remote-double" type="checkbox"> Έχει θεμελιωθεί διπλασιασμός απομακρυσμένης σχολικής μονάδας (Ι΄–ΙΓ΄, διετής συνεχόμενη υπηρεσία)</label></div>' +
      '<div class="transfer-service-actions"><span class="field-hint transfer-row-note"></span><button class="remove-row" type="button">Αφαίρεση</button></div>';

    msdRows.appendChild(row);
    // Associate each dynamic label with its own control for keyboard and screen readers.
    row.querySelectorAll('.field').forEach(function(field,fieldNumber){
      var label=field.querySelector('label'),control=field.querySelector('input,select');
      if(!label||!control)return;
      var fieldId='msd-row-' + rowCounter + '-field-' + fieldNumber;
      control.id=fieldId;
      label.htmlFor=fieldId;
    });
    row.setAttribute('aria-label','Υπηρέτηση ΜΣΔ ' + rowCounter);
    if (initial.type) row.querySelector('.msd-type').value = initial.type;
    if (initial.category) row.querySelector('.msd-category').value = initial.category;
    syncRow(row);
    if (!options.silent) calculate();
  }

  function syncRow(row) {
    var type = row.querySelector('.msd-type').value;
    var categoryField = row.querySelector('.transfer-category-field');
    var remoteRow = row.querySelector('.transfer-remote-row');
    var category = row.querySelector('.msd-category').value;
    var fixedCategory = /^abroad_|^study_leave$/.test(type);
    categoryField.classList.toggle('hidden', fixedCategory);

    var fixedFullWeek = /^abroad_|^study_leave$/.test(type);
    var weekdaysInput = row.querySelector('.msd-weekdays');
    var weekdaysHint = row.querySelector('.msd-weekdays-hint');
    if (fixedFullWeek) {
      weekdaysInput.value = '5';
      weekdaysInput.disabled = true;
      weekdaysHint.textContent = 'σταθερά 5/5';
    } else {
      weekdaysInput.disabled = false;
      weekdaysHint.textContent = 'έως 5/5';
    }

    var remoteEligible = type === 'school' && ['I', 'IA', 'IB', 'IG'].indexOf(category) !== -1;
    remoteRow.classList.toggle('hidden', !remoteEligible);
    if (!remoteEligible) row.querySelector('.msd-remote-double').checked = false;

    var note = '';
    if (type === 'prison') note = 'Πλησιέστερη σχολική μονάδα + 5 μονάδες ανά έτος.';
    else if (type === 'digital_tutoring') note = 'Πλησιέστερη σχολική μονάδα + 6 μονάδες ανά έτος.';
    else if (type === 'listed_service_bonus2') note = 'Ισχύει μόνο για τις υπηρεσίες που απαριθμεί η εγκύκλιος: ΥΠΑΙΘΑ, ΠΔΕ, ΔΠΕ/ΔΔΕ, ΙΕΠ κ.ά.';
    else if (type === 'other_secondment') note = 'Χωρίς πρόσθετη προσαύξηση: μονάδες της πλησιέστερης σχολικής μονάδας.';
    else if (type === 'recognized_prior') note = 'Για προϋπηρεσία που η εγκύκλιος αναγνωρίζει και για Μ.Σ.Δ.';
    else if (type === 'abroad_europe') note = 'Η υπηρεσία θεωρείται Α΄ κατηγορίας και υπολογίζεται υποχρεωτικά ως 5/5 ημέρες την εβδομάδα.';
    else if (type === 'abroad_america') note = 'Η υπηρεσία θεωρείται Β΄ κατηγορίας και υπολογίζεται υποχρεωτικά ως 5/5 ημέρες την εβδομάδα.';
    else if (type === 'abroad_other') note = 'Η υπηρεσία θεωρείται Γ΄ κατηγορίας και υπολογίζεται υποχρεωτικά ως 5/5 ημέρες την εβδομάδα.';
    else if (type === 'study_leave') note = 'Η άδεια υπηρεσιακής εκπαίδευσης με αποδοχές θεωρείται Α΄ κατηγορίας και υπολογίζεται υποχρεωτικά ως 5/5 ημέρες την εβδομάδα.';
    row.querySelector('.transfer-row-note').textContent = note;
  }

  function readRow(row) {
    return {
      type: row.querySelector('.msd-type').value,
      category: row.querySelector('.msd-category').value,
      years: Number(row.querySelector('.msd-years').value) || 0,
      months: Number(row.querySelector('.msd-months').value) || 0,
      days: Number(row.querySelector('.msd-days').value) || 0,
      daysPerWeek: Number(row.querySelector('.msd-weekdays').value) || 0,
      remoteDouble: row.querySelector('.msd-remote-double').checked
    };
  }

  function syncMsdMode() {
    var direct = byId('msdMode').value === 'direct';
    byId('msdPeriodsPanel').style.display = direct ? 'none' : '';
    byId('msdDirectPanel').style.display = direct ? '' : 'none';
  }

  function calculate() {
    if (!global.EducationTransfer) return;
    var rows = Array.prototype.slice.call(msdRows.querySelectorAll('.transfer-service-row'));
    var input = {
      mode: byId('mode').value,
      serviceMode: byId('serviceMode').value,
      servicePeriods: Array.prototype.slice.call(serviceRows.querySelectorAll('.transfer-service-period')).map(readServicePeriod),
      serviceDirectPoints: byId('serviceDirectPoints').value,
      serviceYears: Number(byId('serviceYears').value) || 0,
      serviceMonths: Number(byId('serviceMonths').value) || 0,
      serviceDays: Number(byId('serviceDays').value) || 0,
      familyStatusEligible: byId('familyStatusEligible').checked,
      eligibleChildren: Number(byId('eligibleChildren').value) || 0,
      coService: !syncCoService() && byId('coService').checked,
      locality: byId('locality').checked,
      firstPreference: byId('firstPreference').checked,
      msdMode: byId('msdMode').value,
      msdDirectPoints: byId('msdDirectPoints').value,
      msdPeriods: rows.map(readRow)
    };
    // Qualification-based procedures do not publish a comparative point ranking.
    if (input.mode === 'music' || input.mode === 'art' || input.mode === 'intercultural') {
      syncEligibilityDetails();
      if (global.EducationTransferDocuments) global.EducationTransferDocuments.render();
      return;
    }
    if (isEaeMode(input.mode)) input.mode = byId('transferEaeArea').value==='same'?'local':'region'; // Arithmetic depends on area; eligibility is separate.
    var result = global.EducationTransfer.calculate(input);

    // When direct M.S.D. is missing, the full result is unknown. Show a clearly
    // labelled provisional subtotal rather than the misleading bare dash.
    // Never treat an absent M.S.D. amount as zero for the final calculation.
    var missingMsd = !result.msdInputValid;
    var invalidService = !result.serviceInputValid;
    var provisional = global.EducationTransfer.truncate2(
      result.servicePoints + result.coServicePoints + result.familyPoints +
      result.localityPoints + result.firstPreferencePoints
    );
    byId('totalResult').textContent = invalidService ? '—' : formatPoints(missingMsd ? provisional : result.total);
    var serviceMode = result.serviceMode;
    var serviceStatus = '';
    if (serviceMode === 'periods') {
      serviceStatus = invalidService ? 'Οι περίοδοι δεν είναι έγκυρες ή υπερβαίνουν συνολικά τα 50 έτη. Ελέγξτε κάθε πεδίο και το υπηρεσιακό μητρώο.' : 'Υπολογίστηκαν ' + result.serviceDuration.years + ' έτη και ' + result.serviceDuration.months + ' μήνες από τις δηλωμένες περιόδους (χωρίς επικάλυψη).';
    }
    byId('servicePeriodStatus').textContent = serviceStatus;
    var serviceDirectValue = String(input.serviceDirectPoints || '').trim();
    var serviceDirectInvalid = serviceMode === 'points' && serviceDirectValue !== '' && !result.serviceInputValid;
    byId('serviceDirectStatus').textContent = serviceDirectInvalid ? 'Μη έγκυρη τιμή: δώστε μη αρνητικό αριθμό με έως δύο δεκαδικά (έως 125,00).' : '';
    byId('serviceDirectPoints').setAttribute('aria-invalid', serviceDirectInvalid ? 'true' : 'false');
    var totalLabel = byId('transferTotalLabel');
    if (totalLabel) totalLabel.textContent = invalidService ? 'μη έγκυρα μόρια προϋπηρεσίας' : missingMsd ? 'προσωρινές μονάδες (χωρίς Μ.Σ.Δ.)' : 'συνολικές μονάδες';
    byId('servicePointsResult').textContent = invalidService ? '—' : formatPoints(result.servicePoints);
    byId('msdPointsResult').textContent = result.msdPoints === null ? '—' : formatPoints(result.msdPoints);
    // The static field hint already explains the entry format and the no-double-counting rule.
    // Only give an inline message for a genuinely invalid, non-empty value.
    var directValue = String(input.msdDirectPoints || '').trim();
    var directInvalid = input.msdMode === 'direct' && directValue !== '' && !result.msdInputValid;
    byId('msdDirectStatus').textContent = directInvalid ? 'Μη έγκυρη τιμή: δώστε αριθμό από 0 έως 1.000 με έως δύο δεκαδικά (κόμμα ή τελεία).' : '';
    byId('msdDirectPoints').setAttribute('aria-invalid', directInvalid ? 'true' : 'false');
    byId('coServiceResult').textContent = formatPoints(result.coServicePoints);
    byId('familyResult').textContent = formatPoints(result.familyPoints);
    byId('localityResult').textContent = formatPoints(result.localityPoints);
    byId('firstPreferenceResult').textContent = formatPoints(result.firstPreferencePoints);

    rows.forEach(function (row, index) {
      var score = result.msdRows[index] ? result.msdRows[index].points : 0;
      row.querySelector('.transfer-row-score').textContent = formatPoints(score) + ' μόρια Μ.Σ.Δ.';
    });

    var duration = result.serviceDuration;
    var durationText = '';
    if (result.serviceDurationKnown && duration) {
      durationText = duration.years + ' έτη, ' + duration.months + ' μήνες';
      if (duration.roundedDays) durationText += ' (οι ' + duration.roundedDays + ' ημέρες λογίστηκαν ως μήνας)';
    }
    var serviceSummary = result.serviceMode === 'points'
      ? 'Μόρια προϋπηρεσίας: ' + formatPoints(result.servicePoints) + ' (απευθείας καταχώριση από το επίσημο μητρώο).'
      : 'Συνολική υπηρεσία: ' + durationText + '.';
    var invalidServiceMessage = result.serviceMode === 'points'
      ? 'Ο υπολογισμός δεν είναι έγκυρος μέχρι να δοθούν έγκυρα μόρια προϋπηρεσίας.'
      : (result.serviceMode === 'direct'
          ? 'Ο υπολογισμός δεν είναι έγκυρος μέχρι να διορθωθούν τα έτη, οι μήνες ή οι ημέρες της συνολικής υπηρεσίας.'
          : 'Ο υπολογισμός δεν είναι έγκυρος μέχρι να διορθωθούν οι περίοδοι συνολικής υπηρεσίας.');
    var unconfirmedCoService=byId('coService').checked && !input.coService;
    var coChoice=byId('transferCoServiceCase').value;
    var coWarning=unconfirmedCoService?(coChoice==='unspecified'||coChoice==='other'?' Η συνυπηρέτηση δεν έχει επιβεβαιωθεί: +0 μέχρι να επιλεγεί επιλέξιμη περίπτωση/να ελεγχθεί από ΔΔΕ.':' Συνυπηρέτηση: 0 μόρια λόγω μη επιλέξιμου εργασιακού καθεστώτος.'):'';
    byId('statusResult').textContent = invalidService ? invalidServiceMessage : result.msdInputValid ? (serviceSummary + ' Οι ειδικές κατηγορίες/προτεραιότητες δεν περιλαμβάνονται στο άθροισμα.'+coWarning) : 'Το εμφανιζόμενο ποσό είναι προσωρινό και ΔΕΝ περιλαμβάνει Μ.Σ.Δ. ' + serviceSummary + ' Εισαγάγετε τον έγκυρο συνολικό αριθμό Μ.Σ.Δ. ή επιλέξτε υπολογισμό από υπηρετήσεις για την τελική βαθμολογία.'+coWarning;
    if(global.EducationTransferScoreCard)global.EducationTransferScoreCard.render('secondary',{
      total:byId('totalResult').textContent,label:byId('transferTotalLabel').textContent,
      service:byId('servicePointsResult').textContent,msd:byId('msdPointsResult').textContent,
      coservice:byId('coServiceResult').textContent,family:byId('familyResult').textContent,
      locality:byId('localityResult').textContent,first:byId('firstPreferenceResult').textContent,
      status:byId('statusResult').textContent
    });
  }

  function currentGeneralReturnInput(){
    return {origin:byId('transferGeneralOrigin').value,
      eaeYears:byId('transferGeneralEaeYears').value,
      areaYears:byId('transferGeneralEaeAreaYears').value,
      sinceTransferYears:byId('transferGeneralEaeSinceTransfer').value,
      organicServed:byId('transferGeneralEaeOrganic').checked};
  }
  // Shared, text-and-icon status renderer: red = established blocker,
  // yellow = verification needed, green = preliminary pass. Not color alone.
  function showEligibilityVerdict(element,result,extra) {
    var verdict=result.verdict||'needs_verification';
    var notes=Array.isArray(result.advice)?result.advice.slice():[];
    if(extra)notes.push(extra);
    if(verdict==='not_established'){
      element.textContent='⚠ Δεν πληρούται βασική προϋπόθεση'+(notes.length?': '+notes.join(' · '):'.');
    } else if(verdict==='needs_verification'){
      element.textContent='ⓘ Χρειάζονται έλεγχοι/στοιχεία'+(notes.length?': '+notes.join(' · '):'.');
    } else {
      element.textContent='✓ '+result.status+(extra?' · '+extra:'');
    }
    element.setAttribute('data-eligibility-verdict',verdict);
    element.classList.toggle('transfer-eligibility-failed',verdict==='not_established');
    element.classList.toggle('transfer-eligibility-review',verdict==='needs_verification');
    element.classList.toggle('transfer-eligibility-met',verdict==='preliminary_met');
  }

  function syncGeneralReturn(){
    var mode=byId('mode').value;
    var origin=byId('transferGeneralOrigin').value;
    byId('transferGeneralOriginField').style.display=mode==='region'?'':'none';
    byId('transferGeneralFromEaePanel').style.display=mode==='region' && origin!=='general'?'':'none';
    byId('transferGeneralEaeAppointed').style.display=mode==='region'&&origin==='appointed_eae'?'':'none';
    byId('transferGeneralEaeTransferred').style.display=mode==='region'&&origin==='transferred_eae'?'':'none';
    var eligibility=global.EducationTransferEligibility;
    if(eligibility&&eligibility.returnToGeneral && mode==='region' && origin!=='general'){
      var result=eligibility.returnToGeneral(currentGeneralReturnInput());
      var advice=byId('transferGeneralEaeAdvice');
      showEligibilityVerdict(advice,result);
    }
  }
  function syncCoService(){
    var checkbox=byId('coService');
    var choice=byId('transferCoServiceCase').value;
    var docEngine=global.EducationTransferDocuments;
    var mode=byId('mode').value;
    if(isEaeMode(mode) && byId('transferEaeArea').value==='same')mode='local';
    var details=docEngine&&docEngine.coServiceInfo?docEngine.coServiceInfo(choice,mode):null;
    var blocked=!!(details && details.blocked);
    var needsReview=choice==='unspecified' || choice==='other';
    // Unspecified/other stays selectable to keep the detail picker visible;
    // it never yields the four points until an eligible status is selected.
    if(blocked)checkbox.checked=false;
    checkbox.disabled=blocked;
    var field=byId('transferCoServiceCaseField');
    global.EducationTransferSocialInput.syncCoServiceField(checkbox, field, byId('transferCoServiceCase'));
    var advice=byId('transferCoServiceAdvice');
    if(advice)advice.textContent=(checkbox.checked || choice!=='unspecified') && details ? details.summary + (needsReview?' Τα +4 μόρια δεν προστίθενται χωρίς επαλήθευση.':'') : '';
    checkbox.setAttribute('aria-describedby',(blocked||needsReview)?'transferCoServiceAdvice':'');
    var row=checkbox.closest('.check-row');
    if(row)row.classList.toggle('transfer-criterion-unavailable',blocked);
    return blocked || needsReview;
  }

  function syncEaeApplicationRoute(mode) {
    var dest=byId('transferEaeDestination'), branch=byId('transferEaeBranch');
    if(!dest || !branch)return;
    var sensory=mode==='eae_sensory', kedasy=mode==='kedasy', smeae=mode==='smeae';
    var field=byId('transferEaeDestinationField'), note=byId('transferEaeRouteNote');
    Array.prototype.forEach.call(dest.options,function(opt){opt.hidden=sensory?(['deaf','blind'].indexOf(opt.value)===-1):!(smeae&&opt.value==='smeae');});
    if(sensory && ['deaf','blind'].indexOf(dest.value)===-1)dest.value='deaf';
    if(kedasy)dest.value='kedasy';
    if(smeae)dest.value='smeae';
    if(field)field.style.display=sensory?'':'none';
    Array.prototype.forEach.call(branch.options,function(opt){opt.hidden=kedasy && ['other','pe02','pe03','pe04'].indexOf(opt.value)===-1;});
    if(kedasy && ['other','pe02','pe03','pe04'].indexOf(branch.value)===-1)branch.value='other';
    var waitingForKedasyBranch=kedasy && ['pe02','pe03','pe04'].indexOf(branch.value)===-1;
    var eaePanel=byId('transferEaePanel'),branchPrompt=byId('transferEaeKedasyChooseBranch');
    if(eaePanel)eaePanel.classList.toggle('kedasy-awaits-branch',waitingForKedasyBranch);
    if(branchPrompt)branchPrompt.hidden=!waitingForKedasyBranch;
    if(note)note.textContent=sensory?'Επιλέξτε Σχολείο Κωφών (ΕΝΓ) ή Τυφλών (Braille). Απαιτείται επιπλέον η αντίστοιχη πιστοποιημένη γνώση.':kedasy?'Για ΚΕΔΑΣΥ επιτρέπονται μόνο ΠΕ02, ΠΕ03 ή ΠΕ04, εφόσον προβλέπεται αντίστοιχη οργανική θέση και πληρούνται τα προσόντα ΕΑΕ.':smeae?'Η αίτηση αυτή αφορά ΣΜΕΑΕ/ΕΕΕΕΚ· Κωφών/Τυφλών και ΚΕΔΑΣΥ έχουν ξεχωριστούς κωδικούς αίτησης.':'';
    var pe11Row=byId('transferEaePe11QualificationRow');
    if(pe11Row)pe11Row.style.display=kedasy?'none':'';
    if(kedasy){
      var pe11Check=document.querySelector('[data-eae-qualification="pe11"]');
      if(pe11Check)pe11Check.checked=false;
    }
  }

  function syncMode() {
    var mode = byId('mode').value;
    var isLocal = mode === 'local' || (isEaeMode(mode) && byId('transferEaeArea').value==='same');
    var qualifications = mode === 'music' || mode === 'art' || mode === 'intercultural';
    byId('firstPreferenceRow').classList.toggle('hidden', isLocal || qualifications);
    if (isLocal || qualifications) byId('firstPreference').checked = false;
    var guidance = byId('transferModeGuidance');
    var scoreBlock = byId('transferScoringResults');
    if (scoreBlock) scoreBlock.style.display = qualifications ? 'none' : '';
    var specialCaseField=byId('transferSpecialCaseField');if(specialCaseField)specialCaseField.style.display=(!qualifications&&!isLocal)?'':'none';
    if(isLocal || qualifications)byId('transferSpecialCase').value='none';
    ['transferNumericalInputs','transferMsdCard','transferSocialCriteriaCard'].forEach(function(id){ var e=byId(id); if(e) e.style.display=qualifications?'none':''; });
    var q=byId('transferQualificationPanel'); if(q) q.style.display=qualifications?'':'none';
    var qt=byId('transferQualificationTitle'); if(qt) qt.textContent=mode==='music'?'Μετάθεση σε Μουσικό Σχολείο — Φάκελος προσόντων':mode==='art'?'Μετάθεση σε Καλλιτεχνικό Σχολείο — Φάκελος προσόντων':'Μετάθεση σε Πειραματικό Σχολείο Διαπολιτισμικής Εκπαίδευσης — Φάκελος προσόντων';
    var qi=byId('transferQualificationIntro'); if(qi) qi.textContent=mode==='music'?'Γενική παιδεία: ελέγχονται τα κοινά προσόντα, χωρίς απαίτηση μουσικής εξειδίκευσης. Μουσική παιδεία: απαιτείται πρόσθετη τεκμηρίωση ανά μουσικό αντικείμενο.':mode==='art'?'Για Καλλιτεχνικά: υπηρέτηση οργανικής, πενταετής διδακτική εμπειρία (με εξαιρέσεις), φάκελος προσόντων και ειδική κρίση για ΠΕ08, ΠΕ11, ΠΕ79.01, ΠΕ91.01, ΠΕ91.02. Δεν προβλέπεται αριθμητική κατάταξη.':'Για Πειραματικά Διαπολιτισμικής: θεμελίωση υπηρεσιακού δικαιώματος και συνεκτίμηση συγκεκριμένων προσόντων κατά σειρά προτεραιότητας, χωρίς μοριοδότηση ή ενιαία κατάταξη.';
    var eaePanel=byId('transferEaePanel');if(eaePanel)eaePanel.style.display=isEaeMode(mode)?'':'none';
    syncEaeApplicationRoute(mode);
    var musicPanel=byId('transferMusicEligibility');if(musicPanel)musicPanel.style.display=mode==='music'?'':'none';
    var artPanel=byId('transferArtEligibility');if(artPanel)artPanel.style.display=mode==='art'?'':'none';
    var crossPanel=byId('transferInterculturalEligibility');if(crossPanel)crossPanel.style.display=mode==='intercultural'?'':'none';
    var crossNotes=byId('transferInterculturalNotes');if(crossNotes)crossNotes.style.display=mode==='intercultural'?'':'none';
    var typeField=byId('transferEducationTypeField');if(typeField)typeField.style.display=mode==='music'?'':'none';
    var footnote=byId('transferQualificationFootnote');if(footnote)footnote.style.display=mode==='music'?'':'none';
    var typeLabel=byId('transferEducationType');if(typeLabel){
      var specialtyOption=typeLabel.querySelector('option[value="specialized"]');
      if(specialtyOption) specialtyOption.textContent=mode==='music'?'Μουσική παιδεία (ΠΕ79.01/ΤΕ16)':'Καλλιτεχνική εξειδίκευση';
    }
    syncGeneralReturn();
    syncCoService();
    syncEligibilityDetails();
    if(global.EducationTransferDocuments) global.EducationTransferDocuments.render();
    if (mode === 'smeae') {
      guidance.innerHTML = '<strong>ΣΜΕΑΕ / ΕΕΕΕΚ:</strong> Αφορά μετάθεση σε δομές Ειδικής Αγωγής, είτε έχεις τώρα οργανική στη Γενική είτε στην ΕΑΕ, εφόσον πληροίς τις προβλεπόμενες προϋποθέσεις. Για βελτίωση θέσης εντός της ίδιας περιοχής στην ΕΑΕ ή για οριστική τοποθέτηση ακολουθείται ξεχωριστή διαδικασία.';
    } else if (mode === 'eae_sensory') {
      guidance.innerHTML = '<strong>Σχολεία Κωφών / Τυφλών:</strong> Αφορά μετάθεση στις αντίστοιχες δομές ΕΑΕ με τις απαιτούμενες προϋποθέσεις και πιστοποιημένη γνώση ΕΝΓ ή Braille, κατά περίπτωση. Η βελτίωση θέσης και η οριστική τοποθέτηση εξετάζονται χωριστά.';
    } else if (mode === 'kedasy') {
      guidance.innerHTML = '<strong>ΚΕΔΑΣΥ:</strong> Αφορά μετάθεση σε ΚΕΔΑΣΥ για τους προβλεπόμενους κλάδους και με τα απαιτούμενα προσόντα ΕΑΕ. Η βελτίωση θέσης και η οριστική τοποθέτηση αποτελούν χωριστή διαδικασία.';
    } else if (mode === 'music') {
      guidance.innerHTML = '<strong>Μουσικά Σχολεία — αξιολόγηση προσόντων, όχι μορίων.</strong> Δεν παρέχεται αριθμητική κατάταξη. Ελέγξτε τίτλους σπουδών, εξειδίκευση (ιδιαίτερα στις μουσικές ειδικότητες), προηγούμενη διδακτική εμπειρία, επιμόρφωση και τα αποδεικτικά που προβλέπει η οικεία εγκύκλιος. Μην υποβάλλετε άσχετα έγγραφα.';
    } else if (mode === 'art') {
      guidance.innerHTML = '<strong>Καλλιτεχνικά Σχολεία — χωρίς πίνακα μορίων.</strong> Ελέγχονται η υπηρέτηση οργανικής, η πενταετία (εκτός ειδικών εξαιρέσεων), οι τίτλοι/εμπειρία και η συνάφεια προσόντων ανά κλάδο. Για ΠΕ08, ΠΕ11, ΠΕ79.01, ΠΕ91.01, ΠΕ91.02 υπάρχει εισήγηση της Επιστημονικής Επιτροπής Καλλιτεχνικής Παιδείας. Βάση: εγκύκλιος 138014/Ε2/15-10-2026, Κεφ. ΣΤ΄, σελ. 41–43.';
    } else if (mode === 'intercultural') {
      guidance.innerHTML = '<strong>Πειραματικά Σχολεία Διαπολιτισμικής Εκπαίδευσης:</strong> ειδική διαδικασία προσόντων χωρίς υπολογισμό μορίων. Ελέγχονται η οργανική θέση έως 31/08/2027, η διετία για ήδη υπηρετούντες, τα οργανικά κενά και τα πρόσθετα προσόντα με τη σειρά της εγκυκλίου 138014/Ε2/2026, Κεφ. Ζ΄. Ο έλεγχος δεν υποκαθιστά απόφαση ΔΔΕ.';
    } else if (isLocal) {
      guidance.innerHTML = '<strong>Οριστική τοποθέτηση / βελτίωση:</strong> εξετάζονται οι δήμοι των συγκεκριμένων σχολείων και δεν ισχύουν μόρια πρώτης προτίμησης.';
    } else {
      guidance.innerHTML = '<strong>Μετάθεση από περιοχή σε περιοχή — Γενική Εκπαίδευση:</strong> Αφορά μετάθεση στη Γενική/Επαγγελματική Εκπαίδευση με επιλογή περιοχής, είτε έχεις τώρα οργανική στη Γενική είτε στην ΕΑΕ, εφόσον πληροίς τις αντίστοιχες προϋποθέσεις. Για οριστική τοποθέτηση/βελτίωση υποβάλλεται άλλη αίτηση.';
    }
    calculate();
  }

  function currentEaeInput() {
    var qualifications=Array.prototype.map.call(document.querySelectorAll('[data-eae-qualification]:checked'),function(input){return input.getAttribute('data-eae-qualification');});
    // Retain a legacy field for older consumers without making it an additional UI control.
    byId('transferEaeQualification').value=qualifications[0]||'none';
    return {origin:byId('transferEaeOrigin').value,directAppointment:byId('transferEaeDirectAppointment').checked,area:byId('transferEaeArea').value,destination:byId('transferEaeDestination').value,branch:byId('transferEaeBranch').value,
      qualification:qualifications[0]||'none',qualifications:qualifications,eaeYears:byId('transferEaeExperienceYears').value,
      sensoryCertification:byId('transferEaeSensoryCertification').value,
      teachingYears:byId('transferEaeTeachingYears').value,newly:byId('transferEaeNewly').checked,
      areaYears:byId('transferEaeAreaYears').value};
  }
  function currentMusicInput() {
    return {educationType:byId('transferEducationType').value,organic:byId('transferMusicOrganic').checked,
      teachingYears:byId('transferMusicTeachingYears').value,exceptionType:byId('transferMusicException').value,
      subject:byId('transferMusicSubject').value};
  }
  // Legacy branch classifications are still used for substantive qualification advice.
  // Vacancy filtering always operates on the full official specialty code.
  function artLegacyBranch(code){
    if(code==='ΠΕ08')return 'pe08';
    if(code==='ΠΕ11')return 'pe11';
    if(code==='ΠΕ79–ΤΕ16'||code==='ΠΕ79'||code==='ΠΕ79.01'||code==='ΤΕ16')return 'pe79';
    if(code==='ΠΕ91.01')return 'pe9101';
    if(code==='ΠΕ91.02')return 'pe9102';
    return code?'general':'other';
  }
  function currentArtInput() {
    var branchCode=byId('transferArtBranch').value;
    return {branch:artLegacyBranch(branchCode),branchCode:branchCode,
      school:byId('transferArtSchool').value,
      specialization:byId('transferArtSpecializationRow').style.display==='none'?null:byId('transferArtSpecialization').value,
      orientation:byId('transferArtOrientation').value,
      organic:byId('transferArtOrganic').checked,teachingYears:byId('transferArtTeachingYears').value,
      exceptionType:byId('transferArtException').value};
  }
  function syncArtVacancies(){
    var register=global.EducationArtisticVacancies;
    var branch=byId('transferArtBranch'),school=byId('transferArtSchool'),spec=byId('transferArtSpecialization');
    if(!register||!branch||!school||!spec)return;
    if(branch.options.length<=1){
      register.branches().forEach(function(item){
        var option=document.createElement('option'); option.value=item.code;
        option.textContent=item.code+(item.label?' — '+item.label:'')+' ('+item.positions+' '+(item.positions===1?'κενό':'κενά')+')';
        branch.appendChild(option);
      });
    }
    if(school.getAttribute('data-filter-branch')!==branch.value){
      school.innerHTML='';
      var placeholder=document.createElement('option');placeholder.value='';placeholder.textContent=branch.value?'— Επιλέξτε σχολείο —':'— Επιλέξτε πρώτα κλάδο —';school.appendChild(placeholder);
      register.schools(branch.value).forEach(function(item){
        var option=document.createElement('option');option.value=item.school;
        option.textContent=item.school+' — '+item.directorate+' ('+item.vacancies+' '+(item.vacancies===1?'κενό':'κενά')+')';
        school.appendChild(option);
      });
      school.setAttribute('data-filter-branch',branch.value);
      spec.setAttribute('data-filter-key','');
    }
    school.disabled=!branch.value;
    var specItems=register.specializations(branch.value,school.value);
    var key=branch.value+'|'+school.value;
    if(spec.getAttribute('data-filter-key')!==key){
      spec.innerHTML='';
      var empty=document.createElement('option');empty.value='';empty.textContent='— Επιλέξτε ειδίκευση —';spec.appendChild(empty);
      specItems.forEach(function(item){
        var opt=document.createElement('option');opt.value=item.name;
        opt.textContent=(item.name||'Χωρίς ειδικότερη εξειδίκευση')+' ('+item.vacancies+' '+(item.vacancies===1?'κενό':'κενά')+')';spec.appendChild(opt);
      });
      if(specItems.length===1)spec.selectedIndex=1;
      spec.setAttribute('data-filter-key',key);
    }
    var row=byId('transferArtSpecializationRow');
    row.style.display=specItems.length>1||specItems.some(function(item){return !!item.name;})?'':'none';
    if(row.style.display==='none'&&specItems.length===1)spec.selectedIndex=1;
    var selected=row.style.display==='none'?null:(spec.selectedIndex>0?spec.value:null);
    var matches=selected===null&&row.style.display!=='none'?0:register.count(branch.value,school.value,selected);
    var msg=byId('transferArtAvailabilitySummary');
    msg.textContent=matches>0?'Δηλωμένα οργανικά κενά: '+matches+' στον επιλεγμένο κλάδο, σχολείο'+(selected?' και αντικείμενο '+selected:'')+'. Η τελική διαθεσιμότητα επιβεβαιώνεται στο επίσημο σύστημα.':
      !branch.value?'Επιλέξτε κλάδο Δ.Ε. με προκηρυγμένα κενά 2026–2027.':
      !school.value?'Επιλέξτε σχολείο με οργανικό κενό για τον κλάδο.':'Επιλέξτε την ακριβή προκηρυγμένη ειδίκευση.';
  }
  // Annual vacancy table: choose a branch, then a school with a corresponding published vacancy.
  function syncInterculturalVacancies() {
    var register=global.EducationInterculturalVacancies;
    var branch=byId('transferInterculturalBranch'),school=byId('transferInterculturalSchool');
    var flag=byId('transferInterculturalVacancy'),summary=byId('transferInterculturalAvailabilitySummary');
    if(!register||!branch||!school||!flag)return;
    if(branch.options && branch.options.length<=1) {
      var oldBranch=branch.value;
      register.availableBranches().forEach(function(item){
        var option=document.createElement('option');
        option.value=item.code;
        option.textContent=item.code+(item.label?' — '+item.label:'')+' ('+item.positions+' '+(item.positions===1?'κενό':'κενά')+')';
        branch.appendChild(option);
      });
      if(register.hasBranch(oldBranch))branch.value=oldBranch;
    }
    var oldSchool=school.value,available=register.schoolsForBranch(branch.value);
    if(school.getAttribute('data-filter-branch')!==branch.value){
      school.innerHTML='';
      var placeholder=document.createElement('option');
      placeholder.value='';
      placeholder.textContent=branch.value?'— Επιλέξτε σχολείο —':'— Επιλέξτε πρώτα κλάδο —';
      school.appendChild(placeholder);
      available.forEach(function(v){
        var option=document.createElement('option');
        option.value=v.school;
        option.textContent=v.school+' — '+v.directorate+' ('+v.vacancies+' '+(v.vacancies===1?'κενό':'κενά')+')';
        school.appendChild(option);
      });
      school.setAttribute('data-filter-branch',branch.value);
      if(available.some(function(v){return v.school===oldSchool;}))school.value=oldSchool;
    }
    school.disabled=!branch.value;
    var positions=register.count(branch.value,school.value);
    flag.value=(!branch.value||!school.value)?'unknown':positions>0?'yes':'no';
    if(summary)summary.textContent=positions>0
      ?'Δηλωμένα οργανικά κενά: '+positions+' — '+branch.value+', '+school.value+'. Η τελική διαθεσιμότητα επιβεβαιώνεται στο teachers.minedu.gov.gr.'
      :branch.value?'Επιλέξτε σχολείο από τις διαθέσιμες θέσεις του κλάδου '+branch.value+'.':'Επιλέξτε κλάδο Δ.Ε. με προκηρυγμένο οργανικό κενό 2026–2027.';
  }

  function currentInterculturalInput(){
    return {branch:byId('transferInterculturalBranch').value,school:byId('transferInterculturalSchool').value,
      organic:byId('transferInterculturalOrganic').value,
      current:byId('transferInterculturalCurrent').value,
      years:byId('transferInterculturalYears').value,
      vacancy:byId('transferInterculturalVacancy').value,
      languageCase:byId('transferInterculturalLanguageCase').value,
      qualifications:Array.prototype.map.call(document.querySelectorAll('[data-intercultural-qual]:checked'),function(el){return el.getAttribute('data-intercultural-qual');})};
  }
  function syncDossier(kind,selectId,changeId,outputId){
    var eligibility=global.EducationTransferEligibility;
    if(!eligibility || !eligibility.dossier)return;
    var r=eligibility.dossier({kind:kind,year:byId(selectId).value,newElements:byId(changeId).checked});
    byId(outputId).textContent=r.status+' '+r.limitation;
  }
  function syncEligibilityDetails() {
    var mode=byId('mode').value, eae=isEaeMode(mode),music=mode==='music';
    syncEaeApplicationRoute(mode);
    var sameArea=eae&&byId('transferEaeArea').value==='same';
    var preferenceRow=byId('firstPreferenceRow');
    if(preferenceRow)preferenceRow.classList.toggle('hidden',mode==='local'||sameArea||mode==='music'||mode==='art'||mode==='intercultural');
    if(sameArea)byId('firstPreference').checked=false;
    var origin=byId('transferEaeOrigin').value;
    var hasFiveYears=!!document.querySelector('[data-eae-qualification="experience"]:checked');
    var directAppointment=byId('transferEaeDirectAppointment');
    var elig=global.EducationTransferEligibility;
    var alreadyChecked=eae&&elig&&elig.eaeEntryDocumentsAlreadyChecked({origin:origin,directAppointment:directAppointment.checked});
    byId('transferEaeDirectAppointmentRow').hidden=!eae||origin!=='eae';
    byId('transferEaeQualificationsFieldset').hidden=alreadyChecked;
    byId('transferEaePreviousYearFieldGrid').style.display=alreadyChecked?'none':'';
    byId('transferEaeExperienceRow').style.display=eae&&!alreadyChecked&&hasFiveYears?'':'none';
    byId('transferEaeSensoryCertificationRow').style.display=eae&&byId('mode').value==='eae_sensory'?'':'none';
    byId('transferEaeGeneralYearsRow').style.display=eae&&origin==='general'?'':'none';
    byId('transferEaeNewlyRow').style.display=eae&&origin==='general'?'':'none';
    byId('transferEaeAreaYearsRow').style.display=eae&&origin==='general'&&byId('transferEaeNewly').checked?'':'none';
    byId('transferMusicSpecializationPanel').style.display=music&&byId('transferEducationType').value==='specialized'?'':'none';
    var art=mode==='art';
    if(art)syncArtVacancies();
    var artBranch=artLegacyBranch(byId('transferArtBranch').value);
    var isArtSpecialized=['pe08','pe11','pe79','pe9101','pe9102'].indexOf(artBranch)!==-1;
    byId('transferArtOrientationRow').style.display=art&&isArtSpecialized?'':'none';
    if(elig&&eae){
      var result=elig.eae(currentEaeInput());
      var advice=byId('transferEaeAdvice');
      var verdict=result.verdict||'needs_verification';
      // The icon and explicit wording accompany color for color-vision deficiencies.
      // Avoid repeating the same status headline twice before the actual problem.
      advice.textContent=verdict==='not_established' ?
        '⚠ Δεν πληρούται βασική προϋπόθεση: '+result.advice.join(' · ') :
        verdict==='needs_verification' ?
          'ⓘ Χρειάζονται έλεγχοι/στοιχεία'+(result.advice.length?': '+result.advice.join(' · '):'.') :
          '✓ '+result.status;
      advice.setAttribute('data-eligibility-verdict',verdict);
      advice.classList.toggle('transfer-eligibility-failed',verdict==='not_established');
      advice.classList.toggle('transfer-eligibility-review',verdict==='needs_verification');
      advice.classList.toggle('transfer-eligibility-met',verdict==='preliminary_met');
      if(alreadyChecked)byId('transferEaeDossierAdvice').textContent=elig.EAE_ENTRY_DOCUMENTS_NOTE;
      else syncDossier('eae','transferEaePreviousYear','transferEaeNewDocuments','transferEaeDossierAdvice');
    }
    if(elig&&music){
      var mr=elig.music(currentMusicInput());
      showEligibilityVerdict(byId('transferMusicAdvice'),mr);
      syncDossier('music','transferMusicPreviousYear','transferMusicNewDocuments','transferMusicDossierAdvice');
    }
    if(elig&&mode==='intercultural'){
      syncInterculturalVacancies();
      byId('transferInterculturalYearsRow').style.display=byId('transferInterculturalCurrent').value==='yes'?'':'none';
      var ic=elig.intercultural(currentInterculturalInput());
      var message=byId('transferInterculturalAdvice');
      showEligibilityVerdict(message,ic,ic.languageException?'Σχολείο με πλειοψηφία μαθητών Ρομά: δεν απαιτείται το πρόσθετο προσόν ξένης γλώσσας προέλευσης.':'');
      syncDossier('intercultural','transferInterculturalPreviousYear','transferInterculturalNewDocuments','transferInterculturalDossierAdvice');
    }
    if(elig&&art){
      var ar=elig.art(currentArtInput());
      showEligibilityVerdict(byId('transferArtAdvice'),ar);
      syncDossier('art','transferArtPreviousYear','transferArtNewDocuments','transferArtDossierAdvice');
    }
  }

  function reset() {
    byId('mode').value = 'region';
    byId('transferGeneralOrigin').value='general';
    ['transferGeneralEaeYears','transferGeneralEaeAreaYears','transferGeneralEaeSinceTransfer'].forEach(function(id){byId(id).value='0';});
    byId('transferGeneralEaeOrganic').checked=false;
    byId('serviceMode').value = 'points';
    syncServiceMode();
    serviceRows.innerHTML='';
    serviceRowCounter=0;
    addServicePeriod(null,{silent:true});
    byId('transferSpecialCase').value='none';
    byId('serviceDirectPoints').value = '';
    byId('serviceYears').value = '0';
    byId('serviceMonths').value = '0';
    byId('serviceDays').value = '0';
    byId('eligibleChildren').value = '0';
    ['familyStatusEligible', 'coService', 'locality', 'firstPreference'].forEach(function (id) { byId(id).checked = false; });
    byId('transferEaeOrigin').value='general';
    byId('transferEaeDirectAppointment').checked=false;
    byId('transferEaeArea').value='other';
    byId('transferEaeDestination').value='smeae';
    byId('transferEaeBranch').value='other';
    byId('transferEaeQualification').value='none';
    document.querySelectorAll('[data-eae-qualification]').forEach(function(el){el.checked=false;});
    byId('transferEaeSensoryCertification').value='unknown';
    byId('transferEaeExperienceYears').value='0';
    byId('transferEaeTeachingYears').value='0';
    byId('transferEaeNewly').checked=false;
    byId('transferEaeAreaYears').value='0';
    byId('transferEaePreviousYear').value='none';
    byId('transferEaeNewDocuments').checked=false;
    byId('transferEducationType').value='general';
    byId('transferMusicTeachingYears').value='0';
    byId('transferMusicException').value='none';
    byId('transferMusicOrganic').checked=false;
    byId('transferMusicSubject').value='unspecified';
    byId('transferMusicPreviousYear').value='none';
    byId('transferMusicNewDocuments').checked=false;
    byId('transferArtBranch').value='';
    byId('transferArtSchool').value='';
    byId('transferArtSpecialization').value='';
    byId('transferArtOrientation').value='';
    byId('transferArtTeachingYears').value='0';
    byId('transferArtException').value='none';
    byId('transferArtOrganic').checked=false;
    byId('transferArtPreviousYear').value='none';
    byId('transferArtNewDocuments').checked=false;
    ['transferInterculturalOrganic','transferInterculturalVacancy','transferInterculturalLanguageCase'].forEach(function(id){byId(id).value='unknown';});
    byId('transferInterculturalBranch').value='';
    byId('transferInterculturalSchool').value='';
    byId('transferInterculturalCurrent').value='no';
    byId('transferInterculturalYears').value='0';
    byId('transferInterculturalPreviousYear').value='none';
    byId('transferInterculturalNewDocuments').checked=false;
    document.querySelectorAll('[data-intercultural-qual]').forEach(function(el){el.checked=false;});
    byId('transferCoServiceCase').value = 'unspecified';
    byId('msdMode').value = 'direct';
    byId('msdDirectPoints').value = '';
    syncMsdMode();
    msdRows.innerHTML = '';
    rowCounter = 0;
    addRow({ type: 'school', category: 'A' }, { silent: true });
    syncMode();
    if(global.EducationTransferDocuments) global.EducationTransferDocuments.render();
  }

  function init() {
    if (initialized) return;
    initialized = true;
    msdRows = byId('msdRows');
    serviceRows = byId('servicePeriodRows');
    if (!msdRows || !global.EducationTransfer) return;

    byId('addMsdRow').addEventListener('click', function () { addRow(); });
    byId('addServicePeriod').addEventListener('click',function(){addServicePeriod();});
    byId('serviceMode').addEventListener('change',function(){syncServiceMode();calculate();});
    serviceRows.addEventListener('click',function(event){
      var remove=event.target.closest&&event.target.closest('.remove-service-period');
      if(!remove)return;
      var period=remove.closest('.transfer-service-period');
      if(period)period.remove();
      if(!serviceRows.querySelector('.transfer-service-period'))addServicePeriod(null,{silent:true});
      calculate();
    });
    byId('msdMode').addEventListener('change', function () { syncMsdMode(); calculate(); });
    byId('resetBtn').addEventListener('click', reset);
    byId('mode').addEventListener('change', syncMode);
    if(global.EducationTransferDocuments) global.EducationTransferDocuments.init();

    document.addEventListener('input', function (event) {
      var target = event.target;
      if (!target) return;
      if (target.id === 'serviceDirectPoints' || target.id === 'msdDirectPoints') capTransferDirectPoints(target);
      if (target.id === 'serviceYears' || target.classList.contains('msd-years') || target.classList.contains('service-period-years')) clampInput(target, 50);
      if (target.id === 'transferInterculturalYears' || target.id === 'transferEaeTeachingYears') clampInterculturalYears(target);
      if (target.id === 'transferEaeExperienceYears') clampInterculturalYears(target);
      if (target.id === 'transferEaeAreaYears' || target.id === 'transferGeneralEaeAreaYears') clampAreaYears(target);
      if (target.id === 'serviceMonths' || target.classList.contains('msd-months') || target.classList.contains('service-period-months')) clampInput(target, 11);
      if (target.id === 'serviceDays' || target.classList.contains('msd-days') || target.classList.contains('service-period-days')) clampInput(target, 29);
      if (target.id === 'eligibleChildren') global.EducationTransferSocialInput.clampChildren(target);
      if (target.classList.contains('msd-weekdays') && target.value !== '') {
        var n = Number(target.value);
        if (Number.isFinite(n)) target.value = String(Math.max(0, Math.min(5, n)));
      }
      if (target.closest && target.closest('.edu-page-transfer')) {syncGeneralReturn();syncEligibilityDetails();calculate();}
    });

    document.addEventListener('change', function (event) {
      var target = event.target;
      if (!target) return;
      if (target.id === 'serviceDirectPoints' || target.id === 'msdDirectPoints') capTransferDirectPoints(target);
      if (target.id === 'transferEaeAreaYears' || target.id === 'transferGeneralEaeAreaYears') clampAreaYears(target);
      if (target.id === 'transferInterculturalYears' || target.id === 'transferEaeTeachingYears') clampInterculturalYears(target);
      if (target.id === 'transferEaeExperienceYears') clampInterculturalYears(target);
      var row = target.closest ? target.closest('.transfer-service-row') : null;
      if (row && (target.classList.contains('msd-type') || target.classList.contains('msd-category'))) syncRow(row);
      if (target.closest && target.closest('.edu-page-transfer')) {syncGeneralReturn();syncEligibilityDetails();calculate();if(target.id==='transferCoServiceCase' && global.EducationTransferDocuments)global.EducationTransferDocuments.render();}
    });

    msdRows.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('.remove-row') : null;
      if (!button) return;
      var row = button.closest('.transfer-service-row');
      if (row) row.remove();
      if (!msdRows.querySelector('.transfer-service-row')) addRow(null, { silent: true });
      calculate();
    });

    addRow({ type: 'school', category: 'A' }, { silent: true });
    addServicePeriod(null,{silent:true});
    syncServiceMode();
    syncMsdMode();
    syncMode();
  }

  global.EducationTransferUI = Object.freeze({
    init: init,
    calculate: calculate,
    reset: reset,
    addRow: addRow,
    syncMode: syncMode
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window);
