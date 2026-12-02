-- "Cộng đồng xây nhà" — bảng lưu các ngôi nhà đã CHỦ ĐỘNG chia sẻ vị trí (gần đúng,
-- đã làm mờ ~1km trước khi gửi lên) để người dùng khác thấy trên bản đồ và
-- có thể trao đổi nếu muốn.
--
-- Chạy toàn bộ file này trong Supabase SQL Editor (Project > SQL Editor).
-- Trước khi chạy, nhớ bật Authentication > Sign In / Providers > Anonymous
-- Sign-Ins — RLS bên dưới dựa vào auth.uid() của phiên đăng nhập ẩn danh.
--
-- Nếu đã chạy file này trước đó (bảng shared_homes đã tồn tại), chỉ cần
-- chạy riêng dòng sau để thêm cột lọc khu vực mới, các phần còn lại sẽ báo
-- lỗi "already exists" (bỏ qua được):
--   alter table shared_homes add column if not exists region text;

create table if not exists shared_homes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null,
  lat double precision not null,
  lng double precision not null,
  stage_order integer not null,
  stage_label text not null,
  project_type text not null,
  contact_note text,
  region text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- An toàn khi chạy lại trên bảng đã tồn tại từ trước (migration thêm cột
-- region cho bộ lọc "khu vực").
alter table shared_homes add column if not exists region text;

alter table shared_homes enable row level security;

-- Ai cũng xem được danh sách nhà đã chia sẻ (đã làm mờ vị trí từ phía
-- client trước khi lưu) — không cần đăng nhập để xem bản đồ.
drop policy if exists "shared_homes_select_all" on shared_homes;
create policy "shared_homes_select_all"
  on shared_homes for select
  to anon, authenticated
  using (true);

-- Chỉ chủ của dòng dữ liệu (user_id = auth.uid() của phiên ẩn danh) mới
-- được thêm/sửa/xóa dòng của chính mình.
drop policy if exists "shared_homes_insert_own" on shared_homes;
create policy "shared_homes_insert_own"
  on shared_homes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "shared_homes_update_own" on shared_homes;
create policy "shared_homes_update_own"
  on shared_homes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "shared_homes_delete_own" on shared_homes;
create policy "shared_homes_delete_own"
  on shared_homes for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists shared_homes_stage_order_idx on shared_homes (stage_order);

