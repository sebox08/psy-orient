import { describe, expect, it } from "vitest";
import {
  buildOrientationResult,
  evaluateOrientationRules,
  selectStructuresForRule,
} from "@/lib/orientation-engine";
import type { OrientationRule, QuestionnaireAnswers, Structure } from "@/types/database";

function makeRule(overrides: Partial<OrientationRule> = {}): OrientationRule {
  return {
    id: "rule-1",
    name: "Règle de test",
    priority: 0,
    age_min: null,
    age_max: null,
    need_slugs: null,
    is_urgent: null,
    preference: null,
    recommended_structure_types: ["CMP"],
    recommended_category_slugs: [],
    message: "Message de test",
    is_emergency_result: false,
    is_active: true,
    ...overrides,
  };
}

function makeAnswers(overrides: Partial<QuestionnaireAnswers> = {}): QuestionnaireAnswers {
  return {
    ageRange: "18-65",
    needSlug: "anxiete",
    isUrgent: false,
    preference: "peu_importe",
    location: null,
    ...overrides,
  };
}

function makeStructure(overrides: Partial<Structure> = {}): Structure {
  return {
    id: "s-1",
    name: "Structure Test",
    type: "CMP",
    territory_id: null,
    address: "1 rue Test",
    postal_code: "08000",
    city: "Charleville-Mézières",
    latitude: 49.77,
    longitude: 4.72,
    phone: null,
    emergency_phone: null,
    email: null,
    website: null,
    age_min: 0,
    age_max: 120,
    public_description: null,
    description: null,
    short_description: null,
    photo_url: null,
    logo_url: null,
    pmr_accessible: false,
    parking: false,
    public_transport: null,
    appointment_url: null,
    appointment_required: true,
    is_emergency_structure: false,
    is_published: true,
    is_professional_only_info: null,
    created_at: "",
    updated_at: "",
    ...overrides,
  };
}

describe("evaluateOrientationRules", () => {
  it("retourne la règle d'urgence en priorité, indépendamment de l'âge ou du besoin", () => {
    const urgence = makeRule({ id: "urgence", priority: 1000, is_urgent: true, is_emergency_result: true });
    const generique = makeRule({ id: "generique", priority: 10 });
    const result = evaluateOrientationRules([generique, urgence], makeAnswers({ isUrgent: true }));
    expect(result?.id).toBe("urgence");
  });

  it("ne retourne pas la règle d'urgence si l'utilisateur n'est pas en urgence", () => {
    const urgence = makeRule({ id: "urgence", priority: 1000, is_urgent: true, is_emergency_result: true });
    const generique = makeRule({ id: "generique", priority: 10, is_urgent: false });
    const result = evaluateOrientationRules([generique, urgence], makeAnswers({ isUrgent: false }));
    expect(result?.id).toBe("generique");
  });

  it("filtre correctement par tranche d'âge", () => {
    const ado = makeRule({ id: "ado", age_min: 12, age_max: 17 });
    const result = evaluateOrientationRules([ado], makeAnswers({ ageRange: "18-65" }));
    expect(result).toBeNull();
  });

  it("filtre correctement par besoin", () => {
    const addiction = makeRule({ id: "addiction", need_slugs: ["addiction"] });
    const result = evaluateOrientationRules([addiction], makeAnswers({ needSlug: "anxiete" }));
    expect(result).toBeNull();
  });

  it("respecte l'ordre de priorité décroissante entre plusieurs règles valides", () => {
    const basse = makeRule({ id: "basse", priority: 10 });
    const haute = makeRule({ id: "haute", priority: 500 });
    const result = evaluateOrientationRules([basse, haute], makeAnswers());
    expect(result?.id).toBe("haute");
  });

  it("ignore les règles inactives", () => {
    const inactive = makeRule({ id: "inactive", priority: 999, is_active: false });
    const active = makeRule({ id: "active", priority: 1 });
    const result = evaluateOrientationRules([inactive, active], makeAnswers());
    expect(result?.id).toBe("active");
  });
});

describe("selectStructuresForRule", () => {
  it("trie par proximité quand la préférence est 'proximite'", () => {
    const rule = makeRule({ recommended_structure_types: ["CMP"] });
    const loin = makeStructure({ id: "loin", distance_km: 20 });
    const proche = makeStructure({ id: "proche", distance_km: 2 });
    const result = selectStructuresForRule([loin, proche], rule, makeAnswers({ preference: "proximite" }));
    expect(result[0]?.id).toBe("proche");
  });

  it("filtre uniquement les types de structures recommandés", () => {
    const rule = makeRule({ recommended_structure_types: ["Centre_addictologie"] });
    const cmp = makeStructure({ id: "cmp", type: "CMP" });
    const addicto = makeStructure({ id: "addicto", type: "Centre_addictologie" });
    const result = selectStructuresForRule([cmp, addicto], rule, makeAnswers());
    expect(result.map((s) => s.id)).toEqual(["addicto"]);
  });
});

describe("buildOrientationResult", () => {
  it("retourne un résultat vide explicite si aucune règle ne correspond", () => {
    const result = buildOrientationResult([], [], makeAnswers());
    expect(result.matchedRule).toBeNull();
    expect(result.structures).toHaveLength(0);
    expect(result.message).toContain("Nous n'avons pas");
  });

  it("marque le résultat comme urgence quand la règle matchée l'exige", () => {
    const urgence = makeRule({ is_urgent: true, is_emergency_result: true, recommended_structure_types: ["Urgences_psychiatriques"] });
    const structure = makeStructure({ type: "Urgences_psychiatriques", is_emergency_structure: true });
    const result = buildOrientationResult([urgence], [structure], makeAnswers({ isUrgent: true }));
    expect(result.isEmergency).toBe(true);
    expect(result.structures).toHaveLength(1);
  });
});
