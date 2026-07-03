-- ============================================================================
-- PSY ORIENT — Données de référence (catégories, services, territoires)
-- ============================================================================

insert into territories (name, code, region) values
  ('Ardennes', '08', 'Grand Est'),
  ('Marne', '51', 'Grand Est'),
  ('Aube', '10', 'Grand Est'),
  ('Haute-Marne', '52', 'Grand Est');

insert into categories (name, slug, icon, color, sort_order) values
  ('Consultation', 'consultation', 'Stethoscope', '#1E88E5', 1),
  ('Suivi psychiatrique', 'suivi-psychiatrique', 'ClipboardList', '#1E88E5', 2),
  ('Psychologie', 'psychologie', 'Brain', '#43A047', 3),
  ('Troubles de l''humeur', 'troubles-humeur', 'CloudRain', '#43A047', 4),
  ('Addictologie', 'addictologie', 'Wine', '#43A047', 5),
  ('Neurodéveloppement', 'neurodeveloppement', 'Puzzle', '#43A047', 6),
  ('Troubles alimentaires', 'troubles-alimentaires', 'Utensils', '#43A047', 7),
  ('Urgence', 'urgence', 'AlertTriangle', '#E53935', 8),
  ('Violences', 'violences', 'ShieldAlert', '#E53935', 9),
  ('Groupes & réhabilitation', 'groupes-rehabilitation', 'Users', '#1E88E5', 10),
  ('Hospitalisation', 'hospitalisation', 'BedDouble', '#1E88E5', 11);

insert into services (category_id, name, slug, description) values
  ((select id from categories where slug = 'consultation'), 'Première consultation', 'premiere-consultation', 'Premier rendez-vous d''évaluation'),
  ((select id from categories where slug = 'suivi-psychiatrique'), 'Suivi psychiatrique', 'suivi-psychiatrique', 'Suivi médical régulier par un psychiatre'),
  ((select id from categories where slug = 'psychologie'), 'Consultation psychologue', 'consultation-psychologue', 'Accompagnement psychologique'),
  ((select id from categories where slug = 'troubles-humeur'), 'Dépression', 'depression', 'Prise en charge des troubles dépressifs'),
  ((select id from categories where slug = 'troubles-humeur'), 'Anxiété', 'anxiete', 'Prise en charge des troubles anxieux'),
  ((select id from categories where slug = 'troubles-humeur'), 'Trouble bipolaire', 'trouble-bipolaire', 'Suivi des troubles bipolaires'),
  ((select id from categories where slug = 'suivi-psychiatrique'), 'Schizophrénie', 'schizophrenie', 'Prise en charge des troubles schizophréniques'),
  ((select id from categories where slug = 'addictologie'), 'Addiction', 'addiction', 'Accompagnement des conduites addictives'),
  ((select id from categories where slug = 'neurodeveloppement'), 'TSA', 'tsa', 'Trouble du spectre de l''autisme'),
  ((select id from categories where slug = 'neurodeveloppement'), 'TDAH', 'tdah', 'Trouble du déficit de l''attention avec/sans hyperactivité'),
  ((select id from categories where slug = 'troubles-alimentaires'), 'Trouble alimentaire', 'trouble-alimentaire', 'Anorexie, boulimie, hyperphagie'),
  ((select id from categories where slug = 'urgence'), 'Crise suicidaire', 'crise-suicidaire', 'Prise en charge en urgence'),
  ((select id from categories where slug = 'violences'), 'Violences', 'violences', 'Accompagnement des victimes de violences'),
  ((select id from categories where slug = 'groupes-rehabilitation'), 'Groupe thérapeutique', 'groupe-therapeutique', 'Thérapies de groupe'),
  ((select id from categories where slug = 'hospitalisation'), 'Hospitalisation complète', 'hospitalisation', 'Hospitalisation temps plein'),
  ((select id from categories where slug = 'hospitalisation'), 'Hospitalisation de jour', 'hospitalisation-jour', 'Prise en charge en journée'),
  ((select id from categories where slug = 'hospitalisation'), 'CATTP', 'cattp', 'Centre d''accueil thérapeutique à temps partiel'),
  ((select id from categories where slug = 'consultation'), 'CMP', 'cmp', 'Centre médico-psychologique'),
  ((select id from categories where slug = 'groupes-rehabilitation'), 'Réhabilitation psychosociale', 'rehabilitation-psychosociale', 'Programmes de réhabilitation');
