-- NHÀ MÌNH / 09. Đá xây dựng và cát nghiền
-- Supplier-declared historical prices, not verified as current.
BEGIN;
CREATE TABLE IF NOT EXISTS public.stone_sources (
 source_id uuid PRIMARY KEY, source_filename text NOT NULL, file_sha256 text UNIQUE NOT NULL,
 supplier text NOT NULL, document_number text, document_date date, effective_start date, effective_end date,
 effective_terms_raw text, data_status text NOT NULL, notes text
);
CREATE TABLE IF NOT EXISTS public.stone_products (
 product_id uuid PRIMARY KEY, category_code text NOT NULL, category_name text NOT NULL,
 brand text, product_name text NOT NULL, product_family text, specification text,
 size_min_mm numeric, size_max_mm numeric, technical_standard text, manufacturer text, origin text, unit text NOT NULL
);
CREATE TABLE IF NOT EXISTS public.stone_prices (
 price_id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES public.stone_products(product_id),
 source_id uuid NOT NULL REFERENCES public.stone_sources(source_id), price_ex_vat_vnd numeric(18,4) NOT NULL CHECK (price_ex_vat_vnd >= 0),
 price_inc_vat_vnd numeric(18,4), region text, effective_date date, effective_end date,
 change_ratio numeric, commercial_terms text, transport text, transport_included boolean,
 notes text, source_sheet text NOT NULL, source_row integer NOT NULL, source_price_column text NOT NULL,
 UNIQUE(source_id,source_sheet,source_row,source_price_column)
);
INSERT INTO public.stone_sources (source_id,source_filename,file_sha256,supplier,document_number,document_date,effective_start,effective_end,effective_terms_raw,data_status,notes) VALUES ('188045dc-7cd2-5583-b278-a9d6aed64083', 'Bảng giá đá XD-CTY CP TAN CANG Tháng 8--2024 -TT 14-2023-BXD.xls', 'd6c8201a70a82533ff403b8bfde38a5b35c867aef20467625478fa8aac6309d0', 'Công ty Cổ phần Tân Cang', '55/08/2024-TC', '2024-08-23', '2024-09-01', NULL, 'Mức giá kê khai này thực hiện từ ngày 01/09/2024 đến khi có thông báo mới.', 'supplier_declared_unverified', 'Giá không thay đổi so với Tháng 7-2024; chưa xác minh thông báo thay thế.') ON CONFLICT DO NOTHING;
INSERT INTO public.stone_products (product_id,category_code,category_name,brand,product_name,product_family,specification,size_min_mm,size_max_mm,technical_standard,manufacturer,origin,unit) VALUES ('c08e30be-5dca-56f5-abf0-002a6471c638', '09', 'Đá xây dựng và Cát nghiền', 'Tân Cang', 'Đá 1 x 2', 'Đá xây dựng', '10 - 25mm', 10, 25, 'TCVN 7570:2006
TCCS-01', 'Công ty Cổ phần Tân Cang', 'Mỏ đá Tân Cang 2', 'tấn') ON CONFLICT DO NOTHING;
INSERT INTO public.stone_prices (price_id,product_id,source_id,price_ex_vat_vnd,price_inc_vat_vnd,region,effective_date,effective_end,change_ratio,commercial_terms,transport,transport_included,notes,source_sheet,source_row,source_price_column) VALUES ('2344b5d2-6283-5052-ad46-93085f04d650', 'c08e30be-5dca-56f5-abf0-002a6471c638', '188045dc-7cd2-5583-b278-a9d6aed64083', 155000.0, NULL, 'Phước Tân, Biên Hòa, Đồng Nai', '2024-09-01', NULL, 0.0, 'Khối lượng cung cấp tính theo tấn qua Trạm cân, không bao gồm vận chuyển, chỉ bốc xúc lên phương tiện vận chuyển tại mỏ', 'Không  vận chuyển, vận chuyển do các đơn vị tự đảm nhiệm', false, 'Giá tại nơi bán', 'Sheet1', 13, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.stone_products (product_id,category_code,category_name,brand,product_name,product_family,specification,size_min_mm,size_max_mm,technical_standard,manufacturer,origin,unit) VALUES ('b3aaf46e-2d45-527b-9586-2834da9db1d6', '09', 'Đá xây dựng và Cát nghiền', 'Tân Cang', 'Đá 1 x 2 (QC)', 'Đá xây dựng', '5 - 22mm', 5, 22, 'TCVN 7570:2006
TCCS-01', 'Công ty Cổ phần Tân Cang', 'Mỏ đá Tân Cang 2', 'tấn') ON CONFLICT DO NOTHING;
INSERT INTO public.stone_prices (price_id,product_id,source_id,price_ex_vat_vnd,price_inc_vat_vnd,region,effective_date,effective_end,change_ratio,commercial_terms,transport,transport_included,notes,source_sheet,source_row,source_price_column) VALUES ('f8337757-c78d-53a3-bf6f-c24095f8a5cc', 'b3aaf46e-2d45-527b-9586-2834da9db1d6', '188045dc-7cd2-5583-b278-a9d6aed64083', 165000.0, NULL, 'Phước Tân, Biên Hòa, Đồng Nai', '2024-09-01', NULL, 0.0, 'Khối lượng cung cấp tính theo tấn qua Trạm cân, không bao gồm vận chuyển, chỉ bốc xúc lên phương tiện vận chuyển tại mỏ', 'Không  vận chuyển, vận chuyển do các đơn vị tự đảm nhiệm', false, 'Giá tại nơi bán', 'Sheet1', 14, 'L') ON CONFLICT DO NOTHING;
INSERT INTO public.stone_products (product_id,category_code,category_name,brand,product_name,product_family,specification,size_min_mm,size_max_mm,technical_standard,manufacturer,origin,unit) VALUES ('e36d2f81-6258-5829-8323-e78bbae44317', '09', 'Đá xây dựng và Cát nghiền', 'Tân Cang', 'Cát nghiền cho bê tông và vữa ( Cát nghiền từ đá xanh)', 'Cát nghiền', '0 - 5mm', 0, 5, 'QCVN16:2023/BXD
TCCS-01', 'Công ty Cổ phần Tân Cang', 'Mỏ đá Tân Cang 2', 'tấn') ON CONFLICT DO NOTHING;
INSERT INTO public.stone_prices (price_id,product_id,source_id,price_ex_vat_vnd,price_inc_vat_vnd,region,effective_date,effective_end,change_ratio,commercial_terms,transport,transport_included,notes,source_sheet,source_row,source_price_column) VALUES ('29fcdd47-d1a0-5a9c-9d32-785e4cc84895', 'e36d2f81-6258-5829-8323-e78bbae44317', '188045dc-7cd2-5583-b278-a9d6aed64083', 134500.0, NULL, 'Phước Tân, Biên Hòa, Đồng Nai', '2024-09-01', NULL, 0.0, 'Khối lượng cung cấp tính theo tấn qua Trạm cân, không bao gồm vận chuyển, chỉ bốc xúc lên phương tiện vận chuyển tại mỏ', 'Không  vận chuyển, vận chuyển do các đơn vị tự đảm nhiệm', false, 'Giá tại nơi bán', 'Sheet1', 16, 'L') ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS stone_products_family_idx ON public.stone_products(product_family);
CREATE INDEX IF NOT EXISTS stone_prices_product_idx ON public.stone_prices(product_id,effective_date);
CREATE INDEX IF NOT EXISTS stone_prices_source_idx ON public.stone_prices(source_id);
CREATE OR REPLACE VIEW public.v_stone_price_database WITH (security_invoker = true) AS
SELECT p.*, r.price_id,r.source_id,r.price_ex_vat_vnd,r.price_inc_vat_vnd,r.region,r.effective_date,r.effective_end,r.change_ratio,r.commercial_terms,r.transport,r.transport_included,r.notes,r.source_sheet,r.source_row,r.source_price_column,s.source_filename,s.document_number,s.document_date,s.data_status,s.effective_terms_raw
FROM public.stone_products p JOIN public.stone_prices r USING(product_id) JOIN public.stone_sources s USING(source_id);
CREATE OR REPLACE VIEW public.v_stone_price_per_ton WITH (security_invoker = true) AS
SELECT * FROM public.v_stone_price_database WHERE unit = 'tấn';
ALTER TABLE public.stone_sources ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS stone_sources_authenticated_read ON public.stone_sources;
CREATE POLICY stone_sources_authenticated_read ON public.stone_sources FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.stone_sources FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.stone_sources TO authenticated;
GRANT ALL ON public.stone_sources TO service_role;
ALTER TABLE public.stone_products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS stone_products_authenticated_read ON public.stone_products;
CREATE POLICY stone_products_authenticated_read ON public.stone_products FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.stone_products FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.stone_products TO authenticated;
GRANT ALL ON public.stone_products TO service_role;
ALTER TABLE public.stone_prices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS stone_prices_authenticated_read ON public.stone_prices;
CREATE POLICY stone_prices_authenticated_read ON public.stone_prices FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.stone_prices FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.stone_prices TO authenticated;
GRANT ALL ON public.stone_prices TO service_role;
REVOKE ALL ON public.v_stone_price_database FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.v_stone_price_database TO authenticated, service_role;
REVOKE ALL ON public.v_stone_price_per_ton FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.v_stone_price_per_ton TO authenticated, service_role;
COMMIT;
SELECT brand, count(*) AS total_prices FROM public.v_stone_price_database GROUP BY brand;
