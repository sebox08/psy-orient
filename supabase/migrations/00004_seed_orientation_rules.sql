-- ============================================================================
-- PSY ORIENT — Règles d'orientation d'exemple
-- ============================================================================
-- Ces règles illustrent le moteur : elles sont modifiables depuis /admin/regles
-- sans toucher au code. La priorité la plus haute est évaluée en premier ;
-- une règle "urgence" avec is_emergency_result = true court-circuite le reste.

-- Règle 1 : urgence absolue, quel que soit l'âge ou le besoin
insert into orientation_rules (
  name, priority, is_urgent, recommended_structure_types, message, is_emergency_result
) values (
  'Situation urgente — orientation immédiate',
  1000,
  true,
  ARRAY['Urgences_psychiatriques','Hopital']::structure_type[],
  'Votre situation nécessite une prise en charge immédiate. Contactez le SAMU (15) ou rendez-vous aux urgences psychiatriques les plus proches.',
  true
);

-- Règle 2 : adolescent + anxiété/dépression, non urgent
insert into orientation_rules (
  name, priority, age_min, age_max, need_slugs, is_urgent, preference,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Adolescent — troubles de l''humeur',
  100,
  12, 17,
  ARRAY['anxiete','depression'],
  false,
  'peu_importe',
  ARRAY['Maison_des_adolescents','CMP']::structure_type[],
  ARRAY['troubles-humeur','consultation'],
  'Pour les adolescents, la Maison des Adolescents et les CMP jeunes proposent un accueil adapté et sans jugement.'
);

-- Règle 3 : enfant (0-11) tout besoin, non urgent
insert into orientation_rules (
  name, priority, age_min, age_max, is_urgent,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Enfant — orientation générale',
  90,
  0, 11,
  false,
  ARRAY['CMPP','CAMSP','CMP']::structure_type[],
  ARRAY['consultation','neurodeveloppement'],
  'Pour les enfants, les CMPP et CAMSP proposent un accompagnement pluridisciplinaire adapté à leur âge.'
);

-- Règle 4 : addiction, adulte
insert into orientation_rules (
  name, priority, age_min, age_max, need_slugs, is_urgent,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Adulte — addictologie',
  80,
  18, 65,
  ARRAY['addiction'],
  false,
  ARRAY['Centre_addictologie']::structure_type[],
  ARRAY['addictologie'],
  'Les centres d''addictologie proposent un accompagnement médical et psychologique spécialisé.'
);

-- Règle 5 : violences, tout âge
insert into orientation_rules (
  name, priority, need_slugs, is_urgent,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Victime de violences',
  95,
  ARRAY['violences'],
  false,
  ARRAY['Reseau_ville','CMP']::structure_type[],
  ARRAY['violences'],
  'Des professionnels formés à l''accueil des victimes de violences peuvent vous accompagner en toute confidentialité.'
);

-- Règle 6 : hospitalisation demandée explicitement
insert into orientation_rules (
  name, priority, need_slugs, is_urgent,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Hospitalisation',
  85,
  ARRAY['hospitalisation'],
  false,
  ARRAY['Hopital','Hopital_jour']::structure_type[],
  ARRAY['hospitalisation'],
  'Les établissements hospitaliers ci-dessous proposent une prise en charge en hospitalisation complète ou de jour.'
);

-- Règle 7 : générique adulte, priorité basse (filet de sécurité)
insert into orientation_rules (
  name, priority, age_min, age_max, is_urgent,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Adulte — orientation générale',
  10,
  18, 65,
  false,
  ARRAY['CMP','Reseau_ville']::structure_type[],
  ARRAY['consultation','suivi-psychiatrique'],
  'Le CMP de votre secteur est un bon point d''entrée pour une première évaluation.'
);

-- Règle 8 : +65 ans, générique
insert into orientation_rules (
  name, priority, age_min, age_max, is_urgent,
  recommended_structure_types, recommended_category_slugs, message
) values (
  'Personne âgée — orientation générale',
  20,
  66, 120,
  false,
  ARRAY['CMP','Reseau_ville']::structure_type[],
  ARRAY['consultation'],
  'Le CMP de votre secteur, en lien avec votre médecin traitant, peut coordonner votre prise en charge.'
);
