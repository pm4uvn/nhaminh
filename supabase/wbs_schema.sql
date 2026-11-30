-- NHÀ MÌNH | WBS Construction Lifecycle Engine — P0 schema (additive only)
-- Paste vào Supabase SQL Editor sau khi đã chạy supabase/schema.sql.
-- Không sửa/drop bất kỳ bảng nào đang có. Chạy supabase/wbs_seed.sql sau file này.
BEGIN;

-- ============== MASTER (global reference data, immutable khi publish) ==============

CREATE TABLE IF NOT EXISTS public.wbs_template_versions (
  id text PRIMARY KEY,
  version text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  notes text,
  published_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.wbs_phases (
  id text PRIMARY KEY,
  template_version_id text NOT NULL REFERENCES public.wbs_template_versions(id) ON DELETE CASCADE,
  code text NOT NULL,
  name_vi text NOT NULL,
  name_en text,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (template_version_id, code)
);

CREATE TABLE IF NOT EXISTS public.wbs_work_packages (
  id text PRIMARY KEY,
  template_version_id text NOT NULL REFERENCES public.wbs_template_versions(id) ON DELETE CASCADE,
  code text NOT NULL,
  phase_code text NOT NULL,
  name_vi text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (template_version_id, code)
);

CREATE TABLE IF NOT EXISTS public.wbs_task_templates (
  id text PRIMARY KEY,
  template_version_id text NOT NULL REFERENCES public.wbs_template_versions(id) ON DELETE CASCADE,
  code text NOT NULL,
  work_package_code text NOT NULL,
  name_vi text NOT NULL,
  repeat_scope text NOT NULL CHECK (repeat_scope IN ('project','floor','zone','room')),
  sort_order integer NOT NULL DEFAULT 0,
  is_optional boolean NOT NULL DEFAULT false,
  requires_all text[] NOT NULL DEFAULT '{}',
  room_types text[] NOT NULL DEFAULT '{}',
  zone_types text[] NOT NULL DEFAULT '{}',
  unit text,
  default_duration_days integer,
  requires_inspection boolean NOT NULL DEFAULT false,
  material_categories text[] NOT NULL DEFAULT '{}',
  UNIQUE (template_version_id, code)
);

CREATE TABLE IF NOT EXISTS public.wbs_checklist_templates (
  id text PRIMARY KEY,
  task_template_id text NOT NULL REFERENCES public.wbs_task_templates(id) ON DELETE CASCADE,
  name_vi text NOT NULL,
  required boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.wbs_dependency_templates (
  id text PRIMARY KEY,
  template_version_id text NOT NULL REFERENCES public.wbs_template_versions(id) ON DELETE CASCADE,
  predecessor_code text NOT NULL,
  successor_code text NOT NULL,
  type text NOT NULL DEFAULT 'FS',
  location_mapping text,
  lag_days integer
);

CREATE INDEX IF NOT EXISTS wbs_work_packages_phase_idx ON public.wbs_work_packages(template_version_id, phase_code);
CREATE INDEX IF NOT EXISTS wbs_task_templates_wp_idx ON public.wbs_task_templates(template_version_id, work_package_code);
CREATE INDEX IF NOT EXISTS wbs_checklist_templates_task_idx ON public.wbs_checklist_templates(task_template_id);
CREATE INDEX IF NOT EXISTS wbs_dependency_templates_version_idx ON public.wbs_dependency_templates(template_version_id);

ALTER TABLE public.wbs_template_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_work_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_task_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_checklist_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_dependency_templates ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'wbs_template_versions','wbs_phases','wbs_work_packages',
    'wbs_task_templates','wbs_checklist_templates','wbs_dependency_templates'
  ]) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_authenticated_read', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (true)',
      t || '_authenticated_read', t
    );
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
  END LOOP;
END $$;

-- ============== PROJECT DATA (home-scoped, same owner_all pattern as schema.sql) ==============

CREATE TABLE IF NOT EXISTS public.wbs_projects (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  template_version_id text REFERENCES public.wbs_template_versions(id),
  building_type text NOT NULL,
  selected_phases text[] NOT NULL DEFAULT '{}',
  flags text[] NOT NULL DEFAULT '{}',
  foundation_type text,
  roof_types text[] NOT NULL DEFAULT '{}',
  pending_flags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (home_id)
);

