/*
 * Απόσπαση εκπαιδευτικών στο εξωτερικό
 * Βάση: Υ.Α. 83046/Η2/30-06-2020 (Β' 2687), άρθρο 3.
 */
(function (global) {
  "use strict";

  const MAIN_LANGUAGE_POINTS = Object.freeze({
    "": 0,
    b2: 0,
    c1: 30,
    c2: 50
  });

  const ALTERNATIVE_LANGUAGE_POINTS = Object.freeze({
    "": 0,
    b2: 0,
    c1: 20,
    c2: 30
  });

  const SECOND_LANGUAGE_POINTS = Object.freeze({
    none: 0,
    b2: 10,
    c1: 20,
    c2: 30
  });

  const LEVEL_RANK = Object.freeze({
    "": 0,
    b2: 2,
    c1: 3,
    c2: 4
  });

  function number(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function nonNegativeInteger(value) {
    return Math.max(0, Math.floor(number(value)));
  }

  function academicPoints(options = {}) {
    return (options.phd ? 50 : 0)
      + (options.master ? 25 : 0)
      + (options.secondMaster ? 15 : 0)
      + (options.secondDegree ? 15 : 0);
  }

  function tableLanguagePoints(tableType, countryLanguageLevel, alternativeLanguageLevel) {
    if (tableType === "main") return MAIN_LANGUAGE_POINTS[countryLanguageLevel] || 0;
    if (tableType === "alternative") return ALTERNATIVE_LANGUAGE_POINTS[alternativeLanguageLevel] || 0;
    return 0;
  }

  function secondLanguagePoints(level, isDistinct) {
    if (level === "none" || !level) return 0;
    return isDistinct ? (SECOND_LANGUAGE_POINTS[level] || 0) : 0;
  }

  function calculate(options = {}) {
    const tableType = options.tableType || "";
    const educationYears = Math.min(global.EducationCore.MAX_SERVICE_YEARS, nonNegativeInteger(options.educationYears));
    const teachingYears = Math.min(global.EducationCore.MAX_SERVICE_YEARS, nonNegativeInteger(options.teachingYears));
    const branchAllowed = options.branchAllowed || "";
    const blockingIssue = options.blockingIssue || "";
    const bilingualPosition = options.bilingualPosition || "unknown";

    const countryLanguageLevel = options.countryLanguageLevel || "";
    const alternativeLanguageLevel = options.alternativeLanguageLevel || "";
    const alternativeLanguage = options.alternativeLanguage || "";
    const alternativeDifferentFromCountry = options.alternativeDifferentFromCountry || "";
    const hostBilingualLevel = options.hostBilingualLevel || "";

    const secondLanguageLevel = options.secondLanguageLevel || "none";
    const secondLanguageDistinct = options.secondLanguageDistinct || "";

    const academic = academicPoints(options);
    const tableLanguage = tableLanguagePoints(
      tableType,
      countryLanguageLevel,
      alternativeLanguageLevel
    );
    const second = secondLanguagePoints(
      secondLanguageLevel,
      secondLanguageDistinct === "yes"
    );

    const unanswered = [];
    const issues = [];
    const warnings = [];

    if (options.specialtySelected !== true) {
      unanswered.push("ειδικότητα (Παράρτημα ΙΙΙ)");
    } else if (options.preferenceSelected !== true) {
      unanswered.push("1η προτίμηση χώρας / περιοχής (Παράρτημα ΙΙΙ)");
    } else if (branchAllowed === "no") {
      issues.push("Η ειδικότητα δεν περιλαμβάνεται για τη συγκεκριμένη χώρα/περιοχή στο Παράρτημα ΙΙΙ της πρόσκλησης.");
    }

    if (options.educationYearsAnswered !== true) {
      unanswered.push("5ετής εκπαιδευτική υπηρεσία");
    } else if (educationYears < 5) {
      issues.push("Απαιτούνται τουλάχιστον 5 έτη εκπαιδευτικής υπηρεσίας.");
    }

    if (options.teachingYearsAnswered !== true) {
      unanswered.push("3ετής διδακτική υπηρεσία");
    } else if (teachingYears < 3) {
      issues.push("Απαιτούνται τουλάχιστον 3 έτη διδακτικής υπηρεσίας μετά το ΦΕΚ διορισμού.");
    }

    if (!tableType) {
      unanswered.push("τύπος αξιολογικού πίνακα");
    }

    if (tableType === "main") {
      if (!countryLanguageLevel) unanswered.push("επίπεδο γλώσσας χώρας υποδοχής");
      else if (LEVEL_RANK[countryLanguageLevel] < LEVEL_RANK.b2) {
        issues.push("Για τον Βασικό Πίνακα απαιτείται τουλάχιστον Β2 στη γλώσσα της χώρας υποδοχής.");
      }
    }

    if (tableType === "alternative") {
      if (!alternativeLanguage) unanswered.push("εναλλακτική γλώσσα");
      if (!alternativeLanguageLevel) unanswered.push("επίπεδο εναλλακτικής γλώσσας");
      else if (LEVEL_RANK[alternativeLanguageLevel] < LEVEL_RANK.b2) {
        issues.push("Για τον Εναλλακτικό Πίνακα απαιτείται τουλάχιστον Β2 στην αγγλική, γαλλική ή γερμανική.");
      }

      if (!alternativeDifferentFromCountry) {
        unanswered.push("αν η εναλλακτική γλώσσα είναι διαφορετική από τη γλώσσα της χώρας");
      } else if (alternativeDifferentFromCountry === "no") {
        issues.push("Ο Εναλλακτικός Πίνακας χρησιμοποιείται όταν η αγγλική/γαλλική/γερμανική δεν είναι η γλώσσα της χώρας απόσπασης.");
      }
    }

    const bilingualLevel = tableType === "main" ? countryLanguageLevel : hostBilingualLevel;
    const bilingualLevelSufficient = (LEVEL_RANK[bilingualLevel] || 0) >= LEVEL_RANK.c1;
    const bilingualPending = bilingualPosition === "unknown" && !bilingualLevelSufficient;
    if (bilingualPosition === "unknown" && options.preferenceSelected === true && tableType) {
      if (bilingualLevelSufficient) {
        warnings.push("Η θέση δεν είναι ακόμη γνωστή, αλλά το δηλωμένο επίπεδο γλώσσας καλύπτει και την απαίτηση Γ1/C1 για δίγλωσση διδασκαλία.");
      } else {
        warnings.push("Η θέση δεν είναι ακόμη γνωστή. Αν απαιτεί δίγλωσση διδασκαλία, απαιτείται Γ1/C1 στη γλώσσα της χώρας υποδοχής. Επιβεβαίωσε την απαίτηση για τη συγκεκριμένη θέση.");
      }
    } else if (bilingualPosition === "yes") {
      if (tableType === "alternative" && !hostBilingualLevel) {
        unanswered.push("επίπεδο γλώσσας χώρας για δίγλωσση διδασκαλία");
      } else if (!bilingualLevelSufficient) {
        issues.push("Για περίπτωση διδασκαλίας σε δύο γλώσσες απαιτείται τουλάχιστον Γ1/C1 στη γλώσσα της χώρας υποδοχής.");
      }
    }

    if (!blockingIssue) {
      unanswered.push("κωλύματα απόσπασης");
    } else if (blockingIssue === "yes") {
      issues.push("Δηλώθηκε πιθανό κώλυμα απόσπασης. Απαιτείται έλεγχος των όρων της τρέχουσας πρόσκλησης.");
    }

    if (secondLanguageLevel !== "none") {
      if (!secondLanguageDistinct) {
        warnings.push("Για να μοριοδοτηθεί η δεύτερη ξένη γλώσσα, επιβεβαίωσε ότι είναι διαφορετική από τη γλώσσα που χρησιμοποιείται για τον αξιολογικό πίνακα.");
      } else if (secondLanguageDistinct === "no") {
        warnings.push("Η ίδια γλώσσα δεν μπορεί να μοριοδοτηθεί ξανά ως δεύτερη ξένη γλώσσα.");
      }
    }

    const eligible = unanswered.length === 0 && issues.length === 0;

    const total = academic + tableLanguage + second;
    const theoreticalMax = tableType === "main"
      ? 185
      : (tableType === "alternative" ? 165 : 0);

    return {
      tableType,
      academic,
      tableLanguagePoints: tableLanguage,
      secondLanguagePoints: second,
      total,
      theoreticalMax,
      educationYears,
      teachingYears,
      eligible,
      bilingualPending,
      unanswered,
      issues,
      warnings
    };
  }

  // Πρόσκληση 11771/Η2/30-01-2026, Παράρτημα II: ακριβώς οι προβλεπόμενες
  // βασικές γλώσσες (όχι γενικεύσεις βάσει των επίσημων γλωσσών κάθε κράτους).
  const HOST_LANGUAGES = Object.freeze({
    az:['az'], am:['hy','ru'], ge:['ka','ru'], kz:['kk','ru'], uae:['ar'],
    jo:['ar'], il:['he','ar'], qa:['ar'], uz:['uz','ru'], tr:['tr'],
    eg:['ar'], et:['et','en'], zm:['en'], zw:['en'], cd:['fr'], mg:['fr','mg'],
    za:['en','af'], tn:['fr','ar'], au:['en'], nz:['en'],
    al:['sq'], at:['de'], be:['fr','nl','de'], bg:['bg'], fr:['fr'],
    de_du:['de'], de_mu:['de'], dk:['da'], ch:['fr','de','it'], ie:['en'],
    es:['es'], it:['it'], hr:['hr'], lt:['lt'], lu:['fr','de'], mt:['mt','en'],
    me:['sr'], md:['ro'], nl:['nl'], hu:['hu'], pl:['pl'], pt:['pt'],
    ro:['ro'], rs:['sr'], sk:['sk'], si:['sl'], se:['sv'], no:['no'],
    ar:['es'], ve:['es'], br:['pt'], us:['en'], ca:['en','fr'], mx:['es'],
    uy:['es'], pa:['es'], pe:['es'], cl:['es']
  });
  const LANGUAGE_NAMES = Object.freeze({
    en:'Αγγλικά', az:'Αζερικά', et:'Αιθιοπικά (όπως στο Παράρτημα ΙΙ)',
    sq:'Αλβανικά', ar:'Αραβικά', hy:'Αρμενικά', af:'Αφρικάανς', bg:'Βουλγαρικά',
    fr:'Γαλλικά', de:'Γερμανικά', ka:'Γεωργιανά', da:'Δανέζικα', he:'Εβραϊκά',
    es:'Ισπανικά', it:'Ιταλικά', kk:'Καζακικά', hr:'Κροατικά', lt:'Λιθουανικά',
    mg:'Μαλαγασικά', mt:'Μαλτέζικα', no:'Νορβηγικά',
    nl:'Ολλανδικά', hu:'Ουγγρικά', uz:'Ουζμπεκικά', pl:'Πολωνικά',
    pt:'Πορτογαλικά', ro:'Ρουμανικά / Μολδαβικά', ru:'Ρωσικά', sr:'Σερβικά', sk:'Σλοβακικά',
    sl:'Σλοβενικά', sv:'Σουηδικά', tr:'Τουρκικά', other:'Άλλη ξένη γλώσσα'
  });
  const CERT_RANK = Object.freeze({a2:1,b1:2,b2:3,c1:4,c2:5});
  const ALT_LANGUAGES = ['en','fr','de'];

  function normalizeCertificates(rows) {
    const known = new Map();
    (rows || []).forEach(row => {
      if (!row || !Object.prototype.hasOwnProperty.call(LANGUAGE_NAMES,row.language) || !CERT_RANK[row.level]) return;
      const previous = known.get(row.language);
      if (!previous || CERT_RANK[row.level] > CERT_RANK[previous.level]) known.set(row.language,{language:row.language,level:row.level});
    });
    return Array.from(known.values()).sort((a,b) => CERT_RANK[b.level]-CERT_RANK[a.level] || a.language.localeCompare(b.language));
  }

  function calculateForDestination(options = {}) {
    const host = HOST_LANGUAGES[options.destinationId] || [];
    const certs = normalizeCertificates(options.certificates);
    const qualified = certs.filter(c => CERT_RANK[c.level] >= CERT_RANK.b2);
    const main = qualified.find(c => host.includes(c.language));
    const alt = qualified.find(c => ALT_LANGUAGES.includes(c.language) && !host.includes(c.language));
    // Προτεραιότητα στον βασικό πίνακα, ακόμη και αν η εναλλακτική
    // γλώσσα έχει υψηλότερο επίπεδο (άρθρα 5 και 6).
    const primary = main || alt;
    const tableType = main ? 'main' : alt ? 'alternative' : '';
    const second = primary && qualified.find(c => c.language !== primary.language);
    const relevantHost = certs.filter(c => host.includes(c.language));
    const hostBest = relevantHost[0];
    const r = calculate(Object.assign({}, options, {
      tableType, countryLanguageLevel: main ? main.level : '',
      alternativeLanguage: alt ? alt.language : '',
      alternativeLanguageLevel: alt ? alt.level : '',
      alternativeDifferentFromCountry: alt ? 'yes' : '',
      hostBilingualLevel: hostBest ? hostBest.level : 'below_b2',
      secondLanguageLevel: second ? second.level : 'none',
      secondLanguageDistinct: second ? 'yes' : '',
      bilingualPosition: primary ? (options.bilingualPosition || 'unknown') : 'no'
    }));
    r.primary = primary || null;
    r.second = second || null;
    r.hostLanguages = host;
    r.destinationId = options.destinationId;
    r.localPending = false;
    r.unanswered = r.unanswered.filter(x => x !== 'τύπος αξιολογικού πίνακα');
    if (!host.length) {
      r.unanswered.push('χώρα / περιοχή με τεκμηριωμένες βασικές γλώσσες');
    } else if (!primary) {
      if (options.certificatesAnswered) r.issues.push('Δεν δηλώθηκε Β2 ή ανώτερο σε αποδεκτή βασική ή εναλλακτική γλώσσα για τη χώρα.');
      else r.unanswered.push('πιστοποιημένη γλωσσομάθεια');
    }
    if (options.incompleteCertificates) r.unanswered.push('ολοκλήρωση των δηλωμένων γλωσσών και επιπέδων');
    const bilingual = options.bilingualPosition || 'unknown';
    // Σε πολυγλωσσική χώρα, Γ1 σε μία βασική γλώσσα δεν εγγυάται
    // κάλυψη της πραγματικής γλώσσας διδασκαλίας.
    if (primary && bilingual !== 'no' && host.length > 1 && hostBest &&
        CERT_RANK[hostBest.level] >= CERT_RANK.c1 &&
        !host.every(l => relevantHost.some(c => c.language === l && CERT_RANK[c.level] >= CERT_RANK.c1))) {
      r.bilingualPending = true;
      r.warnings = r.warnings.filter(w => !w.includes('καλύπτει και την απαίτηση'));
      r.warnings.push('Πολυγλωσσική χώρα: επιβεβαίωσε ότι το Γ1/C1 αφορά την πραγματική γλώσσα δίγλωσσης διδασκαλίας της θέσης.');
    }
    if (options.destinationId === 'ch' && options.certificatesAnswered) {
      if (!hostBest || CERT_RANK[hostBest.level] < CERT_RANK.b1) {
        r.issues.push('Ελβετία: απαιτείται τουλάχιστον Β1 στην ομιλούμενη γλώσσα του τόπου εργασίας.');
      } else {
        r.localPending = true;
        r.warnings.push('Ελβετία: επιβεβαίωσε το Β1 στον προφορικό και γραπτό λόγο της συγκεκριμένης περιοχής και τις λοιπές τοπικές προϋποθέσεις.');
      }
    }
    if (options.destinationId === 'de_mu' && primary) {
      r.localPending = true;
      r.warnings.push('Σ.Γ.Ε. Μονάχου: για τα επιχορηγούμενα σχολεία της Βαυαρίας απαιτείται έλεγχος άδειας διδασκαλίας και των ειδικών γλωσσικών προϋποθέσεων ανά θέση.');
    }
    r.eligible = !!primary && r.unanswered.length === 0 && r.issues.length === 0;
    return r;
  }

  global.AbroadSecondment = Object.freeze({
    HOST_LANGUAGES, LANGUAGE_NAMES, normalizeCertificates, calculateForDestination,
    MAIN_LANGUAGE_POINTS,
    ALTERNATIVE_LANGUAGE_POINTS,
    SECOND_LANGUAGE_POINTS,
    academicPoints,
    tableLanguagePoints,
    secondLanguagePoints,
    calculate
  });
})(window);
