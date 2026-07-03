-- ============================================================================
-- PSY ORIENT — Row Level Security
-- ============================================================================
-- Principe : lecture publique des données de structures/règles (nécessaire au
-- fonctionnement du moteur d'orientation côté client), écriture réservée aux
-- admins. Les logs sont insérables par tous (anonymes inclus) mais lisibles
-- uniquement par les admins.

alter table users enable row level security;
alter table territories enable row level security;
alter table categories enable row level security;
alter table services enable row level security;
alter table structures enable row level security;
alter table structure_services enable row level security;
alter table opening_hours enable row level security;
alter table documents enable row level security;
alter table photos enable row level security;
alter table orientation_rules enable row level security;
alter table logs enable row level security;

-- Fonction utilitaire : l'utilisateur courant est-il admin ?
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from users u
    join roles r on r.id = u.role_id
    where u.id = auth.uid() and r.name = 'admin'
  );
$$ language sql security definer stable;

create or replace function is_professional()
returns boolean as $$
  select exists (
    select 1 from users u
    join roles r on r.id = u.role_id
    where u.id = auth.uid() and r.name in ('professionnel', 'admin')
  );
$$ language sql security definer stable;

-- ----------------------------------------------------------------------------
-- USERS : chacun lit/modifie son propre profil, l'admin voit tout
-- ----------------------------------------------------------------------------
create policy "users_select_own" on users for select using (auth.uid() = id or is_admin());
create policy "users_update_own" on users for update using (auth.uid() = id or is_admin());
create policy "users_admin_insert" on users for insert with check (auth.uid() = id or is_admin());
create policy "users_admin_delete" on users for delete using (is_admin());

-- ----------------------------------------------------------------------------
-- Données publiques en lecture (territoires, catégories, services, structures)
-- ----------------------------------------------------------------------------
create policy "territories_public_read" on territories for select using (true);
create policy "territories_admin_write" on territories for insert with check (is_admin());
create policy "territories_admin_update" on territories for update using (is_admin());
create policy "territories_admin_delete" on territories for delete using (is_admin());

create policy "categories_public_read" on categories for select using (true);
create policy "categories_admin_write" on categories for insert with check (is_admin());
create policy "categories_admin_update" on categories for update using (is_admin());
create policy "categories_admin_delete" on categories for delete using (is_admin());

create policy "services_public_read" on services for select using (true);
create policy "services_admin_write" on services for insert with check (is_admin());
create policy "services_admin_update" on services for update using (is_admin());
create policy "services_admin_delete" on services for delete using (is_admin());

create policy "structures_public_read" on structures for select using (is_published = true or is_admin());
create policy "structures_admin_write" on structures for insert with check (is_admin());
create policy "structures_admin_update" on structures for update using (is_admin());
create policy "structures_admin_delete" on structures for delete using (is_admin());

create policy "structure_services_public_read" on structure_services for select using (true);
create policy "structure_services_admin_write" on structure_services for insert with check (is_admin());
create policy "structure_services_admin_delete" on structure_services for delete using (is_admin());

create policy "opening_hours_public_read" on opening_hours for select using (true);
create policy "opening_hours_admin_write" on opening_hours for insert with check (is_admin());
create policy "opening_hours_admin_update" on opening_hours for update using (is_admin());
create policy "opening_hours_admin_delete" on opening_hours for delete using (is_admin());

create policy "documents_public_read" on documents for select using (true);
create policy "documents_admin_write" on documents for insert with check (is_admin());
create policy "documents_admin_delete" on documents for delete using (is_admin());

create policy "photos_public_read" on photos for select using (true);
create policy "photos_admin_write" on photos for insert with check (is_admin());
create policy "photos_admin_delete" on photos for delete using (is_admin());

-- ----------------------------------------------------------------------------
-- Règles d'orientation : lecture publique (nécessaire au moteur), écriture admin
-- ----------------------------------------------------------------------------
create policy "orientation_rules_public_read" on orientation_rules for select using (is_active = true or is_admin());
create policy "orientation_rules_admin_write" on orientation_rules for insert with check (is_admin());
create policy "orientation_rules_admin_update" on orientation_rules for update using (is_admin());
create policy "orientation_rules_admin_delete" on orientation_rules for delete using (is_admin());

-- ----------------------------------------------------------------------------
-- Logs : insertion libre (y compris anonyme) pour les statistiques d'usage,
-- lecture réservée aux admins
-- ----------------------------------------------------------------------------
create policy "logs_insert_all" on logs for insert with check (true);
create policy "logs_admin_read" on logs for select using (is_admin());