-- Đồng bộ toàn bộ dữ liệu app (tiến độ, chi phí, nhật ký, tài khoản ngân
-- hàng...) qua tài khoản đăng nhập Google, để xem trên nhiều thiết bị.
--
-- Cách bật đăng nhập Google (làm trên Supabase Dashboard, không cần sửa code):
-- 1. Tạo OAuth Client ID (loại Web application) tại
--    https://console.cloud.google.com/apis/credentials, Authorized redirect
--    URI điền: <SUPABASE_PROJECT_URL>/auth/v1/callback
-- 2. Vào Supabase Dashboard > Authentication > Sign In / Providers > Google,
--    bật lên và điền Client ID + Client Secret từ bước 1.
-- 3. Vào Authentication > URL Configuration, thêm domain app của bạn vào
--    "Redirect URLs" (và http://localhost:3000/** khi chạy dev).
create table if not exists app_sync (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table app_sync enable row level security;

-- Chỉ chính người dùng (đã đăng nhập, không phải ẩn danh) mới đọc/ghi được
-- dữ liệu của chính mình.
drop policy if exists "app_sync_select_own" on app_sync;
create policy "app_sync_select_own"
  on app_sync for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "app_sync_insert_own" on app_sync;
create policy "app_sync_insert_own"
  on app_sync for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "app_sync_update_own" on app_sync;
create policy "app_sync_update_own"
  on app_sync for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =====================================================================
-- Schema chi tiết — mỗi loại dữ liệu trong app có bảng riêng trên Supabase
-- (thay cho việc gộp hết vào 1 cột jsonb ở app_sync phía trên). Bảng
-- app_sync vẫn được giữ lại (không dùng nữa) để không mất dữ liệu cũ đã
-- đồng bộ — có thể tự xóa sau khi xác nhận các bảng dưới đây hoạt động ổn.
--
-- Quy ước chung:
-- - Mỗi bảng có cột user_id uuid, RLS chỉ cho phép chủ sở hữu đọc/ghi dòng
--   của chính mình (auth.uid() = user_id).
-- - id dùng kiểu text, giữ nguyên id sinh ở phía client (vd "e-172374-ab12")
--   thay vì để Postgres tự sinh uuid — tránh phải ánh xạ lại id giữa local
--   và cloud.
-- - MỘT TÀI KHOẢN CÓ THỂ CÓ NHIỀU NGÔI NHÀ (homes.user_id không còn unique)
--   — mọi bảng con đều có thêm cột home_id để biết dòng dữ liệu thuộc về
--   ngôi nhà nào; app luôn lọc theo (user_id, home_id) khi đọc/ghi. Xem
--   src/lib/my-homes.ts cho phần quản lý danh sách nhà.
-- =====================================================================

create table if not exists homes (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null check (type in ('new', 'renovate', 'interior')),
  budget numeric not null default 0,
  start_date date,
  created_at date not null,
  location_lat double precision,
  location_lng double precision,
  location_address text,
  representative text,
  target_end_date date,
  contingency numeric,
  updated_at timestamptz not null default now(),
  -- Ước tính ngân sách tự nhập theo từng nhóm Chi phí (xem HomeProfile.categoryEstimates
  -- trong src/lib/types.ts) — cộng dồn với giá trị hợp đồng đã gắn nhóm, không thay thế.
  category_estimates jsonb,
  -- Vai trò người dùng tự chọn ở bước đầu onboarding ("Bạn là ai?") — chỉ
  -- lưu lại để dùng cho các tính năng dành riêng cho thầu/showroom/KTS sau
  -- này, không ràng buộc check constraint để dễ thêm giá trị mới (xem
  -- UserRole trong src/lib/types.ts).
  user_role text
);

-- Migration an toàn khi chạy lại trên bảng đã tồn tại từ trước khi có cột này.
alter table homes add column if not exists user_role text;

-- Migration: bản trước đây homes.user_id là unique (1 tài khoản = đúng 1
-- nhà) — gỡ bỏ để 1 tài khoản có nhiều nhà. An toàn khi chạy lại (nếu đã gỡ
-- rồi thì lệnh dưới không tìm thấy constraint, bỏ qua).
do $$
begin
  if exists (
    select 1 from pg_constraint where conname = 'homes_user_id_key'
  ) then
    alter table homes drop constraint homes_user_id_key;
  end if;
end $$;

create table if not exists bank_accounts (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  bank_name text not null,
  account_number text not null,
  account_holder text,
  note text
);

create table if not exists floors (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  "order" integer not null,
  name text not null,
  area_m2 numeric
);

create table if not exists rooms (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  floor_id text references floors (id) on delete set null,
  kind text,
  area_m2 numeric,
  -- true nếu người dùng đã tự gõ diện tích — chặn không cho app tự chia lại
  -- diện tích phòng này khi thêm/bớt phòng khác trên cùng tầng.
  area_manual boolean not null default false
);

-- Migration an toàn khi chạy lại trên bảng đã tồn tại từ trước khi có cột này.
alter table rooms add column if not exists area_manual boolean not null default false;

create table if not exists contacts (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  role text not null,
  phone text,
  bank_name text,
  bank_account_number text,
  bank_account_holder text
);

create table if not exists stages (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  "order" integer not null,
  name text not null,
  description text not null,
  status text not null check (status in ('todo', 'doing', 'done')),
  start_date date,
  end_date date,
  note text,
  payment_confirmed boolean default false,
  asked_question_ids text[] default '{}'
);

create table if not exists contact_reviews (
  id text primary key,
  contact_id text not null references contacts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  stage_id text references stages (id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  note text
);

create table if not exists checklist_items (
  id text primary key,
  stage_id text not null references stages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  is_custom boolean default false
);

create table if not exists expenses (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount numeric not null,
  description text not null,
  category text not null,
  date date not null,
  note text,
  attachment_name text,
  bank_account_id text references bank_accounts (id) on delete set null,
  sepay_transaction_id text,
  -- Chi phí phát sinh ngoài dự toán ban đầu — xem Expense.isChangeOrder
  is_change_order boolean not null default false,
  -- Liên kết khoản chi với 1 việc cần làm cụ thể trong giai đoạn thi công —
  -- "on delete set null" vì xóa giai đoạn/việc không nên kéo theo xóa khoản chi.
  stage_id text references stages (id) on delete set null,
  checklist_item_id text references checklist_items (id) on delete set null
);

alter table expenses add column if not exists stage_id text references stages (id) on delete set null;
alter table expenses add column if not exists checklist_item_id text references checklist_items (id) on delete set null;

create table if not exists journal_entries (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  caption text not null,
  type text not null check (type in ('update', 'note', 'issue', 'decision')),
  photo_seed text,
  photo_url text,
  stage_id text references stages (id) on delete set null,
  -- Việc cụ thể trong checklist của giai đoạn trên mà nhật ký này ghi nhận —
  -- "on delete set null" vì xóa 1 việc checklist không nên kéo theo xóa mất
  -- cả nhật ký đã ghi.
  checklist_item_id text references checklist_items (id) on delete set null,
  area text,
  room_id text references rooms (id) on delete set null,
  is_issue boolean default false,
  issue_status text check (issue_status in ('new', 'in_progress', 'resolved')),
  -- Bình luận dưới nhật ký — mảng {date, authorName, text}, lưu gộp luôn
  -- trong dòng này (không tách bảng riêng như journal_issue_history) vì
  -- không cần join/lọc phức tạp, đổi lại đơn giản hơn hẳn cho 1 tính năng
  -- nhỏ: không cần thêm bảng + policy RLS riêng.
  comments jsonb not null default '[]'::jsonb
);

-- Migration an toàn khi chạy lại trên bảng đã tồn tại từ trước khi có cột này.
alter table journal_entries add column if not exists comments jsonb not null default '[]'::jsonb;
alter table journal_entries add column if not exists checklist_item_id text references checklist_items (id) on delete set null;

create table if not exists journal_issue_history (
  id bigserial primary key,
  journal_id text not null references journal_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  status text not null check (status in ('new', 'in_progress', 'resolved')),
  note text,
  seq integer not null default 0
);

-- Ghim điểm trên ảnh nhật ký — giống hệt evidence_pins nhưng gắn với
-- journal_entries thay vì evidence_records.
create table if not exists journal_pins (
  id text primary key,
  journal_id text not null references journal_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  home_id text not null references homes (id) on delete cascade,
  x double precision not null,
  y double precision not null,
  label text not null,
  note text
);

-- Khoanh vùng/vẽ tự do/highlight trên ảnh nhật ký.
create table if not exists journal_shapes (
  id text primary key,
  journal_id text not null references journal_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  home_id text not null references homes (id) on delete cascade,
  type text not null check (type in ('region', 'freehand', 'highlight')),
  points jsonb not null default '[]',
  label text not null,
  note text
);

create table if not exists evidence_records (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  room_id text not null references rooms (id) on delete cascade,
  checkpoint_type text not null check (
    checkpoint_type in ('before_concrete', 'before_plaster', 'before_ceiling', 'before_tiling')
  ),
  photo_url text,
  photo_seed text,
  date date not null,
  confirmed_by text
);

create table if not exists evidence_pins (
  id text primary key,
  evidence_id text not null references evidence_records (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  x double precision not null,
  y double precision not null,
  label text not null,
  note text
);

-- Khoanh vùng/vẽ tự do/highlight trên ảnh bằng chứng.
create table if not exists evidence_shapes (
  id text primary key,
  evidence_id text not null references evidence_records (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  home_id text not null references homes (id) on delete cascade,
  type text not null check (type in ('region', 'freehand', 'highlight')),
  points jsonb not null default '[]',
  label text not null,
  note text
);

create table if not exists documents (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text not null,
  added_date date not null
);

create table if not exists materials (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  code text not null,
  supplier text,
  price numeric,
  status text not null check (status in ('considering', 'confirmed')),
  photo_seed text,
  photo_url text
);

create table if not exists tasks (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  due_label text,
  done boolean not null default false
);

create table if not exists contract_records (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  contract_number text not null,
  title text not null,
  contact_id text references contacts (id) on delete set null,
  value numeric not null,
  vat_percent numeric not null default 0,
  signed_date date,
  completion_date date,
  status text not null check (status in ('draft', 'signed', 'completed')),
  note text,
  -- Gắn hợp đồng vào 1 nhóm Chi phí — xem ContractRecord.category
  category text
);

create table if not exists contract_installments (
  id text primary key,
  contract_id text not null references contract_records (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null,
  amount numeric not null,
  paid boolean not null default false,
  paid_date date,
  expense_id text references expenses (id) on delete set null,
  due_date date,
  stage_id text references stages (id) on delete set null
);

create table if not exists contract_attachments (
  id text primary key,
  contract_id text not null references contract_records (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  mime_type text not null,
  data_url text not null,
  kind text not null check (kind in ('input', 'output')),
  added_date date not null
);

-- project_charter: trước đây 1 dòng/tài khoản (user_id làm khóa chính) — giờ
-- 1 dòng/NGÔI NHÀ. Xem migration đổi khóa chính bên dưới (sau khi tạo cột
-- home_id cho mọi bảng).
create table if not exists project_charter (
  user_id uuid not null references auth.users (id) on delete cascade,
  purpose text,
  purpose_other text,
  expected_occupants integer,
  family_expectations text,
  priorities text[] default '{}',
  land_area_m2 numeric,
  ground_floor_area_m2 numeric,
  total_floor_area_m2 numeric,
  above_ground_floors integer,
  basement_floors integer,
  bedrooms integer,
  bathrooms integer,
  style text,
  scope_included text[] default '{}',
  scope_excluded_note text,
  renovation_area_note text,
  current_phase_id text,
  updated_at timestamptz not null default now()
);

create table if not exists charter_list_items (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('must_have', 'completion_criteria')),
  text_value text not null,
  seq integer not null default 0
);

create table if not exists journey_phases (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  template_key text not null,
  "order" integer not null,
  name text not null,
  description text not null,
  applicable boolean not null default true,
  start_date date,
  end_date date,
  outcome text,
  status text not null check (status in ('todo', 'doing', 'done')),
  linked_stage_ids text[] default '{}'
);

-- =====================================================================
-- Thêm cột home_id cho mọi bảng con (không gồm "homes" — bảng đó CHÍNH LÀ
-- ngôi nhà, dùng id của nó làm home_id cho các bảng khác). Migration: với
-- dữ liệu cũ (từ thời 1 tài khoản = 1 nhà), tự gán home_id = nhà DUY NHẤT
-- của tài khoản đó (nếu có nhiều hơn 1 — không thể xảy ra ở bước này vì
-- trước đó homes.user_id unique).
-- =====================================================================
do $$
declare
  t text;
  detail_tables text[] := array[
    'bank_accounts', 'floors', 'rooms', 'contacts', 'contact_reviews',
    'stages', 'checklist_items', 'expenses', 'journal_entries', 'journal_issue_history',
    'evidence_records', 'evidence_pins', 'documents', 'materials', 'tasks',
    'contract_records', 'contract_installments', 'contract_attachments',
    'project_charter', 'charter_list_items', 'journey_phases'
  ];
begin
  foreach t in array detail_tables loop
    if not exists (
      select 1 from information_schema.columns
      where table_name = t and column_name = 'home_id'
    ) then
      execute format('alter table %I add column home_id text references homes (id) on delete cascade;', t);
      execute format(
        'update %I set home_id = (select id from homes where homes.user_id = %I.user_id limit 1) where home_id is null;',
        t, t
      );
    end if;
  end loop;
end $$;

-- project_charter đổi khóa chính từ user_id sang home_id (1 dòng/nhà thay vì
-- 1 dòng/tài khoản) — chỉ chạy nếu khóa chính cũ còn tồn tại.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'project_charter_pkey' and conrelid = 'project_charter'::regclass
  ) then
    alter table project_charter drop constraint project_charter_pkey;
  end if;
  -- Có thể còn dòng chưa gán được home_id (tài khoản chưa từng có nhà nào ở
  -- bảng homes, hiếm khi xảy ra) — xóa luôn, không có home_id thì dòng đó vô nghĩa.
  delete from project_charter where home_id is null;
  if not exists (
    select 1 from pg_constraint
    where conname = 'project_charter_home_id_key'
  ) then
    alter table project_charter add constraint project_charter_home_id_key unique (home_id);
  end if;
end $$;

-- Bật RLS + policy "chỉ chủ sở hữu" giống hệt nhau cho toàn bộ bảng ở trên
-- (home_id không cần nằm trong RLS của chủ sở hữu — họ sở hữu TẤT CẢ các
-- nhà của chính mình qua user_id, home_id chỉ dùng để app lọc đúng nhà đang
-- xem ở tầng client).
do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'homes', 'bank_accounts', 'floors', 'rooms', 'contacts', 'contact_reviews',
      'stages', 'checklist_items', 'expenses', 'journal_entries', 'journal_issue_history',
      'journal_pins', 'journal_shapes',
      'evidence_records', 'evidence_pins', 'evidence_shapes', 'documents', 'materials', 'tasks',
      'contract_records', 'contract_installments', 'contract_attachments',
      'project_charter', 'charter_list_items', 'journey_phases'
    ])
  loop
    execute format('alter table %I enable row level security;', t);
    execute format('drop policy if exists %I on %I;', t || '_owner_all', t);
    execute format(
      'create policy %I on %I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      t || '_owner_all', t
    );
  end loop;
end $$;

-- =====================================================================
-- Mời thầu tham gia nhà qua mã QR — chủ nhà tạo lời mời gắn với 1 Contact
-- (thầu/NCC) CỦA MỘT NGÔI NHÀ CỤ THỂ (home_id — quan trọng khi tài khoản có
-- nhiều nhà, tránh lời mời của nhà A vô tình lộ dữ liệu nhà B), thầu quét mã
-- (mở link /join/<token>, cần đăng nhập Google), sau khi chấp nhận sẽ trở
-- thành "home_collaborators" của ĐÚNG ngôi nhà đó.
--
-- Chủ nhà tự tích chọn thầu được XEM hạng mục nào lúc tạo lời mời (cột
-- `sections`, không fix cứng trong code) — có thể chỉ cho xem Tiến độ/Nhật
-- ký/Bằng chứng, hoặc thêm cả Chi phí/Hợp đồng/Ngân hàng/... nếu muốn. Ghi
-- dữ liệu thì LUÔN chỉ giới hạn ở Nhật ký + Bằng chứng (2 mục duy nhất có
-- policy "_collaborator_write" bên dưới) dù hạng mục xem là gì — các hạng
-- mục còn lại (chi phí, hợp đồng, ngân hàng...) luôn chỉ-đọc cho thầu.
-- =====================================================================

-- contact_id KHÔNG đặt khóa ngoại tới contacts(id): Contact vừa tạo xong ở
-- local có thể chưa kịp đồng bộ lên bảng contacts (debounce 1.5s) ngay lúc
-- chủ nhà bấm "Mời quét mã tham gia" — ràng buộc FK ở đây sẽ làm insert lỗi
-- ngay trong tình huống rất phổ biến đó. contact_id/contact_name chỉ dùng để
-- hiển thị, không cần toàn vẹn tham chiếu chặt.
create table if not exists contractor_invites (
  id text primary key,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  home_id text references homes (id) on delete cascade,
  contact_id text,
  contact_name text,
  -- Phạm vi lời mời theo GIAI ĐOẠN/PHÒNG: mảng rỗng '{}' = KHÔNG giới hạn
  -- (xem/ghi được hết trong các mục đã bật ở "sections"); có phần tử = chỉ
  -- giới hạn trong các giai đoạn/phòng đó (vd "thợ điện nước" chỉ thấy giai
  -- đoạn Hoàn Thiện, "thợ sơn" chỉ thấy các phòng được giao).
  stage_ids text[] not null default '{}',
  room_ids text[] not null default '{}',
  -- Phạm vi lời mời theo HẠNG MỤC: chủ nhà tự tích chọn thầu được XEM mục
  -- nào, không fix cứng trong code. Mảng rỗng '{}' = KHÔNG thấy gì (khác với
  -- stage_ids/room_ids rỗng ở trên — ở đây phải CHỦ ĐỘNG bật từng mục). Giá
  -- trị hợp lệ: progress, journal, evidence, expenses, contracts, bank,
  -- materials, documents, contacts, tasks, charter — xem SECTION_DEFS trong
  -- src/lib/collaboration.ts (nguồn chân lý duy nhất cho danh sách này ở
  -- phía app; ở DB không ép bằng check constraint để thêm mục mới sau này
  -- không cần sửa schema).
  sections text[] not null default '{}',
  token text not null unique,
  revoked boolean not null default false,
  accepted_by uuid references auth.users (id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists home_collaborators (
  id text primary key,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  home_id text references homes (id) on delete cascade,
  collaborator_user_id uuid not null references auth.users (id) on delete cascade,
  contact_id text,
  contact_name text,
  stage_ids text[] not null default '{}',
  room_ids text[] not null default '{}',
  sections text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (home_id, collaborator_user_id)
);

-- Migration an toàn khi chạy lại trên bảng đã tồn tại từ trước khi có ghi
-- chú trên (lúc đó contact_id còn đang là khóa ngoại) — gỡ bỏ constraint.
alter table contractor_invites drop constraint if exists contractor_invites_contact_id_fkey;
alter table home_collaborators drop constraint if exists home_collaborators_contact_id_fkey;

-- Migration an toàn khi chạy lại trên bảng đã tồn tại từ trước khi có phân
-- quyền theo giai đoạn/phòng (thêm 2 cột mới, mặc định không giới hạn).
alter table contractor_invites add column if not exists stage_ids text[] not null default '{}';
alter table contractor_invites add column if not exists room_ids text[] not null default '{}';
alter table home_collaborators add column if not exists stage_ids text[] not null default '{}';
alter table home_collaborators add column if not exists room_ids text[] not null default '{}';

-- Migration khi chạy lại trên bảng đã tồn tại từ trước khi có phân quyền
-- theo hạng mục (sections) — CHỈ backfill đúng 1 LẦN DUY NHẤT, trong cùng
-- transaction lúc thêm cột (kiểm tra cột đã tồn tại chưa trước khi thêm),
-- để các lần chạy lại schema.sql về sau không vô tình ghi đè sections rỗng
-- (nghĩa là chủ nhà CHỦ Ý không cho xem mục nào) của các liên kết mới tạo
-- sau này. Giá trị backfill = 3 mục cơ bản trước đây (tiến độ, nhật ký,
-- bằng chứng), để các liên kết CŨ không đột ngột mất quyền đang có.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_name = 'home_collaborators' and column_name = 'sections'
  ) then
    alter table home_collaborators add column sections text[] not null default '{}';
    update home_collaborators set sections = array['progress', 'journal', 'evidence'];
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_name = 'contractor_invites' and column_name = 'sections'
  ) then
    alter table contractor_invites add column sections text[] not null default '{}';
    update contractor_invites set sections = array['progress', 'journal', 'evidence']
      where accepted_by is null and revoked = false;
  end if;
end $$;

-- Migration khi chạy lại trên bảng đã tồn tại từ trước khi có nhiều nhà/tài
-- khoản (thêm home_id, gán tạm theo nhà DUY NHẤT của chủ nhà lúc đó — chủ
-- nhà có thể sửa lại lời mời/liên kết nếu cần sau khi có nhiều nhà hơn 1).
alter table contractor_invites add column if not exists home_id text references homes (id) on delete cascade;
alter table home_collaborators add column if not exists home_id text references homes (id) on delete cascade;
update contractor_invites set home_id = (select id from homes where homes.user_id = contractor_invites.owner_user_id limit 1)
  where home_id is null;
update home_collaborators set home_id = (select id from homes where homes.user_id = home_collaborators.owner_user_id limit 1)
  where home_id is null;

-- home_collaborators trước đây unique theo (owner_user_id, collaborator_user_id)
-- — đổi thành unique theo (home_id, collaborator_user_id) để 1 thầu có thể
-- được mời vào NHIỀU nhà khác nhau của cùng 1 chủ tài khoản.
do $$
begin
  if exists (
    select 1 from pg_constraint where conname = 'home_collaborators_owner_user_id_collaborator_user_id_key'
  ) then
    alter table home_collaborators drop constraint home_collaborators_owner_user_id_collaborator_user_id_key;
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'home_collaborators_home_id_collaborator_user_id_key'
  ) then
    alter table home_collaborators add constraint home_collaborators_home_id_collaborator_user_id_key
      unique (home_id, collaborator_user_id);
  end if;
end $$;

alter table contractor_invites enable row level security;
alter table home_collaborators enable row level security;

-- Chủ nhà toàn quyền với lời mời CỦA CHÍNH MÌNH (tạo/xem danh sách/thu hồi).
-- KHÔNG có policy select "theo token" ở đây — việc xác nhận + chấp nhận lời
-- mời đi qua hàm accept_contractor_invite() bên dưới (security definer) để
-- token không bị lộ qua một policy select quá rộng.
drop policy if exists "contractor_invites_owner_all" on contractor_invites;
create policy "contractor_invites_owner_all" on contractor_invites
  for all to authenticated
  using (auth.uid() = owner_user_id)
  with check (auth.uid() = owner_user_id);

drop policy if exists "home_collaborators_owner_all" on home_collaborators;
create policy "home_collaborators_owner_all" on home_collaborators
  for all to authenticated
  using (auth.uid() = owner_user_id)
  with check (auth.uid() = owner_user_id);

-- Thầu (collaborator) được xem các liên kết của chính mình — để biết mình
-- đang hỗ trợ (các) nhà nào.
drop policy if exists "home_collaborators_collaborator_select" on home_collaborators;
create policy "home_collaborators_collaborator_select" on home_collaborators
  for select to authenticated
  using (auth.uid() = collaborator_user_id);

-- Chấp nhận lời mời theo token — chạy với quyền cao hơn RLS (security
-- definer) để xác thực token mà KHÔNG cần mở policy select công khai trên
-- contractor_invites. Idempotent: gọi lại nhiều lần với cùng tài khoản vẫn
-- an toàn (on conflict update).
-- Tên cột trả về đặt tiền tố out_ — cố tình KHÁC tên cột thật của bảng
-- (owner_user_id/contact_id/contact_name), vì PL/pgSQL coi tên cột trong
-- "returns table" là biến cục bộ trong toàn thân hàm; nếu trùng tên cột
-- bảng, các câu có cột đó (vd "on conflict (owner_user_id, ...)", "set
-- contact_id = ...") sẽ bị lỗi 42702 "column reference is ambiguous".
--
-- Postgres không cho "create or replace" đổi tên các cột OUT của hàm đã tồn
-- tại (lỗi 42P13) — phải drop bản cũ trước.
drop function if exists accept_contractor_invite(text);

create or replace function accept_contractor_invite(p_token text)
returns table (
  out_owner_user_id uuid,
  out_home_id text,
  out_contact_id text,
  out_contact_name text,
  out_stage_ids text[],
  out_room_ids text[],
  out_sections text[]
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite contractor_invites%rowtype;
begin
  select * into v_invite from contractor_invites ci where ci.token = p_token;

  if not found or v_invite.revoked then
    raise exception 'invalid_or_revoked_invite';
  end if;

  if v_invite.accepted_by is not null and v_invite.accepted_by <> auth.uid() then
    raise exception 'invite_already_used';
  end if;

  if v_invite.owner_user_id = auth.uid() then
    raise exception 'cannot_accept_own_invite';
  end if;

  update contractor_invites ci
    set accepted_by = auth.uid(), accepted_at = now()
    where ci.id = v_invite.id;

  insert into home_collaborators (id, owner_user_id, home_id, collaborator_user_id, contact_id, contact_name, stage_ids, room_ids, sections)
  values (
    'hc-' || replace(gen_random_uuid()::text, '-', ''),
    v_invite.owner_user_id,
    v_invite.home_id,
    auth.uid(),
    v_invite.contact_id,
    v_invite.contact_name,
    v_invite.stage_ids,
    v_invite.room_ids,
    v_invite.sections
  )
  on conflict (home_id, collaborator_user_id) do update
    set contact_id = excluded.contact_id,
        contact_name = excluded.contact_name,
        stage_ids = excluded.stage_ids,
        room_ids = excluded.room_ids,
        sections = excluded.sections;

  return query select
    v_invite.owner_user_id, v_invite.home_id, v_invite.contact_id, v_invite.contact_name,
    v_invite.stage_ids, v_invite.room_ids, v_invite.sections;
end;
$$;

grant execute on function accept_contractor_invite(text) to authenticated;

-- =====================================================================
-- Phân quyền THEO PHẠM VI cho thầu: mảng rỗng stage_ids/room_ids trên
-- home_collaborators = không giới hạn (xem/ghi hết, dùng cho "thầu chính");
-- có phần tử = chỉ xem/ghi được đúng giai đoạn (Nhật ký) / phòng (Bằng
-- chứng) đã được chủ nhà chọn lúc tạo lời mời. LUÔN kèm điều kiện
-- `hc.home_id = <table>.home_id` — quan trọng khi chủ nhà có nhiều nhà,
-- tránh thầu của nhà A nhìn thấy dữ liệu nhà B (cùng user_id chủ nhà).
-- Viết tường minh từng bảng (không gộp vòng lặp như owner_all) vì điều kiện
-- lọc khác nhau theo cột stage_id/room_id của từng bảng, và 2 bảng con
-- (journal_issue_history, evidence_pins) cần join ngược lên bảng cha để
-- biết stage/room.
-- =====================================================================

-- homes, floors: KHÔNG giới hạn theo giai đoạn/phòng — chỉ là thông tin
-- chung (tên nhà, danh sách tầng), không nhạy cảm.
drop policy if exists "homes_collaborator_select" on homes;
create policy "homes_collaborator_select" on homes for select to authenticated using (
  exists (select 1 from home_collaborators hc where hc.home_id = homes.id and hc.collaborator_user_id = auth.uid())
);

drop policy if exists "floors_collaborator_select" on floors;
create policy "floors_collaborator_select" on floors for select to authenticated using (
  exists (select 1 from home_collaborators hc where hc.home_id = floors.home_id and hc.collaborator_user_id = auth.uid())
);

-- stages, checklist_items: cần bật hạng mục 'progress' VÀ khớp stage_ids (rỗng = tất cả).
drop policy if exists "stages_collaborator_select" on stages;
create policy "stages_collaborator_select" on stages for select to authenticated using (
  exists (
    select 1 from home_collaborators hc
    where hc.home_id = stages.home_id and hc.collaborator_user_id = auth.uid()
      and 'progress' = any(hc.sections)
      and (cardinality(hc.stage_ids) = 0 or stages.id = any(hc.stage_ids))
  )
);

drop policy if exists "checklist_items_collaborator_select" on checklist_items;
create policy "checklist_items_collaborator_select" on checklist_items for select to authenticated using (
  exists (
    select 1 from home_collaborators hc
    where hc.home_id = checklist_items.home_id and hc.collaborator_user_id = auth.uid()
      and 'progress' = any(hc.sections)
      and (cardinality(hc.stage_ids) = 0 or checklist_items.stage_id = any(hc.stage_ids))
  )
);

-- journal_entries: cần bật hạng mục 'journal' VÀ khớp stage_ids — entry CHƯA
-- gắn giai đoạn (stage_id null) vẫn hiện (ghi chú chung, không thuộc hạng
-- mục nào cụ thể).
drop policy if exists "journal_entries_collaborator_select" on journal_entries;
create policy "journal_entries_collaborator_select" on journal_entries for select to authenticated using (
  exists (
    select 1 from home_collaborators hc
    where hc.home_id = journal_entries.home_id and hc.collaborator_user_id = auth.uid()
      and 'journal' = any(hc.sections)
      and (cardinality(hc.stage_ids) = 0 or journal_entries.stage_id is null or journal_entries.stage_id = any(hc.stage_ids))
  )
);

drop policy if exists "journal_entries_collaborator_write" on journal_entries;
create policy "journal_entries_collaborator_write" on journal_entries for all to authenticated
  using (
    exists (
      select 1 from home_collaborators hc
      where hc.home_id = journal_entries.home_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or journal_entries.stage_id is null or journal_entries.stage_id = any(hc.stage_ids))
    )
  )
  with check (
    exists (
      select 1 from home_collaborators hc
      where hc.home_id = journal_entries.home_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or journal_entries.stage_id is null or journal_entries.stage_id = any(hc.stage_ids))
    )
  );

-- journal_issue_history: không có stage_id/home_id trực tiếp — join ngược
-- lên journal_entries để biết giai đoạn + nhà của nhật ký cha.
drop policy if exists "journal_issue_history_collaborator_select" on journal_issue_history;
create policy "journal_issue_history_collaborator_select" on journal_issue_history for select to authenticated using (
  exists (
    select 1 from journal_entries je
    join home_collaborators hc on hc.home_id = je.home_id
    where je.id = journal_issue_history.journal_id and hc.collaborator_user_id = auth.uid()
      and 'journal' = any(hc.sections)
      and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
  )
);

drop policy if exists "journal_issue_history_collaborator_write" on journal_issue_history;
create policy "journal_issue_history_collaborator_write" on journal_issue_history for all to authenticated
  using (
    exists (
      select 1 from journal_entries je
      join home_collaborators hc on hc.home_id = je.home_id
      where je.id = journal_issue_history.journal_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
    )
  )
  with check (
    exists (
      select 1 from journal_entries je
      join home_collaborators hc on hc.home_id = je.home_id
      where je.id = journal_issue_history.journal_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
    )
  );

-- journal_pins/journal_shapes: cùng pattern join ngược như journal_issue_history.
drop policy if exists "journal_pins_collaborator_select" on journal_pins;
create policy "journal_pins_collaborator_select" on journal_pins for select to authenticated using (
  exists (
    select 1 from journal_entries je
    join home_collaborators hc on hc.home_id = je.home_id
    where je.id = journal_pins.journal_id and hc.collaborator_user_id = auth.uid()
      and 'journal' = any(hc.sections)
      and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
  )
);

drop policy if exists "journal_pins_collaborator_write" on journal_pins;
create policy "journal_pins_collaborator_write" on journal_pins for all to authenticated
  using (
    exists (
      select 1 from journal_entries je
      join home_collaborators hc on hc.home_id = je.home_id
      where je.id = journal_pins.journal_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
    )
  )
  with check (
    exists (
      select 1 from journal_entries je
      join home_collaborators hc on hc.home_id = je.home_id
      where je.id = journal_pins.journal_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
    )
  );

drop policy if exists "journal_shapes_collaborator_select" on journal_shapes;
create policy "journal_shapes_collaborator_select" on journal_shapes for select to authenticated using (
  exists (
    select 1 from journal_entries je
    join home_collaborators hc on hc.home_id = je.home_id
    where je.id = journal_shapes.journal_id and hc.collaborator_user_id = auth.uid()
      and 'journal' = any(hc.sections)
      and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
  )
);

drop policy if exists "journal_shapes_collaborator_write" on journal_shapes;
create policy "journal_shapes_collaborator_write" on journal_shapes for all to authenticated
  using (
    exists (
      select 1 from journal_entries je
      join home_collaborators hc on hc.home_id = je.home_id
      where je.id = journal_shapes.journal_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
    )
  )
  with check (
    exists (
      select 1 from journal_entries je
      join home_collaborators hc on hc.home_id = je.home_id
      where je.id = journal_shapes.journal_id and hc.collaborator_user_id = auth.uid()
        and 'journal' = any(hc.sections)
        and (cardinality(hc.stage_ids) = 0 or je.stage_id is null or je.stage_id = any(hc.stage_ids))
    )
  );

-- rooms: KHÔNG gắn hạng mục riêng — chỉ là dữ liệu hỗ trợ (danh sách phòng)
-- cho cả Nhật ký ('journal') lẫn Bằng chứng ('evidence'), nên hiện khi 1
-- trong 2 mục đó được bật, vẫn lọc theo room_ids (rỗng = tất cả).
drop policy if exists "rooms_collaborator_select" on rooms;
create policy "rooms_collaborator_select" on rooms for select to authenticated using (
  exists (
    select 1 from home_collaborators hc
    where hc.home_id = rooms.home_id and hc.collaborator_user_id = auth.uid()
      and (hc.sections && array['journal', 'evidence'])
      and (cardinality(hc.room_ids) = 0 or rooms.id = any(hc.room_ids))
  )
);

-- evidence_records: cần bật hạng mục 'evidence' VÀ khớp room_ids (room_id
-- luôn có giá trị, không null).
drop policy if exists "evidence_records_collaborator_select" on evidence_records;
create policy "evidence_records_collaborator_select" on evidence_records for select to authenticated using (
  exists (
    select 1 from home_collaborators hc
    where hc.home_id = evidence_records.home_id and hc.collaborator_user_id = auth.uid()
      and 'evidence' = any(hc.sections)
      and (cardinality(hc.room_ids) = 0 or evidence_records.room_id = any(hc.room_ids))
  )
);

drop policy if exists "evidence_records_collaborator_write" on evidence_records;
create policy "evidence_records_collaborator_write" on evidence_records for all to authenticated
  using (
    exists (
      select 1 from home_collaborators hc
      where hc.home_id = evidence_records.home_id and hc.collaborator_user_id = auth.uid()
        and 'evidence' = any(hc.sections)
        and (cardinality(hc.room_ids) = 0 or evidence_records.room_id = any(hc.room_ids))
    )
  )
  with check (
    exists (
      select 1 from home_collaborators hc
      where hc.home_id = evidence_records.home_id and hc.collaborator_user_id = auth.uid()
        and 'evidence' = any(hc.sections)
        and (cardinality(hc.room_ids) = 0 or evidence_records.room_id = any(hc.room_ids))
    )
  );

-- evidence_pins: không có room_id/home_id trực tiếp — join ngược lên evidence_records.
drop policy if exists "evidence_pins_collaborator_select" on evidence_pins;
create policy "evidence_pins_collaborator_select" on evidence_pins for select to authenticated using (
  exists (
    select 1 from evidence_records er
    join home_collaborators hc on hc.home_id = er.home_id
    where er.id = evidence_pins.evidence_id and hc.collaborator_user_id = auth.uid()
      and 'evidence' = any(hc.sections)
      and (cardinality(hc.room_ids) = 0 or er.room_id = any(hc.room_ids))
  )
);

drop policy if exists "evidence_pins_collaborator_write" on evidence_pins;
create policy "evidence_pins_collaborator_write" on evidence_pins for all to authenticated
  using (
    exists (
      select 1 from evidence_records er
      join home_collaborators hc on hc.home_id = er.home_id
      where er.id = evidence_pins.evidence_id and hc.collaborator_user_id = auth.uid()
        and 'evidence' = any(hc.sections)
        and (cardinality(hc.room_ids) = 0 or er.room_id = any(hc.room_ids))
    )
  )
  with check (
    exists (
      select 1 from evidence_records er
      join home_collaborators hc on hc.home_id = er.home_id
      where er.id = evidence_pins.evidence_id and hc.collaborator_user_id = auth.uid()
        and 'evidence' = any(hc.sections)
        and (cardinality(hc.room_ids) = 0 or er.room_id = any(hc.room_ids))
    )
  );

-- evidence_shapes: cùng pattern join ngược như evidence_pins.
drop policy if exists "evidence_shapes_collaborator_select" on evidence_shapes;
create policy "evidence_shapes_collaborator_select" on evidence_shapes for select to authenticated using (
  exists (
    select 1 from evidence_records er
    join home_collaborators hc on hc.home_id = er.home_id
    where er.id = evidence_shapes.evidence_id and hc.collaborator_user_id = auth.uid()
      and 'evidence' = any(hc.sections)
      and (cardinality(hc.room_ids) = 0 or er.room_id = any(hc.room_ids))
  )
);

drop policy if exists "evidence_shapes_collaborator_write" on evidence_shapes;
create policy "evidence_shapes_collaborator_write" on evidence_shapes for all to authenticated
  using (
    exists (
      select 1 from evidence_records er
      join home_collaborators hc on hc.home_id = er.home_id
      where er.id = evidence_shapes.evidence_id and hc.collaborator_user_id = auth.uid()
        and 'evidence' = any(hc.sections)
        and (cardinality(hc.room_ids) = 0 or er.room_id = any(hc.room_ids))
    )
  )
  with check (
    exists (
      select 1 from evidence_records er
      join home_collaborators hc on hc.home_id = er.home_id
      where er.id = evidence_shapes.evidence_id and hc.collaborator_user_id = auth.uid()
        and 'evidence' = any(hc.sections)
        and (cardinality(hc.room_ids) = 0 or er.room_id = any(hc.room_ids))
    )
  );

-- =====================================================================
-- Các hạng mục KHÔNG fix cứng trong code — chủ nhà tự tích chọn lúc tạo lời
-- mời (xem InviteContractorSheet.tsx). Chỉ cho XEM (không cho sửa), và
-- KHÔNG lọc theo giai đoạn/phòng (dữ liệu these bảng không gắn trực tiếp
-- với 1 giai đoạn/phòng cụ thể) — bật hạng mục là thấy toàn bộ bảng đó CỦA
-- ĐÚNG NGÔI NHÀ được mời (hc.home_id = <table>.home_id).
-- =====================================================================
do $$
declare
  i int;
  tables text[] := array[
    'expenses', 'contract_records', 'contract_installments', 'contract_attachments',
    'bank_accounts', 'materials', 'documents', 'contacts', 'contact_reviews', 'tasks',
    'project_charter', 'charter_list_items', 'journey_phases'
  ];
  section_keys text[] := array[
    'expenses', 'contracts', 'contracts', 'contracts',
    'bank', 'materials', 'documents', 'contacts', 'contacts', 'tasks',
    'charter', 'charter', 'charter'
  ];
  t text;
  sec text;
begin
  for i in 1..array_length(tables, 1) loop
    t := tables[i];
    sec := section_keys[i];
    execute format('drop policy if exists %I on %I;', t || '_collaborator_select', t);
    execute format(
      'create policy %I on %I for select to authenticated using (
         exists (
           select 1 from home_collaborators hc
           where hc.home_id = %I.home_id and hc.collaborator_user_id = auth.uid()
             and %L = any(hc.sections)
         )
       );',
      t || '_collaborator_select', t, t, sec
    );
  end loop;
end $$;

-- =====================================================================
-- Supabase Storage — lưu ẢNH/FILE THẬT (nhật ký, bằng chứng, vật tư, file
-- hợp đồng) thay vì nhét base64 thẳng vào cột text của Postgres. Trước đây
-- mỗi ảnh chụp làm phình database rất nhanh (dễ chạm giới hạn dung lượng
-- của gói miễn phí) — giờ database chỉ lưu LINK, ảnh thật nằm ở bucket này.
-- Đường dẫn file theo quy ước "<owner_user_id>/<home_id>/<bảng>/<id>.<đuôi
-- file>" — CỐ Ý dùng owner_user_id (không phải home_id) làm thư mục đầu
-- tiên, để policy so khớp trực tiếp với auth.uid() KHÔNG CẦN subquery sang
-- bảng "homes". Supabase Storage có lỗi đã biết: policy insert có subquery
-- sang bảng khác hoạt động không ổn định (nhất là khi upload dùng
-- upsert:true) — từng gặp lỗi "new row violates row-level security policy"
-- dù chủ nhà upload đúng ảnh của chính mình, nguyên nhân chính là subquery
-- đó. Xem lib/photo-storage.ts.
--
-- Bucket để CÔNG KHAI (public, đã xác nhận với chủ dự án) để app chỉ cần
-- dùng link trực tiếp, không phải tạo "signed URL" có hạn dùng rồi làm mới
-- liên tục — đổi lại, ai có đúng link (đường dẫn chứa id ngẫu nhiên, không
-- đoán được, không liệt kê công khai) đều xem được ảnh đó mà không cần đăng
-- nhập. Nếu sau này cần riêng tư tuyệt đối, cân nhắc chuyển bucket thành
-- private + ký link có hạn dùng.
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do update set public = true;

-- Chủ nhà (auth.uid() khớp thư mục đầu tiên của đường dẫn) toàn quyền với
-- file của chính mình — so sánh text trực tiếp, không subquery, luôn ổn định.
drop policy if exists "photos_owner_all" on storage.objects;
create policy "photos_owner_all" on storage.objects for all
  to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Thầu được mời (home_collaborators) được phép TẢI LÊN ảnh vào đúng thư mục
-- của CHỦ NHÀ đang hỗ trợ (thư mục đầu = owner_user_id, thư mục thứ 2 =
-- home_id) — khớp với các bảng journal_entries/evidence_records mà thầu
-- được ghi (xem COLLABORATOR_WRITE_TABLES trong lib/cloud-sync.ts).
drop policy if exists "photos_collaborator_write" on storage.objects;
create policy "photos_collaborator_write" on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'photos'
    and exists (
      select 1 from home_collaborators hc
      where hc.owner_user_id::text = (storage.foldername(name))[1]
        and hc.home_id = (storage.foldername(name))[2]
        and hc.collaborator_user_id = auth.uid()
    )
  );