-- An toàn khi chạy lại file này trên 1 DB đã tạo wbs_projects từ bản trước
-- khi có các cột cấu hình kết cấu (CREATE TABLE IF NOT EXISTS không tự thêm
-- cột mới vào bảng đã tồn tại).
ALTER TABLE public.wbs_projects ADD COLUMN IF NOT EXISTS foundation_type text;
ALTER TABLE public.wbs_projects ADD COLUMN IF NOT EXISTS roof_types text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.wbs_projects ADD COLUMN IF NOT EXISTS pending_flags text[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS public.wbs_locations (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES public.wbs_projects(id) ON DELETE CASCADE,
  parent_id text REFERENCES public.wbs_locations(id) ON DELETE CASCADE,
  type text NOT NULL,
  sub_type text,
  key text NOT NULL,
  name text NOT NULL,
  location_key text NOT NULL,
  UNIQUE (project_id, location_key)
);

ALTER TABLE public.wbs_locations ADD COLUMN IF NOT EXISTS sub_type text;

CREATE TABLE IF NOT EXISTS public.wbs_tasks (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES public.wbs_projects(id) ON DELETE CASCADE,
  template_version_id text REFERENCES public.wbs_template_versions(id),
  template_code text,
  location_id text REFERENCES public.wbs_locations(id) ON DELETE SET NULL,
  source_location_key text NOT NULL,
  phase_code text NOT NULL,
  work_package_code text,
  name text NOT NULL,
  unit text,
  quantity numeric,
  planned_start date,
  planned_end date,
  actual_start date,
  actual_end date,
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  status text NOT NULL DEFAULT 'Chưa thực hiện' CHECK (status IN (
    'Chưa thực hiện','Đang thực hiện','Đang bị chặn','Chờ nghiệm thu','Hoàn thành','Bỏ qua'
  )),
  owner_contact_id text REFERENCES public.contacts(id) ON DELETE SET NULL,
  inspection_required boolean NOT NULL DEFAULT false,
  weight numeric,
  is_custom boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  material_categories text[] NOT NULL DEFAULT '{}'
);

-- An toàn khi chạy lại file này trên 1 DB đã tạo wbs_tasks từ bản trước khi
-- có material_categories (CREATE TABLE IF NOT EXISTS không tự thêm cột mới
-- vào bảng đã tồn tại).
ALTER TABLE public.wbs_tasks ADD COLUMN IF NOT EXISTS material_categories text[] NOT NULL DEFAULT '{}';

CREATE UNIQUE INDEX IF NOT EXISTS wbs_tasks_generation_key_idx
  ON public.wbs_tasks(project_id, template_version_id, template_code, source_location_key)
  WHERE template_code IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.wbs_task_dependencies (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES public.wbs_projects(id) ON DELETE CASCADE,
  predecessor_task_id text NOT NULL REFERENCES public.wbs_tasks(id) ON DELETE CASCADE,
  successor_task_id text NOT NULL REFERENCES public.wbs_tasks(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'FS',
  lag_days integer,
  CHECK (predecessor_task_id <> successor_task_id),
  UNIQUE (project_id, predecessor_task_id, successor_task_id)
);

CREATE TABLE IF NOT EXISTS public.wbs_task_checklists (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL REFERENCES public.wbs_tasks(id) ON DELETE CASCADE,
  name_vi text NOT NULL,
  required boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','pass','fail','not_applicable')),
  na_reason text,
  reviewer text,
  reviewed_at timestamptz,
  evidence_photo_url text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.wbs_task_materials (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL REFERENCES public.wbs_tasks(id) ON DELETE CASCADE,
  category_key text NOT NULL,
  source_namespace text,
  source_product_id text,
  source_price_id text,
  name_snapshot text,
  unit text,
  price_snapshot numeric,
  currency text NOT NULL DEFAULT 'VND',
  vat_basis text,
  region text,
  effective_date date,
  source_status text,
  quantity numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wbs_task_exclusions (
  id text PRIMARY KEY,
  home_id text NOT NULL REFERENCES public.homes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id text NOT NULL REFERENCES public.wbs_projects(id) ON DELETE CASCADE,
  template_code text NOT NULL,
  source_location_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, template_code, source_location_key)
);

CREATE INDEX IF NOT EXISTS wbs_locations_project_idx ON public.wbs_locations(project_id);
CREATE INDEX IF NOT EXISTS wbs_tasks_project_idx ON public.wbs_tasks(project_id);
CREATE INDEX IF NOT EXISTS wbs_tasks_location_idx ON public.wbs_tasks(location_id);
CREATE INDEX IF NOT EXISTS wbs_tasks_phase_idx ON public.wbs_tasks(project_id, phase_code);
CREATE INDEX IF NOT EXISTS wbs_task_dependencies_project_idx ON public.wbs_task_dependencies(project_id);
CREATE INDEX IF NOT EXISTS wbs_task_checklists_task_idx ON public.wbs_task_checklists(task_id);
CREATE INDEX IF NOT EXISTS wbs_task_materials_task_idx ON public.wbs_task_materials(task_id);
CREATE INDEX IF NOT EXISTS wbs_task_exclusions_project_idx ON public.wbs_task_exclusions(project_id);

ALTER TABLE public.wbs_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_task_dependencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_task_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_task_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wbs_task_exclusions ENABLE ROW LEVEL SECURITY;

-- Owner (home owner) full access — same "owner_all" pattern as the generic
-- loop in schema.sql (auth.uid() = user_id), applied here as a new additive
-- block scoped to just the 7 new project tables.
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'wbs_projects','wbs_locations','wbs_tasks','wbs_task_dependencies',
    'wbs_task_checklists','wbs_task_materials','wbs_task_exclusions'
  ]) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_owner_all', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)',
      t || '_owner_all', t
    );
  END LOOP;
END $$;

-- Collaborator read-only access, gated by the new 'wbs' section key in
-- home_collaborators.sections — mirrors the existing blanket read-only loop
-- in schema.sql (materials/documents/tasks/etc.), scoped to just these 7
-- tables. No collaborator write policy this round (see plan: read-only).
DO $$
DECLARE t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'wbs_projects','wbs_locations','wbs_tasks','wbs_task_dependencies',
    'wbs_task_checklists','wbs_task_materials','wbs_task_exclusions'
  ]) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_collaborator_select', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (
         EXISTS (
           SELECT 1 FROM public.home_collaborators hc
           WHERE hc.home_id = %I.home_id
             AND hc.collaborator_user_id = auth.uid()
             AND ''wbs'' = any(hc.sections)
         )
       )',
      t || '_collaborator_select', t, t
    );
  END LOOP;
END $$;

COMMIT;
