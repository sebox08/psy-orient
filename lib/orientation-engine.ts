import type {
  AgeRange,
  OrientationResult,
  OrientationRule,
  QuestionnaireAnswers,
  Structure,
} from "@/types/database";

// ----------------------------------------------------------------------------
// Moteur d'orientation
// ----------------------------------------------------------------------------
// Les règles proviennent TOUJOURS de la base de données (table orientation_rules),
// jamais codées en dur ici. Cette fonction se contente d'évaluer, dans l'ordre
// de priorité décroissante, quelle est la première règle dont les conditions
// correspondent aux réponses de l'utilisateur.
//
// Une règle "matche" si, pour chacune de ses conditions non nulles, la réponse
// utilisateur est compatible. Une condition à null signifie "peu importe".

function ageRangeToBounds(ageRange: AgeRange): { min: number; max: number } {
  switch (ageRange) {
    case "0-11":
      return { min: 0, max: 11 };
    case "12-17":
      return { min: 12, max: 17 };
    case "18-65":
      return { min: 18, max: 65 };
    case "65+":
      return { min: 66, max: 120 };
  }
}

function ruleMatches(rule: OrientationRule, answers: QuestionnaireAnswers): boolean {
  const { min: userMin, max: userMax } = ageRangeToBounds(answers.ageRange);

  // Condition d'âge : la tranche utilisateur doit chevaucher la plage de la règle
  if (rule.age_min !== null && userMax < rule.age_min) return false;
  if (rule.age_max !== null && userMin > rule.age_max) return false;

  // Condition d'urgence : si la règle exige une valeur précise, elle doit correspondre
  if (rule.is_urgent !== null && rule.is_urgent !== answers.isUrgent) return false;

  // Condition de besoin : si la règle liste des besoins, le besoin utilisateur doit y figurer
  if (rule.need_slugs && rule.need_slugs.length > 0) {
    if (!rule.need_slugs.includes(answers.needSlug)) return false;
  }

  // Condition de préférence : si précisée, doit correspondre (sauf "peu_importe" côté utilisateur)
  if (rule.preference && rule.preference !== "peu_importe" && answers.preference !== "peu_importe") {
    if (rule.preference !== answers.preference) return false;
  }

  return true;
}

/**
 * Évalue les règles d'orientation actives et retourne la première correspondance,
 * triée par priorité décroissante. Les règles doivent être pré-triées ou seront
 * triées ici par sécurité.
 */
export function evaluateOrientationRules(
  rules: OrientationRule[],
  answers: QuestionnaireAnswers
): OrientationRule | null {
  const activeSorted = [...rules]
    .filter((r) => r.is_active)
    .sort((a, b) => b.priority - a.priority);

  for (const rule of activeSorted) {
    if (ruleMatches(rule, answers)) {
      return rule;
    }
  }

  return null;
}

/**
 * Filtre et trie une liste de structures candidates en fonction de la règle
 * retenue et de la préférence utilisateur (proximité vs spécialisation).
 */
export function selectStructuresForRule(
  structures: Structure[],
  rule: OrientationRule,
  answers: QuestionnaireAnswers
): Structure[] {
  let candidates = structures.filter((s) => {
    const typeMatches =
      rule.recommended_structure_types.length === 0 ||
      rule.recommended_structure_types.includes(s.type);
    const ageMatches = answers ? true : true; // l'âge est déjà filtré côté requête SQL
    return typeMatches && ageMatches;
  });

  if (rule.is_emergency_result) {
    // Pour les urgences, priorité stricte à la structure la plus proche
    candidates = candidates.filter((s) => s.is_emergency_structure || rule.recommended_structure_types.includes(s.type));
  }

  if (answers.preference === "proximite" && candidates.some((c) => c.distance_km !== undefined)) {
    candidates = [...candidates].sort((a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity));
  } else if (answers.preference === "specialisation") {
    // La spécialisation favorise les structures dont le type est en tête de liste des types recommandés
    candidates = [...candidates].sort((a, b) => {
      const rankA = rule.recommended_structure_types.indexOf(a.type);
      const rankB = rule.recommended_structure_types.indexOf(b.type);
      return rankA - rankB;
    });
  } else if (candidates.some((c) => c.distance_km !== undefined)) {
    // "peu_importe" : on trie tout de même par proximité par défaut, plus utile pour l'utilisateur
    candidates = [...candidates].sort((a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity));
  }

  return candidates;
}

/**
 * Point d'entrée unique combinant évaluation des règles + sélection des structures.
 */
export function buildOrientationResult(
  rules: OrientationRule[],
  structures: Structure[],
  answers: QuestionnaireAnswers
): OrientationResult {
  const matchedRule = evaluateOrientationRules(rules, answers);

  if (!matchedRule) {
    return {
      matchedRule: null,
      isEmergency: false,
      message:
        "Nous n'avons pas de recommandation précise pour ce profil. Contactez votre médecin traitant ou le CMP de votre secteur.",
      structures: [],
    };
  }

  const selected = selectStructuresForRule(structures, matchedRule, answers);

  return {
    matchedRule,
    isEmergency: matchedRule.is_emergency_result,
    message: matchedRule.message ?? "",
    structures: selected,
  };
}