-- Bucket đã public (xem ghi chú ở trên) nên ai cũng xem được qua đúng link —
-- policy select cho "anon" chỉ để getPublicUrl() hoạt động nhất quán.
drop policy if exists "photos_select_all" on storage.objects;
create policy "photos_select_all" on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'photos');

-- =====================================================================
-- Thông báo khi bị @nhắc tới trong bình luận nhật ký — chủ nhà và thầu
-- được mời có thể tag nhau (xem JournalDetailSheet.tsx). Khác các bảng dữ
-- liệu công trình còn lại: người NHẬN thông báo không phải lúc nào cũng là
-- chủ sở hữu của home_id đó (thầu cũng nhận được), nên policy ghi (insert)
-- phải cho phép BẤT KỲ ai có quyền truy cập ngôi nhà đó (chủ hoặc thầu được
-- mời) tạo thông báo CHO NGƯỜI KHÁC trong cùng ngôi nhà — không thể dùng
-- "user_id = auth.uid()" như các bảng owner_all khác.
-- =====================================================================
create table if not exists notifications (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  home_id text not null references homes (id) on delete cascade,
  from_name text not null,
  message text not null,
  journal_id text references journal_entries (id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table notifications enable row level security;

-- Chỉ chính người nhận mới xem/đánh dấu đã đọc được thông báo của mình.
drop policy if exists "notifications_select_own" on notifications;
create policy "notifications_select_own" on notifications for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on notifications;
create policy "notifications_update_own" on notifications for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Tạo thông báo CHO NGƯỜI KHÁC — chỉ khi người tạo thật sự có quyền truy cập
-- đúng ngôi nhà đó (chủ nhà, hoặc thầu đang được mời hỗ trợ nhà đó), tránh
-- bị lợi dụng để spam thông báo tới người dùng bất kỳ.
drop policy if exists "notifications_insert_home_member" on notifications;
create policy "notifications_insert_home_member" on notifications for insert
  to authenticated
  with check (
    exists (select 1 from homes where homes.id = home_id and homes.user_id = auth.uid())
    or exists (
      select 1 from home_collaborators hc
      where hc.home_id = notifications.home_id and hc.collaborator_user_id = auth.uid()
    )
  );
-- Lưu ý: dòng "hc.home_id = notifications.home_id" bên trên cố ý dùng tên
-- bảng làm alias cho dòng MỚI đang chèn — cú pháp hợp lệ trong policy RLS
-- của Postgres (không cần NEW./OLD. như trigger).

create index if not exists notifications_user_id_idx on notifications (user_id, read);

-- An toàn khi chạy lại file này trên 1 DB đã tạo các bảng dưới đây từ bản
-- trước khi có các cột cho dashboard "Dòng tiền & Ngân sách" (CREATE TABLE
-- IF NOT EXISTS không tự thêm cột mới vào bảng đã tồn tại).
alter table homes add column if not exists category_estimates jsonb;
alter table expenses add column if not exists is_change_order boolean not null default false;
alter table contract_records add column if not exists category text;
