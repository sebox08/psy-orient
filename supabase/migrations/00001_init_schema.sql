-- ============================================================================
-- PSY ORIENT — Schéma initial
-- ============================================================================
-- Convention : toutes les tables en anglais/snake_case, commentées en français.
-- Les règles d'orientation sont stockées en base (orientation_rules), jamais
-- codées en dur côté application, afin d'être modifiables par un admin.
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists postgis; -- pour les calculs de distance géographique

-- ----------------------------------------------------------------------------
-- ROLES & USERS
-- ----------------------------------------------------------------------------

create table roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,           -- 'public', 'professionnel', 'admin'
  label text not null,
  created_at timestamptz not null default now()
);

insert into roles (name, label) values
  ('public', 'Grand public'),
  ('professionnel', 'Professionnel de santé'),
  ('admin', 'Administrateur');

-- Table de profils liée à auth.users (Supabase Auth gère l'authentification)
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  role_id uuid not null references roles(id) default (select id from roles where name = 'public'),
  full_name text,
  organization text,               -- établissement de rattachement (mode pro)
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- TERRITORIES (départements / bassins de santé)
-- ----------------------------------------------------------------------------

create table territories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique not null,        -- ex: '08' pour les Ardennes
  region text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- CATEGORIES & SERVICES
-- ----------------------------------------------------------------------------

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  icon text,                        -- nom d'icône lucide-react
  color text default '#1E88E5',
  sort_order int not null default 0
);

create table services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,                -- ex: 'Consultation psychiatrique'
  slug text unique not null,
  description text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- STRUCTURES
-- ----------------------------------------------------------------------------

create type structure_type as enum (
  'CMP', 'CATTP', 'CMPP', 'Hopital', 'Hopital_jour', 'Clinique',
  'Maison_des_adolescents', 'Urgences_psychiatriques', 'Centre_addictologie',
  'CAMSP', 'ESAT', 'SAVS', 'Reseau_ville', 'Autre'
);

create table structures (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type structure_type not null default 'Autre',
  territory_id uuid references territories(id) on delete set null,

  -- Localisation
  address text not null,
  postal_code text not null,
  city text not null,
  latitude double precision not null,
  longitude double precision not null,
  geom geography(Point, 4326) generated always as (
    st_setsrid(st_makepoint(longitude, latitude), 4326)::geography
  ) stored,

  -- Contact
  phone text,
  emergency_phone text,
  email text,
  website text,

  -- Public concerné
  age_min int not null default 0,
  age_max int not null default 120,
  public_description text,           -- ex: "Adolescents et jeunes adultes"

  -- Contenu
  description text,
  short_description text,
  photo_url text,
  logo_url text,

  -- Accessibilité & pratique
  pmr_accessible boolean not null default false,
  parking boolean not null default false,
  public_transport text,             -- description des accès transport
  appointment_url text,              -- lien de prise de rendez-vous en ligne
  appointment_required boolean not null default true,

  -- Visibilité
  is_emergency_structure boolean not null default false,
  is_published boolean not null default true,
  is_professional_only_info text,    -- infos visibles uniquement en mode pro

  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_structures_geom on structures using gist (geom);
create index idx_structures_territory on structures(territory_id);
create index idx_structures_type on structures(type);
create index idx_structures_published on structures(is_published) where is_published = true;

create table structure_services (
  structure_id uuid not null references structures(id) on delete cascade,
  service_id uuid not null references services(id) on delete cascade,
  primary key (structure_id, service_id)
);

create table opening_hours (
  id uuid primary key default gen_random_uuid(),
  structure_id uuid not null references structures(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6), -- 0 = dimanche
  opens_at time,
  closes_at time,
  is_closed boolean not null default false
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  structure_id uuid not null references structures(id) on delete cascade,
  title text not null,
  file_url text not null,             -- chemin dans Supabase Storage
  file_type text default 'pdf',
  uploaded_by uuid references users(id),
  created_at timestamptz not null default now()
);

create table photos (
  id uuid primary key default gen_random_uuid(),
  structure_id uuid not null references structures(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- ORIENTATION RULES — moteur de règles piloté par la donnée
-- ----------------------------------------------------------------------------
-- Chaque règle définit des conditions (âge, besoin, urgence, préférence) et
-- pointe vers une ou plusieurs catégories/types de structures à recommander.
-- L'application lit ces règles et les évalue dynamiquement : aucune règle
-- métier n'est codée en dur dans le frontend ou le backend applicatif.

create table orientation_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,                 -- nom lisible pour l'admin
  priority int not null default 0,    -- règles évaluées par priorité décroissante

  -- Conditions (toutes optionnelles = "peu importe" si null)
  age_min int,
  age_max int,
  need_slugs text[],                  -- ex: ARRAY['anxiete', 'depression']
  is_urgent boolean,                  -- null = indifférent, true/false = condition stricte
  preference text check (preference in ('proximite', 'specialisation', 'peu_importe')),

  -- Résultat
  recommended_structure_types structure_type[] not null default '{}',
  recommended_category_slugs text[] not null default '{}',
  message text,                       -- message contextuel affiché à l'utilisateur
  is_emergency_result boolean not null default false, -- force affichage SAMU/urgences

  is_active boolean not null default true,
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_orientation_rules_active on orientation_rules(is_active, priority desc);

-- ----------------------------------------------------------------------------
-- LOGS & STATISTIQUES
-- ----------------------------------------------------------------------------

create table logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,           -- 'search', 'structure_view', 'orientation_completed'
  user_id uuid references users(id),
  session_id text,                    -- id anonyme côté client si non authentifié
  city text,
  postal_code text,
  age_range text,
  need_slug text,
  is_urgent boolean,
  structure_id uuid references structures(id) on delete set null,
  metadata jsonb default '{}',
  created_at timestamptz not null default now()
);

create index idx_logs_event_type on logs(event_type, created_at desc);
create index idx_logs_structure on logs(structure_id);

-- ----------------------------------------------------------------------------
-- TRIGGERS updated_at
-- ----------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_users_updated_at before update on users
  for each row execute function set_updated_at();
create trigger trg_structures_updated_at before update on structures
  for each row execute function set_updated_at();
create trigger trg_orientation_rules_updated_at before update on orientation_rules
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- FONCTION : structures à proximité (utilisée par l'API de recherche)
-- ----------------------------------------------------------------------------

create or replace function structures_nearby(
  lat double precision,
  lng double precision,
  max_distance_km double precision default 50,
  result_limit int default 50
)
returns table (
  id uuid,
  name text,
  type structure_type,
  city text,
  distance_km double precision
) as $$
  select
    s.id,
    s.name,
    s.type,
    s.city,
    st_distance(s.geom, st_setsrid(st_makepoint(lng, lat), 4326)::geography) / 1000 as distance_km
  from structures s
  where s.is_published = true
  order by s.geom <-> st_setsrid(st_makepoint(lng, lat), 4326)::geography
  limit result_limit;
$$ language sql stable;
