-- NHÀ MÌNH / 06. Vật liệu lợp. Historical source; dates conflict.
BEGIN;
CREATE TABLE IF NOT EXISTS public.roofing_sources (
 source_id uuid PRIMARY KEY, source_filename text NOT NULL, file_sha256 text UNIQUE NOT NULL, document_title text, issuing_authority text, document_number_raw text, document_date_raw date, effective_start_raw date, filename_period text, data_status text NOT NULL, notes text
);
CREATE TABLE IF NOT EXISTS public.roofing_products (
 product_id uuid PRIMARY KEY, category_code text NOT NULL, category_name text, brand text, product_name text NOT NULL, specification text, thickness_mm numeric, width_mm integer, coating_code text, unit text NOT NULL, technical_standard text, manufacturer text, origin text
);
CREATE TABLE IF NOT EXISTS public.roofing_prices (
 price_id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES public.roofing_products(product_id), source_id uuid NOT NULL REFERENCES public.roofing_sources(source_id), price_ex_vat_vnd numeric(18,4) NOT NULL CHECK(price_ex_vat_vnd >= 0), price_inc_vat_vnd numeric(18,4), province text, district text, effective_date date, commercial_terms text, transport text, notes text, source_sheet text NOT NULL, source_row integer NOT NULL, UNIQUE(source_id,source_sheet,source_row)
);
INSERT INTO public.roofing_sources (source_id, source_filename, file_sha256, document_title, issuing_authority, document_number_raw, document_date_raw, effective_start_raw, filename_period, data_status, notes) VALUES
('8160f1ac-99ae-59b3-b6c2-870e6c108311', 'HCM_16826_T10_2023 (FILE MẪU 737).xlsx', 'd71be0f183c38dac7eacef2a04748bfd54d4737b770c1a327798ac9837d621ab', 'Công bố giá vật liệu tháng 8 trên địa bàn Thành phố Hồ Chí Minh', 'Sở Xây dựng Thành phố Hồ Chí Minh', '….........../TB-SXD-VLXD', '2024-08-01', '2024-08-01', 'T10_2023', 'historical_unverified', 'Tên file T10_2023 khác ngày trong sheet Thông tin chung (01/08/2024); số văn bản là placeholder. Chưa xác minh hiệu lực. Dòng 30 có giá cao hơn dòng 31 dù mỏng hơn; giữ nguyên.')
ON CONFLICT DO NOTHING;
INSERT INTO public.roofing_products (product_id, category_code, category_name, brand, product_name, specification, thickness_mm, width_mm, coating_code, unit, technical_standard, manufacturer, origin) VALUES
('802bd250-0b7d-5ff8-9bd3-0b9b8ba179bd', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ70', '0.25mm*1200mm', 0.25, 1200, 'AZ70', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('64fda785-befa-5967-b558-9c50421f2f69', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ70', '0.30mm*1200mm', 0.3, 1200, 'AZ70', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('2d4e583c-1f69-5e13-8bc5-88f2837ac885', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100', '0.35mm*1200mm', 0.35, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('ae906c5b-2940-5304-abae-b2dd53872300', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100', '0.40mm*1200mm', 0.4, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('e93fd5b1-f261-5784-b703-dd4e50343cfa', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100', '0.45mm*1200mm', 0.45, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('b287c971-1786-5302-b6ee-a2e4df090ddb', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100', '0.50mm*1200mm', 0.5, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('1301e40d-30f0-5c62-936d-cb3389301098', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100', '0.55mm*1200mm', 0.55, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('69cbfe5c-27a5-53d1-bfcb-359858250304', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100 Solar', '0.40mm*1200mm', 0.4, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('52436d45-51f0-53e7-8182-c153f63bec00', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100 Solar', '0.45mm*1200mm', 0.45, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('b0cbe524-9370-52b8-bb8e-16ac1e82b826', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100 Solar', '0.50mm*1200mm', 0.5, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('fac409d6-afaf-5e1c-bce6-d08501fe0c9f', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh AZ100 Solar', '0.55mm*1200mm', 0.55, 1200, 'AZ100', 'm', 'ASTM A792/A792M-10 ;
 BS EN 10346;  
JIS G3321', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('9a48f918-5415-593c-abc5-32f776cd2980', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ050', '0.25mm*1200mm', 0.25, 1200, 'AZ050', 'm', 'ASTM A755/A755M-15; JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('4b8dacc6-aa31-5680-8b65-be3f312e6dbb', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ050', '0.30mm*1200mm', 0.3, 1200, 'AZ050', 'm', 'ASTM A755/A755M-15; JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('ee90ecdc-8491-5130-ae0c-639f3803c8b3', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ050', '0.35mm*1200mm', 0.35, 1200, 'AZ050', 'm', 'ASTM A755/A755M-15; JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('efc5f56e-a274-5eac-a0d8-4c24b696a13e', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ050', '0.40mm*1200mm', 0.4, 1200, 'AZ050', 'm', 'ASTM A755/A755M-15; JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('04e40a28-206a-56a3-91ee-9543633023bf', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ050', '0.45mm*1200mm', 0.45, 1200, 'AZ050', 'm', 'ASTM A755/A755M-15; JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('38add727-d1e7-540a-b575-53d2571279b8', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ050', '0.50mm*1200mm', 0.5, 1200, 'AZ050', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('3db8349d-cd75-5f7e-8d09-f58ae8a8eca7', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ100 Solar', '0.40mm*1200mm', 0.4, 1200, 'AZ100', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('5b5794dd-a802-5f4b-a19f-51cb6b08874a', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ100 Solar', '0.45mm*1200mm', 0.45, 1200, 'AZ100', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('844d5818-b382-5aaf-bf3b-88f45f9bb73e', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ100 Solar', '0.50mm*1200mm', 0.5, 1200, 'AZ100', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('e8ad6ec6-3553-58b2-8b13-a49e60d4b867', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ100 Solar', '0.55mm*1200mm', 0.55, 1200, 'AZ100', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('352041d0-0b72-5a36-89d9-7288680b46eb', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ150 ShieldViet', '0.45mm*1200mm', 0.45, 1200, 'AZ150', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('d6340514-1160-5b98-8c74-d1b8099d67a8', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ150 ShieldViet', '0.50mm*1200mm', 0.5, 1200, 'AZ150', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('caffc3cd-811b-527e-997b-4958c18164e2', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ150 ShieldViet', '0.55mm*1200mm', 0.55, 1200, 'AZ150', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam'),
('18de7a0c-742b-5ef4-8d09-df138267486a', '06', 'Vật liệu tấm lợp, bao che', 'Pomina', 'Tôn lạnh màu AZ150 ShieldViet', '0.60mm*1200mm', 0.6, 1200, 'AZ150', 'm', 'ASTM A755/A755M-15;
JIS G3322', 'Công ty Cổ phần Tôn Pomina', 'Việt Nam')
ON CONFLICT DO NOTHING;
INSERT INTO public.roofing_prices (price_id, product_id, source_id, price_ex_vat_vnd, price_inc_vat_vnd, province, district, effective_date, commercial_terms, transport, notes, source_sheet, source_row) VALUES
('dbff55e9-ef1b-5b4c-abe7-7c5295d5a410', '802bd250-0b7d-5ff8-9bd3-0b9b8ba179bd', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 61601, 67761.1, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 9),
('245f9300-ea4f-5faa-96f6-d392bd90a36f', '64fda785-befa-5967-b558-9c50421f2f69', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 64676.4, 71144.04, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 10),
('49576c81-a579-505f-98b8-ecf8f48f5804', '2d4e583c-1f69-5e13-8bc5-88f2837ac885', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 80194.5, 88213.95, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 12),
('48b1d026-2b21-5076-aa24-4d0cf62e35cd', 'ae906c5b-2940-5304-abae-b2dd53872300', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 88188.7, 97007.57, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 13),
('5961bba5-608d-5c06-b04d-a126b9b4d482', 'e93fd5b1-f261-5784-b703-dd4e50343cfa', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 94954.5, 104449.95, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 14),
('b7831a8f-a8d2-5c83-a84f-084c592a0874', 'b287c971-1786-5302-b6ee-a2e4df090ddb', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 100896.1, 110985.71, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 15),
('a7c6ea51-2394-59c5-b56a-cc643a4bd2c3', '1301e40d-30f0-5c62-936d-cb3389301098', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 106544.8, 117199.28, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 16),
('d8b22f4b-7a2d-560b-b2fa-fdb2e5e5a94b', '69cbfe5c-27a5-53d1-bfcb-359858250304', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 98217, 108038.7, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 18),
('14e90a20-8ab2-5db1-84a6-520826e8fbaa', '52436d45-51f0-53e7-8182-c153f63bec00', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 106370, 117007, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 19),
('fe3338fc-0a43-539e-a60f-82ac802f8450', 'b0cbe524-9370-52b8-bb8e-16ac1e82b826', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 113641, 125005.1, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 20),
('6f504d5b-ecde-5897-bc96-17c63fb25f5f', 'fac409d6-afaf-5e1c-bce6-d08501fe0c9f', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 120648, 132712.8, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 21),
('324e591f-5ea2-5177-ac5c-89cdf4e4a4a1', '9a48f918-5415-593c-abc5-32f776cd2980', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 73805, 81185.5, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 23),
('4593b29d-bf8d-5387-bf37-2a8eb6d370b8', '4b8dacc6-aa31-5680-8b65-be3f312e6dbb', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 79040, 86944, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 24),
('5f9c34e1-eb25-5703-8968-4a4a0fceeb87', 'ee90ecdc-8491-5130-ae0c-639f3803c8b3', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 92390, 101629, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 25),
('9c70961e-5010-5387-a06f-7bc2bb89041e', 'efc5f56e-a274-5eac-a0d8-4c24b696a13e', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 100900, 110990, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 26),
('9cc1cbcf-b86b-574f-9b68-b22d96909a75', '04e40a28-206a-56a3-91ee-9543633023bf', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 109280, 120208, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 27),
('0165eab4-e858-5315-8458-6262f97c7174', '38add727-d1e7-540a-b575-53d2571279b8', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 117190, 128909, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 28),
('93d2bfd6-e4da-53e1-9b33-46571c2a1df9', '3db8349d-cd75-5f7e-8d09-f58ae8a8eca7', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 134265, 147691.5, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 30),
('c28d1d95-3943-5d40-95e1-e9864747d465', '5b5794dd-a802-5f4b-a19f-51cb6b08874a', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 113977.6, 125375.36, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 31),
('c777fd2e-5a33-561e-a64b-114b38cf4dc7', '844d5818-b382-5aaf-bf3b-88f45f9bb73e', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 124636.0, 137099.6, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 32),
('dd0b0b9e-782d-51bc-b880-ca1d30a51fb0', 'e8ad6ec6-3553-58b2-8b13-a49e60d4b867', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 132689.4, 145958.34, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 33),
('16df1900-867a-5eb1-8c94-4665fa5c1807', '352041d0-0b72-5a36-89d9-7288680b46eb', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 142172.8, 156390.08, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 35),
('dbae8a89-3035-51ab-af04-648ea6214cea', 'd6340514-1160-5b98-8c74-d1b8099d67a8', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 142583.128, 156841.4408, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 36),
('182d5aa3-1298-52f0-a29f-bdd0a746a505', 'caffc3cd-811b-527e-997b-4958c18164e2', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 151183.4, 166301.74, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 37),
('d0a5f214-46ea-5ac9-a882-29a560571584', '18de7a0c-742b-5ef4-8d09-df138267486a', '8160f1ac-99ae-59b3-b6c2-870e6c108311', 163882.8, 180271.08, 'Hồ Chí Minh', NULL, NULL, 'Khối lượng theo yêu cầu công trình', 'Không có thông tin', 'Giá bán tại các đại lý, nhà phân phối trên địa bàn Thành phố Hồ Chí Minh', 'GVLCB', 38)
ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS roofing_products_lookup ON public.roofing_products(brand,product_name,thickness_mm);
CREATE INDEX IF NOT EXISTS roofing_prices_product ON public.roofing_prices(product_id);
CREATE OR REPLACE VIEW public.v_roofing_price_database WITH (security_invoker=true) AS
 SELECT p.*, r.price_id,r.source_id,r.price_ex_vat_vnd,r.price_inc_vat_vnd,r.province,r.district,r.effective_date,r.commercial_terms,r.transport,r.notes,r.source_sheet,r.source_row,s.source_filename,s.data_status,s.document_date_raw,s.effective_start_raw,s.filename_period
 FROM public.roofing_products p JOIN public.roofing_prices r USING(product_id) JOIN public.roofing_sources s USING(source_id);
CREATE OR REPLACE VIEW public.v_roofing_price_per_meter WITH (security_invoker=true) AS SELECT * FROM public.v_roofing_price_database WHERE unit='m';
ALTER TABLE public.roofing_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.roofing_products FROM anon, authenticated;
GRANT SELECT ON public.roofing_products TO authenticated;
GRANT ALL ON public.roofing_products TO service_role;
DROP POLICY IF EXISTS roofing_read_authenticated ON public.roofing_products;
CREATE POLICY roofing_read_authenticated ON public.roofing_products FOR SELECT TO authenticated USING (true);
ALTER TABLE public.roofing_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.roofing_sources FROM anon, authenticated;
GRANT SELECT ON public.roofing_sources TO authenticated;
GRANT ALL ON public.roofing_sources TO service_role;
DROP POLICY IF EXISTS roofing_read_authenticated ON public.roofing_sources;
CREATE POLICY roofing_read_authenticated ON public.roofing_sources FOR SELECT TO authenticated USING (true);
ALTER TABLE public.roofing_prices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.roofing_prices FROM anon, authenticated;
GRANT SELECT ON public.roofing_prices TO authenticated;
GRANT ALL ON public.roofing_prices TO service_role;
DROP POLICY IF EXISTS roofing_read_authenticated ON public.roofing_prices;
CREATE POLICY roofing_read_authenticated ON public.roofing_prices FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.v_roofing_price_database FROM anon, authenticated;
GRANT SELECT ON public.v_roofing_price_database TO authenticated, service_role;
REVOKE ALL ON public.v_roofing_price_per_meter FROM anon, authenticated;
GRANT SELECT ON public.v_roofing_price_per_meter TO authenticated, service_role;
COMMIT;
SELECT product_name, count(*) FROM public.v_roofing_price_database GROUP BY product_name ORDER BY product_name;
