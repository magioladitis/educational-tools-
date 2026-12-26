/*
 * Κοινή μοριοδότηση κοινωνικών κριτηρίων για:
 * 1ΓΕ/2026, 2ΓΕ/2026, 1ΓΤ/2024, 3ΕΑ/2025, 4ΕΑ/2025.
 */
(function (global) {
  "use strict";

  const RULES = Object.freeze({
    childPoints: 3,
    minDisabilityPercent: 50,
    disabilityRate: 0.4,
    spouseMinMarriageYears: 4,
    auxiliaryChildDisabilityPercent: 67,
    maxChildren: 20
  });

  function number(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function clampPercent(value) {
    return Math.min(100, Math.max(0, number(value)));
  }

  function nonNegativeInteger(value) {
    return Math.max(0, Math.floor(number(value)));
  }

  function clampChildren(value) {
    return Math.min(RULES.maxChildren, nonNegativeInteger(value));
  }

  function calculate(options = {}) {
    const rawChildren = nonNegativeInteger(options.children);
    // Existing numeric inputs retain their technical cap; per-child guide has no statutory cap.
    const children = options.uncappedChildren === true ? rawChildren : clampChildren(rawChildren);
    const childrenPoints = children * RULES.childPoints;

    const candidatePercent = clampPercent(options.candidateDisability);
    const spousePercent = clampPercent(options.spouseDisability);
    const childPercent = clampPercent(options.childDisability);

    const candidateMentalCondition = Boolean(options.candidateMentalCondition);
    const marriageYears4Plus = Boolean(options.marriageYears4Plus);

    const warnings = [];
    if (options.uncappedChildren !== true && rawChildren > RULES.maxChildren) {
      warnings.push("Ο αριθμός τέκνων περιορίστηκε στο ανώτατο όριο των 20.");
    }
    const eligibleDisabilities = [];

    const candidateEligible =
      candidatePercent >= RULES.minDisabilityPercent &&
      !candidateMentalCondition;

    if (candidateEligible) {
      eligibleDisabilities.push({ person: "candidate", label: "Υποψήφιος/α", percent: candidatePercent });
    } else if (candidatePercent >= RULES.minDisabilityPercent && candidateMentalCondition) {
      warnings.push("Η αναπηρία του/της υποψηφίου δεν μοριοδοτείται όταν οφείλεται, έστω και κατά ποσοστό, σε ψυχική πάθηση.");
    } else if (candidatePercent > 0) {
      warnings.push("Η αναπηρία του/της υποψηφίου μοριοδοτείται από 50% και άνω.");
    }

    const spouseEligible =
      spousePercent >= RULES.minDisabilityPercent &&
      marriageYears4Plus;

    if (spouseEligible) {
      eligibleDisabilities.push({ person: "spouse", label: "Σύζυγος", percent: spousePercent });
    } else if (spousePercent >= RULES.minDisabilityPercent && !marriageYears4Plus) {
      warnings.push("Η αναπηρία συζύγου δεν μοριοδοτείται επειδή δεν δηλώθηκε έγγαμος βίος τουλάχιστον 4 ετών.");
    } else if (spousePercent > 0) {
      warnings.push("Η αναπηρία συζύγου μοριοδοτείται από 50% και άνω.");
    }

    const childEligible = childPercent >= RULES.minDisabilityPercent;
    if (childEligible) {
      eligibleDisabilities.push({ person: "child", label: "Τέκνο", percent: childPercent });
    } else if (childPercent > 0) {
      warnings.push("Η αναπηρία τέκνου μοριοδοτείται από 50% και άνω.");
    }

    let highest = null;
    for (const item of eligibleDisabilities) {
      if (!highest || item.percent > highest.percent) highest = item;
    }

    const highestDisabilityPercent = highest ? highest.percent : 0;
    const disabilityPoints = highestDisabilityPercent * RULES.disabilityRate;

    const totalPoints = childrenPoints + disabilityPoints;
    return global.EducationCore.createScoreResult(totalPoints, totalPoints, {
      children,
      childrenPoints,
      candidatePercent,
      spousePercent,
      childPercent,
      candidateEligible,
      spouseEligible,
      childEligible,
      highestPerson: highest ? highest.person : null,
      highestLabel: highest ? highest.label : "",
      highestDisabilityPercent,
      disabilityPoints,
      childDisability67: childPercent >= RULES.auxiliaryChildDisabilityPercent,
      warnings
    }, { total: true });
  }

  global.EducationSocial = Object.freeze({
    RULES,
    calculate,
    clampPercent,
    nonNegativeInteger,
    clampChildren
  });
})(window);
