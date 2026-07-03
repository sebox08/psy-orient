-- ============================================================================
-- PSY ORIENT — Structures d'exemple (bassin Ardennes/Marne, données fictives)
-- ============================================================================

insert into structures (
  name, type, territory_id, address, postal_code, city, latitude, longitude,
  phone, emergency_phone, email, website, age_min, age_max, public_description,
  description, short_description, pmr_accessible, parking, public_transport,
  appointment_required, is_emergency_structure
) values
(
  'CMP Adultes Charleville-Mézières', 'CMP',
  (select id from territories where code = '08'),
  '12 Avenue Jean Jaurès', '08000', 'Charleville-Mézières', 49.7728, 4.7200,
  '03 24 00 00 01', null, 'cmp.adultes@ch-cm.fr', 'https://ch-charleville-mezieres.fr',
  18, 120, 'Adultes de plus de 18 ans',
  'Le CMP Adultes assure des consultations psychiatriques et psychologiques, des entretiens infirmiers et une coordination avec les autres structures du secteur.',
  'Consultations psychiatriques et psychologiques pour adultes',
  true, true, 'Bus ligne 2, arrêt Jean Jaurès',
  true, false
),
(
  'Maison des Adolescents des Ardennes', 'Maison_des_adolescents',
  (select id from territories where code = '08'),
  '5 Rue de la Paix', '08000', 'Charleville-Mézières', 49.7700, 4.7180,
  '03 24 00 00 02', null, 'contact@mda08.fr', 'https://mda08.fr',
  11, 21, 'Adolescents et jeunes adultes de 11 à 21 ans',
  'Accueil gratuit, anonyme et sans rendez-vous pour les adolescents et leurs familles. Écoute, information et orientation par une équipe pluridisciplinaire.',
  'Accueil libre pour les 11-21 ans, sans rendez-vous',
  true, false, 'Proche gare SNCF',
  false, false
),
(
  'CMPP Charleville-Mézières', 'CMPP',
  (select id from territories where code = '08'),
  '8 Rue des Écoles', '08000', 'Charleville-Mézières', 49.7745, 4.7215,
  '03 24 00 00 03', null, 'accueil@cmpp08.fr', null,
  0, 17, 'Enfants et adolescents jusqu''à 17 ans',
  'Centre médico-psycho-pédagogique proposant bilans, rééducations et suivis thérapeutiques pour les enfants et adolescents.',
  'Bilans et suivis pour enfants et adolescents',
  false, true, null,
  true, false
),
(
  'Urgences Psychiatriques — CHU Reims', 'Urgences_psychiatriques',
  (select id from territories where code = '51'),
  'Rue du Général Koenig', '51100', 'Reims', 49.2583, 4.0317,
  '03 26 00 00 04', '15', 'urgences.psy@chu-reims.fr', 'https://chu-reims.fr',
  0, 120, 'Tout public',
  'Accueil et prise en charge des urgences psychiatriques 24h/24, 7j/7. En cas de danger immédiat, appelez le 15.',
  'Accueil des urgences psychiatriques 24h/24',
  true, true, 'Tram A, arrêt Hôpital',
  false, true
),
(
  'Centre de Soins en Addictologie de Reims', 'Centre_addictologie',
  (select id from territories where code = '51'),
  '20 Rue de Talleyrand', '51100', 'Reims', 49.2600, 4.0350,
  '03 26 00 00 05', null, 'csapa.reims@addicto51.fr', 'https://addicto51.fr',
  16, 120, 'Adolescents à partir de 16 ans et adultes',
  'CSAPA proposant un accompagnement médical, psychologique et social pour les personnes en difficulté avec une substance ou un comportement addictif.',
  'Accompagnement des conduites addictives',
  true, false, 'Bus ligne 5',
  false, false
),
(
  'Hôpital de Jour Adultes Sedan', 'Hopital_jour',
  (select id from territories where code = '08'),
  '3 Rue Gambetta', '08200', 'Sedan', 49.7010, 4.9430,
  '03 24 00 00 06', null, 'hdj.sedan@ch-sedan.fr', null,
  18, 65, 'Adultes de 18 à 65 ans',
  'Prise en charge en hospitalisation de jour incluant ateliers thérapeutiques, suivi médical et accompagnement social.',
  'Hospitalisation de jour avec ateliers thérapeutiques',
  true, true, null,
  true, false
);

-- Rattachement structure <-> services
insert into structure_services (structure_id, service_id)
select s.id, sv.id from structures s, services sv
where s.name = 'CMP Adultes Charleville-Mézières' and sv.slug in ('premiere-consultation','suivi-psychiatrique','depression','anxiete');

insert into structure_services (structure_id, service_id)
select s.id, sv.id from structures s, services sv
where s.name = 'Maison des Adolescents des Ardennes' and sv.slug in ('premiere-consultation','anxiete','depression');

insert into structure_services (structure_id, service_id)
select s.id, sv.id from structures s, services sv
where s.name = 'CMPP Charleville-Mézières' and sv.slug in ('premiere-consultation','tsa','tdah');

insert into structure_services (structure_id, service_id)
select s.id, sv.id from structures s, services sv
where s.name = 'Urgences Psychiatriques — CHU Reims' and sv.slug in ('crise-suicidaire');

insert into structure_services (structure_id, service_id)
select s.id, sv.id from structures s, services sv
where s.name = 'Centre de Soins en Addictologie de Reims' and sv.slug in ('addiction');

insert into structure_services (structure_id, service_id)
select s.id, sv.id from structures s, services sv
where s.name = 'Hôpital de Jour Adultes Sedan' and sv.slug in ('hospitalisation-jour','depression','trouble-bipolaire');

-- Horaires d'exemple pour le CMP Adultes (lundi-vendredi 9h-17h)
insert into opening_hours (structure_id, day_of_week, opens_at, closes_at, is_closed)
select s.id, d, '09:00', '17:00', false
from structures s, generate_series(1,5) d
where s.name = 'CMP Adultes Charleville-Mézières';

insert into opening_hours (structure_id, day_of_week, opens_at, closes_at, is_closed)
select s.id, d, null, null, true
from structures s, (select unnest(array[0,6]) as d) w
where s.name = 'CMP Adultes Charleville-Mézières';
