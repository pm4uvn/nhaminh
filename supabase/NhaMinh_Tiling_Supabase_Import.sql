-- NHÀ MÌNH / 08. Vật liệu ốp lát. Supplier declarations, not verified current prices.
BEGIN;
CREATE TABLE IF NOT EXISTS public.tiling_sources (
 source_id uuid PRIMARY KEY, source_filename text NOT NULL, file_sha256 text UNIQUE NOT NULL, supplier text, document_number_raw text, document_date date, effective_start date, effective_end date, effective_terms_raw text, data_status text NOT NULL
);
CREATE TABLE IF NOT EXISTS public.tiling_products (
 product_id uuid PRIMARY KEY, category_code text NOT NULL, category_name text, brand text, product_name text NOT NULL, specification text, dimension_1_mm integer, dimension_2_mm integer, thickness_mm numeric, surface text, product_codes_raw text, unit text NOT NULL, technical_standard text, manufacturer text, origin text
);
CREATE TABLE IF NOT EXISTS public.tiling_prices (
 price_id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES public.tiling_products(product_id), source_id uuid NOT NULL REFERENCES public.tiling_sources(source_id), region text NOT NULL, price_ex_vat_vnd numeric NOT NULL CHECK(price_ex_vat_vnd >= 0), price_inc_vat_vnd numeric, change_ratio numeric, effective_date date, effective_end date, commercial_terms text, transport text, notes text, source_sheet text NOT NULL, source_row integer NOT NULL, source_price_column text NOT NULL, UNIQUE(source_id,source_sheet,source_row,source_price_column)
);
INSERT INTO public.tiling_sources VALUES
('e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bảng giá TT 14-2023-BXD-Đính kèm CV gửi DN - Cong ty Thach Ban SG T01-2026.xlsx', '200bb59d4747025b7e1252d59321c532c8bcfe124476b347990b031ae15f5131', 'CÔNG TY CỔ PHẦN THẠCH BÀN SÀI GÒN', '01.26/DNCBG-TPHCM-TBSG', '2026-01-01', '2026-01-01', '2026-12-31', 'Mức giá kê khai này thực hiện từ ngày 01/01/2026 đến khi có thông báo mới (hoặc đến ngày 31/12/2026).', 'supplier_declared_unverified'),
('89858061-2662-5272-b489-48664493a223', 'BẢNG NIÊM YẾT GIÁ mẫu 01 Phụ lục VIII - TT 14.2023.TT-BXD.xlsx', 'e5f003207fa8b03fe8fa533c2bc345c142bf4d51c294bb81d024ce48ce51374e', 'CÔNG TY TNHH SƠN THẠCH', '03/CVST', '2026-02-01', '2026-01-01', NULL, 'Mức giá kê khai này thực hiện từ ngày 01/01/2026 đến khi có thông báo mới.', 'supplier_declared_unverified'),
('64086111-8482-587b-a383-643304ab8f3f', 'bảng giá TT 14-2023-BXD-Đính kèm CV gửi DN_bang gia trinh ky_Tháng 3.xlsx', 'e530b6addf7a96c36d4a1e6343a459c0a01c00610e067203c293dd2203726aa5', 'CÔNG TY TNHH MTV TM ĐỒNG TÂM
Đ/c: Số 7, KP6, Xã Bến Lức, Tỉnh Tây Ninh', '……….../2026/CV-KD/TMĐT', NULL, '2026-03-01', '2026-12-31', 'Mức giá kê khai này thực hiện từ ngày 01/03/2026 khi có thông báo mới (hoặc đến ngày 31/12/2026).', 'supplier_declared_unverified')
ON CONFLICT DO NOTHING;
INSERT INTO public.tiling_products VALUES
('b648d64c-2d1d-5336-8012-63d559826769', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn DALAS)', '300x600mm', 300, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('54d29924-e89b-536d-a878-5350a9a4b837', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG (Nhóm BIa) (Nhãn DALAS)', '300x600mm', 300, 600, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('c5a6c1b7-828d-53ef-8a61-fdd4cdf376b0', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '300x600mm', 300, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('6bb8ca9c-0250-5c0b-8d09-f288c1d29d36', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '300x600mm', 300, 600, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('148ca762-77e9-5f97-b06b-a8b5f260feda', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT  (điểm) (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '300x600mm', 300, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('f6e2673a-8a84-5144-a8e5-ce70fb1274c1', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (sân vườn) (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '300x600mm', 300, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('aec2c077-bc49-5b91-b34c-c01601253cf2', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '400x800mm', 400, 800, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('63e39269-2f8a-5931-89b3-1e180d4db9ac', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '400x800mm', 400, 800, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('71d9d800-a6da-5a50-a9aa-373c814143e0', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn DALAS)', '600x600mm', 600, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('76772925-d5e8-58ed-abaf-b20fbc278388', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG  (Nhóm BIa) (Nhãn DALAS)', '600x600mm', 600, 600, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('b04095c6-512b-5ab0-895c-218f4485c6c7', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '600x600mm', 600, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('0470713e-19b0-597e-9864-c09239e197d2', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG  (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '600x600mm', 600, 600, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('ed18bc49-2715-57b2-a687-76b5c8b873f2', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (điểm) (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '600x600mm', 600, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('4b879378-f134-5dab-bb02-e7de1eb5a24e', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn PORUGIA, LUJO) ', '800x800mm', 800, 800, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('3d117b52-8df7-5b22-a4f0-5e62e7b8d917', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '800x800mm', 800, 800, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('be8b2014-b82b-51bf-9ec6-8081a6c9f482', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '600x1200mm', 600, 1200, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('5ec514d9-f578-508d-8734-d777c083ef33', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG (Nhóm BIa) (Nhãn PORUGIA, LUJO)', '600x1200mm', 600, 1200, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('ecfd9325-d441-52ad-b8ca-d73a9d06a51a', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT cao cấp (Nhóm BIa) (Nhãn GRANYLITE)', '195x1200mm', 195, 1200, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('3e3e9943-3980-582a-bac1-70973b63980b', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt BÓNG cao cấp (Nhóm BIa) (Nhãn GRANYLITE)', '600x1200mm', 600, 1200, NULL, 'BÓNG', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('ce3820e7-4be1-5a5c-bc4d-5068536ab024', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT cao cấp (Nhóm BIa) (Nhãn GRANYLITE)', '300x600mm', 300, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('c4eb9139-59ba-55ed-b761-6ff8fe8961e3', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT cao cấp (Nhóm BIa) (Nhãn GRANYLITE)', '400x800mm', 400, 800, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('d87f9668-deda-59a1-a9ea-b552ab7110d0', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT cao cấp (Nhóm BIa) (Nhãn GRANYLITE)', '600x600mm', 600, 600, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('e94f386b-719a-5482-b1d0-2da7b8e58ca6', '08', 'Gạch ốp lát', 'Thạch Bàn', 'Gạch ốp lát Granite bề mặt MATT cao cấp (Nhóm BIa) (Nhãn GRANYLITE)', '800x800mm', 800, 800, NULL, 'MATT', NULL, 'm2', 'QCVN: 16:2023/BXD, TCVN 13113:2020', 'Công ty TNHH Thạch Bàn', 'Việt Nam'),
('597c10b0-57a5-5643-95a6-ab8f5d317545', '08', 'Đá tự nhiên', 'Sơn Thạch', 'Đá Granite Xám, mặt khò', '300x300mm dày 20mm', 300, 300, '20', 'Mặt khò', NULL, 'm2', 'QCVN
16:2019/BXD, TCVN 4732:2016', 'Công ty TNHH Sơn Thạch', 'Việt Nam'),
('5301639d-0a1b-5cef-850f-8b49277663fc', '08', 'Đá tự nhiên', 'Sơn Thạch', 'Đá Granite Xám, mặt khò', '300x300mm dày 30mm', 300, 300, '30', 'Mặt khò', NULL, 'm2', 'QCVN
16:2019/BXD, TCVN 4732:2016', 'Công ty TNHH Sơn Thạch', 'Việt Nam'),
('fa129dd6-85a7-574e-a2ef-5799ec10bdf0', '08', 'Đá tự nhiên', 'Sơn Thạch', 'Đá Granite Xám, mặt khò', '600x300mm dày 20mm', 600, 300, '20', 'Mặt khò', NULL, 'm2', 'QCVN
16:2019/BXD, TCVN 4732:2016', 'Công ty TNHH Sơn Thạch', 'Việt Nam'),
('d8796655-b6bc-51e7-bc54-8f3399d7ecfe', '08', 'Đá tự nhiên', 'Sơn Thạch', 'Đá Granite Xám, mặt khò', '600x300mm dày 30mm', 600, 300, '30', 'Mặt khò', NULL, 'm2', 'QCVN
16:2019/BXD, TCVN 4732:2016', 'Công ty TNHH Sơn Thạch', 'Việt Nam'),
('2429512b-a778-5293-b92e-238ac195e754', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
3060VAMCOTAY001, 3060VAMCOTAY002, 3060VAMCOTAY003, 3060VAMCOTAY004, 3060VAMCOTAY005, 3060VAMCOTAY006,
3060VAMCOTAY007,', '300x600', 300, 600, NULL, NULL, '3060VAMCOTAY001, 3060VAMCOTAY002, 3060VAMCOTAY003, 3060VAMCOTAY004, 3060VAMCOTAY005, 3060VAMCOTAY006,
3060VAMCOTAY007,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('b7a1763c-5f46-5c10-a160-9bd4a497ab91', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
3060HOANGLIENSON001, 3060HOANGLIENSON002, 3060HOANGLIENSON003, 3060HOANGLIENSON006, 3060HOANGLIENSON007, 3060HOANGLIENSON012, 3060HOANGLIENSON013, 3060HOANGLIENSON014, 3060HOANGLIENSON015, 
3060GECKO010, 3060GECKO012,', '300x600', 300, 600, NULL, NULL, '3060HOANGLIENSON001, 3060HOANGLIENSON002, 3060HOANGLIENSON003, 3060HOANGLIENSON006, 3060HOANGLIENSON007, 3060HOANGLIENSON012, 3060HOANGLIENSON013, 3060HOANGLIENSON014, 3060HOANGLIENSON015, 
3060GECKO010, 3060GECKO012,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('84d9ecee-c9db-52f7-a15e-4bdb4fe26982', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
3060HOANGLIENSON004, 3060HOANGLIENSON005, 3060HOANGLIENSON006, 3060HOANGLIENSON008, 3060HOANGLIENSON009, 3060HOANGLIENSON010, 3060HOANGLIENSON011, 
3060GECKO011, 3060GECKO013, 3060GECKO014, 3060GECKO015, 3060GECKO016,', '300x600', 300, 600, NULL, NULL, '3060HOANGLIENSON004, 3060HOANGLIENSON005, 3060HOANGLIENSON006, 3060HOANGLIENSON008, 3060HOANGLIENSON009, 3060HOANGLIENSON010, 3060HOANGLIENSON011, 
3060GECKO011, 3060GECKO013, 3060GECKO014, 3060GECKO015, 3060GECKO016,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('73538c02-150e-55f4-8714-70b717c201fa', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
3030GECKO001, 3030GECKO002, 3030GECKO005, 3030GECKO006, 3030GECKO07, 3030GECKO009, 3030GECKO010,', '300x300', 300, 300, NULL, NULL, '3030GECKO001, 3030GECKO002, 3030GECKO005, 3030GECKO006, 3030GECKO07, 3030GECKO009, 3030GECKO010,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('5e4ed777-78ce-5731-b5d2-6685997d126e', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
3030GECKO008, 3030GECKO011, 3030GECKO012,', '300x300', 300, 300, NULL, NULL, '3030GECKO008, 3030GECKO011, 3030GECKO012,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('8d8820db-ac4a-5b03-b6be-95a32f548b60', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
4040DASONTRA001LA, COTTOLA', '400x400', 400, 400, NULL, NULL, '4040DASONTRA001LA, COTTOLA', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('f598ce63-7a0e-5c54-9612-ea396c19e9b0', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
DTD4040HOANGSA001LA', '400x400', 400, 400, NULL, NULL, 'DTD4040HOANGSA001LA', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('350aea83-33aa-5d3c-b74f-01a2d9ee882f', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
4040GECKO005, 4040GECKO006, 4040GECKO007, 4040GECKO008, 4040GECKO009, 
4040LYSON001, 4040LYSON002, 4040LYSON003, 4040LYSON004, 4040LYSON005, 4040LYSON006, 4040LYSON007, 4040LYSON008, 4040LYSON009, 4040LYSON010, 4040LYSON011,', '400x400', 400, 400, NULL, NULL, '4040GECKO005, 4040GECKO006, 4040GECKO007, 4040GECKO008, 4040GECKO009, 
4040LYSON001, 4040LYSON002, 4040LYSON003, 4040LYSON004, 4040LYSON005, 4040LYSON006, 4040LYSON007, 4040LYSON008, 4040LYSON009, 4040LYSON010, 4040LYSON011,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa
       ', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('94842a6f-379c-5ce1-8e73-72cf296b1928', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men Porcelain wall & floor tiles mã số:
6060TRANGAN001-FP, 6060TRANGAN002-FP, 
6060TRANGAN003-FP, 6060TRANGAN004-FP, 
6060TRANGAN005-FP, 6060TRANGAN006-FP, 
6060TRANGAN007-FP, 
6060VAMCODONG001-FP, 6060VAMCODONG002-FP, 6060VAMCODONG003-FP, 6060VAMCODONG004-FP, 6060VAMCODONG005-FP, 6060VAMCODONG006-FP,
6060VAMCOTAY001, 6060VAMCOTAY002, 6060VAMCOTAY003, 6060VAMCOTAY004, 6060VAMCOTAY005, 6060STONE005-FP', '600x600', 600, 600, NULL, NULL, '6060TRANGAN001-FP, 6060TRANGAN002-FP, 
6060TRANGAN003-FP, 6060TRANGAN004-FP, 
6060TRANGAN005-FP, 6060TRANGAN006-FP, 
6060TRANGAN007-FP, 
6060VAMCODONG001-FP, 6060VAMCODONG002-FP, 6060VAMCODONG003-FP, 6060VAMCODONG004-FP, 6060VAMCODONG005-FP, 6060VAMCODONG006-FP,
6060VAMCOTAY001, 6060VAMCOTAY002, 6060VAMCOTAY003, 6060VAMCOTAY004, 6060VAMCOTAY005, 6060STONE005-FP', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẦN ĐỒNG TÂM DOTALIA. 
Địa chỉ: Số 2, Quốc Lộ 1, Xã Mỹ Yên, Tỉnh Tây Ninh', NULL),
('1a7aa778-79d6-575f-886a-d0e852bdff12', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
3060THACHDONG007-H+, 3060THACHDONG008-H+,
3060PHUQUY001, 3060PHUQUY004, 
3060SAHARA005, 3060SAHARA006, 3060SAHARA_008, 3060SAHARA009,  3060SAHARA0011, 3060SAHARA012', '300x600', 300, 600, NULL, NULL, '3060THACHDONG007-H+, 3060THACHDONG008-H+,
3060PHUQUY001, 3060PHUQUY004, 
3060SAHARA005, 3060SAHARA006, 3060SAHARA_008, 3060SAHARA009,  3060SAHARA0011, 3060SAHARA012', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('fdad9bd3-010e-5131-9880-23c6597caca6', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
3060THACHDONG001-H+, 3060THACHDONG002-H+, 3060THACHDONG003-H+, 3060THACHDONG004-H+, 3060THACHDONG005-H+, 3060THACHDONG006-H+,
3060VICTORIA001, 3060VICTORIA002, 3060VICTORIA003, 3060VICTORIA004, 3060VICTORIA005, 3060VICTORIA006, 3060VICTORIA007, 3060VICTORIA008,', '300x600', 300, 600, NULL, NULL, '3060THACHDONG001-H+, 3060THACHDONG002-H+, 3060THACHDONG003-H+, 3060THACHDONG004-H+, 3060THACHDONG005-H+, 3060THACHDONG006-H+,
3060VICTORIA001, 3060VICTORIA002, 3060VICTORIA003, 3060VICTORIA004, 3060VICTORIA005, 3060VICTORIA006, 3060VICTORIA007, 3060VICTORIA008,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('12598318-c7d0-5ac8-a7e6-4a3f4526e91a', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
2080BANYAN001-H+, 2080BANYAN002-H+, 
2080BANYAN003-H+, 2080BANYAN004-H+, 
2080BANYAN005-H+', '200x800', 200, 800, NULL, NULL, '2080BANYAN001-H+, 2080BANYAN002-H+, 
2080BANYAN003-H+, 2080BANYAN004-H+, 
2080BANYAN005-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('a7132744-9f21-5d33-a867-b347457ce54c', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
4080SAPA001-H+, 4080SAPA002-H+, 4080SAPA003-H+,
4080SAPA004-H+, 4080SAPA005-H+, 4080SAPA006-H+,', '400x800', 400, 800, NULL, NULL, '4080SAPA001-H+, 4080SAPA002-H+, 4080SAPA003-H+,
4080SAPA004-H+, 4080SAPA005-H+, 4080SAPA006-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('f04ec1dd-3dad-5b78-9c28-685a60783c09', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
4080SAPA007-H+, 4080SAPA008-H+, ', '400x800', 400, 800, NULL, NULL, '4080SAPA007-H+, 4080SAPA008-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('d7c7f1f7-e216-5b06-9d6d-bda15bf2cf9a', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
4080GECKO002, 4080GECKO003, 4080GECKO004, 4080GECKO005,', '400x800', 400, 800, NULL, NULL, '4080GECKO002, 4080GECKO003, 4080GECKO004, 4080GECKO005,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('4ebc6e0f-e847-5d75-af22-4286ac825579', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
6060BINHTHUAN002, 6060BINHTHUAN005,
6060VENUS002, 6060TAMDAO002, ', '600x600', 600, 600, NULL, NULL, '6060BINHTHUAN002, 6060BINHTHUAN005,
6060VENUS002, 6060TAMDAO002,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('9cea1a23-c48a-55f1-bf50-7310b9dc6782', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
6060PHARAON001-H+, 6060PHARAON006-H+, 
6060PHARAON007-H+, 6060PHARAON008-H+,
6060PHARAON009-H+,', '600x600', 600, 600, NULL, NULL, '6060PHARAON001-H+, 6060PHARAON006-H+, 
6060PHARAON007-H+, 6060PHARAON008-H+,
6060PHARAON009-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('c0172cbb-e42d-51e8-b69b-83b425f6a9a6', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
DTD6060CARARAS002-FP, 
6060HAIVAN003-FP, 6060HAIVAN004-FP, 
DTD6060TRUONGSON002-FP,  6060TRUONGSON003-FP, 
6060TRUONGSON004-FP, 6060TRUONGSON005-FP, ', '600x600', 600, 600, NULL, NULL, 'DTD6060CARARAS002-FP, 
6060HAIVAN003-FP, 6060HAIVAN004-FP, 
DTD6060TRUONGSON002-FP,  6060TRUONGSON003-FP, 
6060TRUONGSON004-FP, 6060TRUONGSON005-FP,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('da05c5e4-05cb-5385-a0b9-42f2b9b2d2a8', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
6060DONGVAN001-FP-H+, 6060DONGVAN002-FP-H+,
6060DONGVAN003-FP-H+, 6060DONGVAN004-FP -H+,
6060PHARAON002-H+, 6060PHARAON003-H+,
6060PHARAON010-H+, 6060PHARAON011-H+,
6060PHARAON012-H+,', '600x600', 600, 600, NULL, NULL, '6060DONGVAN001-FP-H+, 6060DONGVAN002-FP-H+,
6060DONGVAN003-FP-H+, 6060DONGVAN004-FP -H+,
6060PHARAON002-H+, 6060PHARAON003-H+,
6060PHARAON010-H+, 6060PHARAON011-H+,
6060PHARAON012-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('16bcd676-5c3f-583a-9624-cdc2045dda22', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
6060SNOW001-FP, 6060HAIVAN005-FP,
DTD6060TRUONGSON001-FP', '600x600', 600, 600, NULL, NULL, '6060SNOW001-FP, 6060HAIVAN005-FP,
DTD6060TRUONGSON001-FP', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('91f51502-41b0-534f-9604-7899a6e3d79f', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
6060DB032', '600x600', 600, 600, NULL, NULL, '6060DB032', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('ddf7a111-15c6-55a3-a4e0-e6cc55356d83', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
6060PHARAON004-H+, 6060PHARAON005-H+', '600x600', 600, 600, NULL, NULL, '6060PHARAON004-H+, 6060PHARAON005-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('ed25f116-e3c3-515e-9e57-309868b0b96e', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
 6060DB034, 6060DB038', '600x600', 600, 600, NULL, NULL, '6060DB034, 6060DB038', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('28f74d14-f906-55bf-bbb5-52f970250ed2', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
6060DONGVAN005-FP-H+, 6060DONGVAN006-FP-H+,
6060DONGVAN007-FP-H+
6060SICILY001-FP-H+, 6060SICILY002-FP-H+
6060CATANIA001-FP-H+, 6060CATANIA002-FP-H+
6060CATANIA003-FP-H+, 6060CATANIA004-FP-H+', '600x600', 600, 600, NULL, NULL, '6060DONGVAN005-FP-H+, 6060DONGVAN006-FP-H+,
6060DONGVAN007-FP-H+
6060SICILY001-FP-H+, 6060SICILY002-FP-H+
6060CATANIA001-FP-H+, 6060CATANIA002-FP-H+
6060CATANIA003-FP-H+, 6060CATANIA004-FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('46330ead-1932-51a5-b78e-02e31f81bec8', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
6060MARMOL005,', '600x600', 600, 600, NULL, NULL, '6060MARMOL005,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('88d2fa4b-f40a-5048-b026-df917322e5c1', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
6060VICTORIA001, 6060VICTORIA002, 6060VICTORIA003, 6060VICTORIA004, 6060VICTORIA005, 6060VICTORIA006, 6060VICTORIA007, 6060VICTORIA008,', '600x600', 600, 600, NULL, NULL, '6060VICTORIA001, 6060VICTORIA002, 6060VICTORIA003, 6060VICTORIA004, 6060VICTORIA005, 6060VICTORIA006, 6060VICTORIA007, 6060VICTORIA008,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('a6004f61-2fd8-538d-82ef-b41b2b6b9304', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080NAPOLEON003-H+, 8080NAPOLEON004-H+,
8080NAPOLEON007-H+
8080STONE004-FP-H+,', '800x800', 800, 800, NULL, NULL, '8080NAPOLEON003-H+, 8080NAPOLEON004-H+,
8080NAPOLEON007-H+
8080STONE004-FP-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('9ba74a71-3103-5327-a783-1283ce9490fb', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080PHARAON001-H+, 8080PHARAON003-H+,
8080PHARAON006-H+
8080NAPOLEON009-H+, 8080NAPOLEON011-H+
8080NAPOLEON014-H+
8080ROME002-H+,8080ROME003-H+, 
8080ROME004-H+
8080ROME005-H+, 8080ROME006-H+', '800x800', 800, 800, NULL, NULL, '8080PHARAON001-H+, 8080PHARAON003-H+,
8080PHARAON006-H+
8080NAPOLEON009-H+, 8080NAPOLEON011-H+
8080NAPOLEON014-H+
8080ROME002-H+,8080ROME003-H+, 
8080ROME004-H+
8080ROME005-H+, 8080ROME006-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('c22d920d-1bee-5b44-82b9-bf76efa10532', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080CARARAS001-FP-H+, 8080CARARAS002-FP-H+,
8080CARARAS003-FP-H+, 
8080DONGVAN001-FP-H+, 8080DONGVAN002-FP-H+,
8080DONGVAN003-FP-H+,
8080FANSIPAN001-FP-H+, 8080FANSIPAN002-FP-H+, 8080FANSIPAN004-FP-H+, 8080FANSIPAN006-FP-H+, 8080FANSIPAN007-FP-H+, ', '800x800', 800, 800, NULL, NULL, '8080CARARAS001-FP-H+, 8080CARARAS002-FP-H+,
8080CARARAS003-FP-H+, 
8080DONGVAN001-FP-H+, 8080DONGVAN002-FP-H+,
8080DONGVAN003-FP-H+,
8080FANSIPAN001-FP-H+, 8080FANSIPAN002-FP-H+, 8080FANSIPAN004-FP-H+, 8080FANSIPAN006-FP-H+, 8080FANSIPAN007-FP-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('7c807842-a7d8-5fb1-a0f9-2e35b5f9a5eb', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080CARARAS003-FP-H+
DTD8080FANSIPAN001-FP-H+, 
8080FANSIPAN002-FP-H+, 
8080FANSIPAN004-FP-H+, 8080FANSIPAN005-FP-H+, 8080FANSIPAN007-FP-H+
8080STONE005-FP-H+
8080BARI001-H+, 8080BARI002-H+,
8080BARI003-H+, 8080BARI004-H+
8080THUTHIEM001-FP-H+, 8080THUTHIEM002-FP-H+
DTD8080TRUONGSON001-FP-H+, 
DTD8080TRUONGSON002-FP-H+, 
8080TRUONGSON003-FP-H+
8080PHARAON002-H+, 8080PHARAON009-H+,
8080PHARAON010-H+', '800x800', 800, 800, NULL, NULL, '8080CARARAS003-FP-H+
DTD8080FANSIPAN001-FP-H+, 
8080FANSIPAN002-FP-H+, 
8080FANSIPAN004-FP-H+, 8080FANSIPAN005-FP-H+, 8080FANSIPAN007-FP-H+
8080STONE005-FP-H+
8080BARI001-H+, 8080BARI002-H+,
8080BARI003-H+, 8080BARI004-H+
8080THUTHIEM001-FP-H+, 8080THUTHIEM002-FP-H+
DTD8080TRUONGSON001-FP-H+, 
DTD8080TRUONGSON002-FP-H+, 
8080TRUONGSON003-FP-H+
8080PHARAON002-H+, 8080PHARAON009-H+,
8080PHARAON010-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('e65d6616-59ce-5691-b456-c302dbf26d63', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080DONGVAN001-FP-H+, 8080DONGVAN002-FP-H+,
8080DONGVAN003-FP-H+
8080CARARAS001-FP-H+, 8080CARARAS002-FP-H+
8080FANSIPAN006-FP-H+
8080SNOW001-FP-H+
8080STONE003-FP-H+
8080PHARAON008-H+', '800x800', 800, 800, NULL, NULL, '8080DONGVAN001-FP-H+, 8080DONGVAN002-FP-H+,
8080DONGVAN003-FP-H+
8080CARARAS001-FP-H+, 8080CARARAS002-FP-H+
8080FANSIPAN006-FP-H+
8080SNOW001-FP-H+
8080STONE003-FP-H+
8080PHARAON008-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('8d5b33e9-a800-57bf-b217-c1677b55dce5', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080DONGVAN007-FP-H+, 8080DONGVAN008-FP-H+,
8080DONGVAN009-FP-H+, 8080DONGVAN010-FP-H+,
8080CATANIA001-FP-H+, 8080CATANIA002-FP-H+
8080CATANIA003-FP-H+, 8080CATANIA004-FP-H+
8080PHARAON004-H+, 8080PHARAON005-H+', '800x800', 800, 800, NULL, NULL, '8080DONGVAN007-FP-H+, 8080DONGVAN008-FP-H+,
8080DONGVAN009-FP-H+, 8080DONGVAN010-FP-H+,
8080CATANIA001-FP-H+, 8080CATANIA002-FP-H+
8080CATANIA003-FP-H+, 8080CATANIA004-FP-H+
8080PHARAON004-H+, 8080PHARAON005-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('cbe8b0c6-d190-585b-8057-d15b0ba337f9', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
8080DB032', '800x800', 800, 800, NULL, NULL, '8080DB032', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('7cd31f59-0e8c-5e00-bc52-c0977cabb363', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080DONGVAN004-FP-H+, 8080DONGVAN005-FP-H+, 8080DONGVAN006-FP-H+', '800x800', 800, 800, NULL, NULL, '8080DONGVAN004-FP-H+, 8080DONGVAN005-FP-H+, 8080DONGVAN006-FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('972bf5ea-652c-59f7-9035-8d40862d5f75', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
8080MARMOL005, 8080DB038', '800x800', 800, 800, NULL, NULL, '8080MARMOL005, 8080DB038', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('9f8148f4-8525-5c8f-9407-0f8b8291c289', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
8080YALY003-FP-H+,
8080BANYAN001-H+, 8080BANYAN002-H+', '800x800', 800, 800, NULL, NULL, '8080YALY003-FP-H+,
8080BANYAN001-H+, 8080BANYAN002-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('4aa739f8-22af-578c-be4a-d8565b5cb186', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
8080PLATINUM001, 8080PLATINUM003, 8080PLATINUM004', '800x800', 800, 800, NULL, NULL, '8080PLATINUM001, 8080PLATINUM003, 8080PLATINUM004', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('abf7b75c-7660-59a6-be13-361623ee609f', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
100CARARAS002-FP-H+
100MOMENT001-H+, 100MOMENT002-H+, 
100MOMENT003-H+
100STONE001-FP-H+
100DONGVAN001-FP-H+, 100DONGVAN002-FP-H+,
100DONGVAN003-FP-H+, 100DONGVAN008-FP-H+', '1000x1000', 1000, 1000, NULL, NULL, '100CARARAS002-FP-H+
100MOMENT001-H+, 100MOMENT002-H+, 
100MOMENT003-H+
100STONE001-FP-H+
100DONGVAN001-FP-H+, 100DONGVAN002-FP-H+,
100DONGVAN003-FP-H+, 100DONGVAN008-FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('082730bd-8a1e-5372-b6ef-ea7e92e99647', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
100DONGVAN006-FP-H+,  100DONGVAN007-FP-H+,', '1000x1000', 1000, 1000, NULL, NULL, '100DONGVAN006-FP-H+,  100DONGVAN007-FP-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('128060ae-d44c-529c-9aae-a9bd5b62167a', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
100DONGVAN004-FP-H+,  100DONGVAN005-FP-H+,', '1000x1000', 1000, 1000, NULL, NULL, '100DONGVAN004-FP-H+,  100DONGVAN005-FP-H+,', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('d80f690c-2ffc-5c79-96bf-a2bcb6f3448c', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
100MARMOL005, 100DB038', '1000x1000', 1000, 1000, NULL, NULL, '100MARMOL005, 100DB038', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('07d775ca-0f58-5b2d-b92b-d631d1ea851b', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát không phủ men mã số:
100VICTORIA005', '1000x1000', 1000, 1000, NULL, NULL, '100VICTORIA005', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('e6f42382-2480-5845-8eb1-4254bc5ccb17', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
20120BANYAN001-H+, 20120BANYAN002-H+,   
20120BANYAN003-H+, 20120BANYAN004-H+,
20120BANYAN005-H+', '200x1200', 200, 1200, NULL, NULL, '20120BANYAN001-H+, 20120BANYAN002-H+,   
20120BANYAN003-H+, 20120BANYAN004-H+,
20120BANYAN005-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('449bd9ec-0bcd-57f0-adea-e77e35bddbad', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
60120LANGBIANG001FP-H+,60120LANGBIANG008FP-H+,
60120NILE001-H+, 60120NILE003-H+, 
60120STONE003-FP-H+
60120SNOW001-FP-H+
60120CARARAS001-FP-H+
60120TRAVERTINE001-H+, 60120TRAVERTINE002-FP-H+, 
60120TRAVERTINE003-FP-H+
60120MOMENT001-H+, 60120MOMENT002-FP-H+', '600x1200', 600, 1200, NULL, NULL, '60120LANGBIANG001FP-H+,60120LANGBIANG008FP-H+,
60120NILE001-H+, 60120NILE003-H+, 
60120STONE003-FP-H+
60120SNOW001-FP-H+
60120CARARAS001-FP-H+
60120TRAVERTINE001-H+, 60120TRAVERTINE002-FP-H+, 
60120TRAVERTINE003-FP-H+
60120MOMENT001-H+, 60120MOMENT002-FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('aeb28b3b-30c5-5fb0-8fe5-23e67b9208e7', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
60120NILE006-H+
60120LANGBIANG002FP-H+, 60120LANGBIANG003FP-H+, 
60120LANGBIANG004FP-H+', '600x1200', 600, 1200, NULL, NULL, '60120NILE006-H+
60120LANGBIANG002FP-H+, 60120LANGBIANG003FP-H+, 
60120LANGBIANG004FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('0e58e572-f3d5-5c80-89d4-3bd51fd9b83d', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
60120STONE004-FP-H+
60120LANGBIANG005FP-H+, 60120LANGBIANG006FP-H+, 
60120LANGBIANG007FP-H+', '600x1200', 600, 1200, NULL, NULL, '60120STONE004-FP-H+
60120LANGBIANG005FP-H+, 60120LANGBIANG006FP-H+, 
60120LANGBIANG007FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL),
('b2e54f09-dbdc-5b0d-a444-c4cc22b9f02e', '08', 'Gạch ốp lát', 'Đồng Tâm', 'Gạch sứ ốp lát có phủ men mã số:
60120LANGBIANG009-FP-H+', '600x1200', 600, 1200, NULL, NULL, '60120LANGBIANG009-FP-H+', 'm2', 'QCVN 16:2023/BXD; TCVN 13113:2020; 
Nhóm BIa', 'CÔNG TY CỔ PHẨN ĐỒNG TÂM MIỀN TRUNG.
Địa chỉ: Lô 3, Khu Công nghiệp Điện Nam – Điện Ngọc, phường Điện Bàn Đông, Thành phố Đà Nẵng', NULL)
ON CONFLICT DO NOTHING;
INSERT INTO public.tiling_prices VALUES
('4635ad3b-49f1-526e-954b-369f0e60b3df', 'b648d64c-2d1d-5336-8012-63d559826769', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 227778, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 12, 'L'),
('5198bd8b-9369-580a-8415-b5b4298cac54', 'b648d64c-2d1d-5336-8012-63d559826769', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 227778, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 12, 'M'),
('1f91e71c-72d9-5159-b2d0-6bc580f9954e', 'b648d64c-2d1d-5336-8012-63d559826769', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 227778, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 12, 'N'),
('6b44dd04-8b70-58ac-bd88-75705cdfb880', '54d29924-e89b-536d-a878-5350a9a4b837', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 227778, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 13, 'L'),
('c0d0123a-4942-58c4-b0c7-0960f01c7037', '54d29924-e89b-536d-a878-5350a9a4b837', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 227778, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 13, 'M'),
('a83e76be-c82e-5720-811e-d55d7b5e0eda', '54d29924-e89b-536d-a878-5350a9a4b837', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 227778, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 13, 'N'),
('57502bac-c07e-5471-b9e4-0910934a9717', 'c5a6c1b7-828d-53ef-8a61-fdd4cdf376b0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 276852, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 14, 'L'),
('0f43d34c-b88a-59da-bab5-4827c6b42f9d', 'c5a6c1b7-828d-53ef-8a61-fdd4cdf376b0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 276852, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 14, 'M'),
('9101868b-f6a9-5a72-b20f-66a8d50568fb', 'c5a6c1b7-828d-53ef-8a61-fdd4cdf376b0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 276852, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 14, 'N'),
('c789a09f-45ea-5ebe-97c6-d43e81225092', '6bb8ca9c-0250-5c0b-8d09-f288c1d29d36', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 276852, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 15, 'L'),
('e8c0be91-7675-5911-983d-1556a4f6cf41', '6bb8ca9c-0250-5c0b-8d09-f288c1d29d36', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 276852, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 15, 'M'),
('615159d5-20f3-59f7-ba8c-c4a0e8e4a2d7', '6bb8ca9c-0250-5c0b-8d09-f288c1d29d36', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 276852, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 15, 'N'),
('5efca818-2fe1-5a6b-92c2-e6e016eedb7c', '148ca762-77e9-5f97-b06b-a8b5f260feda', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 304630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 16, 'L'),
('0223a0f5-1161-5902-a73f-d96f45d04937', '148ca762-77e9-5f97-b06b-a8b5f260feda', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 304630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 16, 'M'),
('192a478c-7b6f-5dfb-ae2e-b9241f4493b8', '148ca762-77e9-5f97-b06b-a8b5f260feda', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 304630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 16, 'N'),
('e01096a1-63ba-5f1c-a8fb-fce66f893d6f', 'f6e2673a-8a84-5144-a8e5-ce70fb1274c1', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 406481, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 17, 'L'),
('16572d0b-16f7-59ce-a4a4-4920f33d8788', 'f6e2673a-8a84-5144-a8e5-ce70fb1274c1', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 406481, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 17, 'M'),
('9f8de714-bac9-517a-9938-eadf61fbf50b', 'f6e2673a-8a84-5144-a8e5-ce70fb1274c1', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 406481, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 17, 'N'),
('a97710b4-cd82-5d7f-9715-1acf14519d23', 'aec2c077-bc49-5b91-b34c-c01601253cf2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 313889, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 18, 'L'),
('5daf718b-0b6c-5fad-96aa-2a0b064b1b09', 'aec2c077-bc49-5b91-b34c-c01601253cf2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 313889, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 18, 'M'),
('766833ea-69e7-5ed4-8bc2-3a6d76cb54fd', 'aec2c077-bc49-5b91-b34c-c01601253cf2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 313889, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 18, 'N'),
('24f54e41-e2fb-5bda-9753-52c8dbdc9104', '63e39269-2f8a-5931-89b3-1e180d4db9ac', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 313889, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 19, 'L'),
('95aebec4-35f1-5f13-994d-23a50f3f8cbb', '63e39269-2f8a-5931-89b3-1e180d4db9ac', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 313889, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 19, 'M'),
('df835a55-c184-56b6-ba84-d8c1645a1c6d', '63e39269-2f8a-5931-89b3-1e180d4db9ac', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 313889, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 19, 'N'),
('1afd0885-6c69-5551-b88f-775be72e892f', '71d9d800-a6da-5a50-a9aa-373c814143e0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 218519, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 20, 'L'),
('9141f1b6-a0fe-5461-860f-e3024e85910f', '71d9d800-a6da-5a50-a9aa-373c814143e0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 218519, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 20, 'M'),
('83f1aa7b-e37e-551f-8b67-3f23225db610', '71d9d800-a6da-5a50-a9aa-373c814143e0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 218519, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 20, 'N'),
('cc798377-0949-5649-8a7b-a009a1123b3f', '76772925-d5e8-58ed-abaf-b20fbc278388', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 218519, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 21, 'L'),
('86a4f4a9-c22a-5036-9cb8-7fe5df8993a9', '76772925-d5e8-58ed-abaf-b20fbc278388', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 218519, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 21, 'M'),
('b13203fd-e8a7-5b9c-9acf-f1a3a86d2b4b', '76772925-d5e8-58ed-abaf-b20fbc278388', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 218519, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 21, 'N'),
('e1ee5f10-7ad3-52f5-aba3-d2c846c3d071', 'b04095c6-512b-5ab0-895c-218f4485c6c7', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 267593, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 22, 'L'),
('f693de15-657d-53ae-9ce6-52990293a7ac', 'b04095c6-512b-5ab0-895c-218f4485c6c7', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 267593, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 22, 'M'),
('0bf31d82-9462-53a8-90b8-f7c020cf7b8c', 'b04095c6-512b-5ab0-895c-218f4485c6c7', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 267593, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 22, 'N'),
('f1dff6d0-9bad-55fa-b408-353e2549d271', '0470713e-19b0-597e-9864-c09239e197d2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 267593, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 23, 'L'),
('00b7f118-9feb-5efe-9577-743c0163184a', '0470713e-19b0-597e-9864-c09239e197d2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 267593, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 23, 'M'),
('a5b94531-a4c1-5459-93eb-05c8498298b2', '0470713e-19b0-597e-9864-c09239e197d2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 267593, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 23, 'N'),
('19536cb5-3d5e-5c70-be31-c9f0769aebc8', 'ed18bc49-2715-57b2-a687-76b5c8b873f2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 304630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 24, 'L'),
('c1ffbb53-f1fd-5615-9ed3-41b66a8d3847', 'ed18bc49-2715-57b2-a687-76b5c8b873f2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 304630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 24, 'M'),
('cf3f555d-4ae4-5207-9cfd-044e40a7e1a1', 'ed18bc49-2715-57b2-a687-76b5c8b873f2', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 304630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 24, 'N'),
('502bd11f-3318-5d85-94d3-647463386bc7', '4b879378-f134-5dab-bb02-e7de1eb5a24e', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 369444, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 25, 'L'),
('29995968-0304-5e1c-bceb-bb4a4f8665b0', '4b879378-f134-5dab-bb02-e7de1eb5a24e', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 369444, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 25, 'M'),
('330b587e-3a40-5298-ae25-2567e845d71f', '4b879378-f134-5dab-bb02-e7de1eb5a24e', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 369444, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 25, 'N'),
('fee9d5eb-603b-597b-9f4d-e6d1e1d049d1', '3d117b52-8df7-5b22-a4f0-5e62e7b8d917', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 369444, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 26, 'L'),
('65936d56-10d4-5b5a-849b-45062b8f5cb5', '3d117b52-8df7-5b22-a4f0-5e62e7b8d917', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 369444, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 26, 'M'),
('ea01c193-5930-5bc0-a31d-ab4009fb2b15', '3d117b52-8df7-5b22-a4f0-5e62e7b8d917', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 369444, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 26, 'N'),
('29fe56dc-e9b2-586e-86f8-943dfcd9002a', 'be8b2014-b82b-51bf-9ec6-8081a6c9f482', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 398148, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 27, 'L'),
('7dd29f81-2769-5d2b-bdd4-c485984de5f4', 'be8b2014-b82b-51bf-9ec6-8081a6c9f482', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 398148, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 27, 'M'),
('b90c8ae3-bac1-5cc6-bed0-80042c2a19a8', 'be8b2014-b82b-51bf-9ec6-8081a6c9f482', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 398148, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 27, 'N'),
('d3826373-5ad7-58de-8db3-a8e28bea93c1', '5ec514d9-f578-508d-8734-d777c083ef33', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 398148, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 28, 'L'),
('688ba9c2-b902-5476-8020-dcd0d0fb9f8b', '5ec514d9-f578-508d-8734-d777c083ef33', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 398148, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 28, 'M'),
('05f9e36a-3d7d-54f2-a90e-69f2179c9ced', '5ec514d9-f578-508d-8734-d777c083ef33', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 398148, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 28, 'N'),
('9f477d1f-b8a9-5ca2-85b5-aea8d000f7b6', 'ecfd9325-d441-52ad-b8ca-d73a9d06a51a', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 434259, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 29, 'L'),
('5bbdf58d-df01-5cb4-bd5f-6df0ec1f6c52', 'ecfd9325-d441-52ad-b8ca-d73a9d06a51a', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 434259, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 29, 'M'),
('261a0a36-b813-599f-b1d4-1f4d2864aa55', 'ecfd9325-d441-52ad-b8ca-d73a9d06a51a', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 434259, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 29, 'N'),
('02b48e62-63c0-576d-b0b6-c36b21504837', '3e3e9943-3980-582a-bac1-70973b63980b', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 434259, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 30, 'L'),
('9d353c3b-97a5-5d47-a470-f84a26c96c39', '3e3e9943-3980-582a-bac1-70973b63980b', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 434259, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 30, 'M'),
('dd712b19-f7c9-5d61-a78e-56b015bd1479', '3e3e9943-3980-582a-bac1-70973b63980b', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 434259, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 30, 'N'),
('69bb558c-e231-5827-91fa-eae15dddd1a4', 'ce3820e7-4be1-5a5c-bc4d-5068536ab024', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 332407, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 31, 'L'),
('35958019-c01c-5918-9df5-978b69c9f631', 'ce3820e7-4be1-5a5c-bc4d-5068536ab024', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 332407, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 31, 'M'),
('bd570e12-4718-5bfc-a383-c84ebf9d174f', 'ce3820e7-4be1-5a5c-bc4d-5068536ab024', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 332407, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 31, 'N'),
('4a02fb61-609b-5893-afa3-535e1d76fe43', 'c4eb9139-59ba-55ed-b761-6ff8fe8961e3', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 379630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 32, 'L'),
('4f95c526-94f8-56f0-b841-a172106c6410', 'c4eb9139-59ba-55ed-b761-6ff8fe8961e3', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 379630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 32, 'M'),
('f25d0179-d1b6-53f3-ba68-136c138308c4', 'c4eb9139-59ba-55ed-b761-6ff8fe8961e3', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 379630, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 32, 'N'),
('4743ec19-9ca6-5789-98ea-fd3e117558d5', 'd87f9668-deda-59a1-a9ea-b552ab7110d0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 332407, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 33, 'L'),
('dff94c63-abbc-5a66-997b-2d0a23562415', 'd87f9668-deda-59a1-a9ea-b552ab7110d0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 332407, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 33, 'M'),
('d9c216ff-1f39-5c7a-b519-fbaa8a17111c', 'd87f9668-deda-59a1-a9ea-b552ab7110d0', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 332407, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 33, 'N'),
('8af74ba9-a108-51eb-84a5-27f52d0137bd', 'e94f386b-719a-5482-b1d0-2da7b8e58ca6', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'TP.HCM', 397222, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 34, 'L'),
('b43e6bcd-9dd4-530b-b650-2bd70c0b8aed', 'e94f386b-719a-5482-b1d0-2da7b8e58ca6', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Bình Dương', 397222, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 34, 'M'),
('15ab581e-b61f-5272-bd00-03a0cd64e5f4', 'e94f386b-719a-5482-b1d0-2da7b8e58ca6', 'e7bdfdaf-1f2e-5d7b-9efe-f2268dd86305', 'Vũng Tàu', 397222, NULL, 0, '2026-01-01', '2026-12-31', '- Giá sản phẩm là giá chưa trừ hết chiết khấu sản lượng tháng.
- Giá bán bao gồm vận chuyển khu vực: 
+ Nội thành  Tp.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ) (số lượng > 50m2)
+ Ngoại thành Tp.HCM (Những quận thuộc tỉnh Bình Dương và tỉnh Bà Rịa Vũng Tàu trước sáp nhập + huyện Nhà Bè, Cần Giờ) (số lượng > 300m2) + giao ra chành trong khu vực nội thành Tp.HCM (số lượng < 300m2)', 'Đối với khu vực nội thành TP.HCM (Những quận, huyện thuộc Tp.HCM trước sáp nhập trừ huyện Nhà Bè, Cần Giờ)
Vận chuyển: Do Bên Bán chịu trách nhiệm (số lượng > 50m2) với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình.
Bốc xếp: Do bên Bán chịu 2 đầu đối với trường hợp xe giao hàng vào được công trình, bán kính xuống hàng không quá 10 (mười) mét (không bốc hàng lên tầng, tam cấp, bậc cấp, xuống tầng hầm hoặc các vị trí gây trở ngại trong việc khuân vác hàng…) tính từ chỗ đậu xe hàng. Nếu có trở ngại trong việc bốc dỡ hàng hóa, bên Mua có trách nhiệm cho người hỗ trợ bốc dỡ hàng trên phương tiện vận chuyển của bên Bán
Đối với khu vực ngoại thành Tp.HCM (Những quận, thành phố thuộc tỉnh Bình Dương và tỉnh BRVT trước sáp nhập + huyện Nhà Bè + Cần Giờ)
- Số lượng > 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm với điều kiện cầu đường vào đường đến chân công trình không cấm xe tải, không vận tải đường sông, không qua ghe tàu, thuyền. Trường hợp cầu đường vào đến công trình cấm tải, Bên Mua chịu trách nhiệm vận chuyển từ điểm đường cấm tải đến chân công trình
   + Bốc xếp: Do Bên Mua chịu trách nhiệm bốc hàng từ phương tiện vận tải của Bên Bán xuống chân công trình.
- Số lượng < 300m2:
   + Vận chuyển: Do Bên Bán chịu trách nhiệm vận chuyển tới chành do Bên Mua chỉ định trong khu vực nội thành thành phố Hồ Chí Minh (gồm những quận thuộc Tp.HCM trước sáp nhập ngoại trừ Nhà Bè, Cần Giờ)
   + Bốc xếp: Do Bên Bán chịu trách nhiệm bốc hàng xuống nơi hạ hàng tại chành.', NULL, 'Sheet1', 34, 'N'),
('bedcfe0d-d335-5059-9df1-10d7f948b299', '597c10b0-57a5-5643-95a6-ab8f5d317545', '89858061-2662-5272-b489-48664493a223', 'TP.HCM', 581000, NULL, 0, '2026-01-01', NULL, 'Thỏa thuận theo hợp đồng', 'Vận chuyển đến chân công trình.', NULL, 'Sheet1', 13, 'L'),
('9cdb585b-9f67-57fa-b90b-6932cdd08f4d', '5301639d-0a1b-5cef-850f-8b49277663fc', '89858061-2662-5272-b489-48664493a223', 'TP.HCM', 636000, NULL, 0, '2026-01-01', NULL, 'Thỏa thuận theo hợp đồng', 'Vận chuyển đến chân công trình.', NULL, 'Sheet1', 14, 'L'),
('fa1fc4ed-d27a-5f08-9643-516a0a4d2093', 'fa129dd6-85a7-574e-a2ef-5799ec10bdf0', '89858061-2662-5272-b489-48664493a223', 'TP.HCM', 605000, NULL, 0, '2026-01-01', NULL, 'Thỏa thuận theo hợp đồng', 'Vận chuyển đến chân công trình.', NULL, 'Sheet1', 15, 'L'),
('a0bf2dd0-1506-527e-9633-744fe587baae', 'd8796655-b6bc-51e7-bc54-8f3399d7ecfe', '89858061-2662-5272-b489-48664493a223', 'TP.HCM', 659000, NULL, 0, '2026-01-01', NULL, 'Thỏa thuận theo hợp đồng', 'Vận chuyển đến chân công trình.', NULL, 'Sheet1', 16, 'L'),
('06042c0b-3617-5204-9262-42cfa4dd833a', '2429512b-a778-5293-b92e-238ac195e754', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 200000, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 13, 'L'),
('76db867d-87b7-505e-8a50-be097aba67d1', 'b7a1763c-5f46-5c10-a160-9bd4a497ab91', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 231851.85185185182, NULL, 0.00014171337056852502, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 14, 'L'),
('72fbf49b-8076-5821-a685-7e0b1589bc65', '84d9ecee-c9db-52f7-a15e-4bdb4fe26982', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 268240.74074074073, NULL, 0.00022276276373318752, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 15, 'L'),
('b5d6a07c-1c5d-5617-adfd-92d77a68b541', '73538c02-150e-55f4-8714-70b717c201fa', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 210092.59259259258, NULL, 0.0003980429057449156, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 16, 'L'),
('f98fe822-cf36-50bb-a6cb-e3492ffdd34c', '5e4ed777-78ce-5731-b5d2-6685997d126e', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 230925.9259259259, NULL, 7.330128286856684e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 17, 'L'),
('5a6dc395-c231-5801-a157-bb255887b6c9', '8d8820db-ac4a-5b03-b6be-95a32f548b60', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 196296.2962962963, NULL, 0.0004245197631976066, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 18, 'L'),
('85c7a12a-be2d-5aa4-aa68-5ea6d055cc95', 'f598ce63-7a0e-5c54-9612-ea396c19e9b0', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 217592.59259259258, NULL, 0.0003383271925329924, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 19, 'L'),
('78858e2c-b989-58cf-aa38-096214eb1747', '350aea83-33aa-5d3c-b74f-01a2d9ee882f', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 223703.70370370368, NULL, 0.0001327990902102118, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 20, 'L'),
('7c6639ba-569f-5d6c-98d3-6f3a6527dd0b', '94842a6f-379c-5ce1-8e73-72cf296b1928', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 220092.59259259258, NULL, 0.00036176313487195743, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 21, 'L'),
('3c1a41b5-e676-536e-b1af-7594a3efb1e3', '1a7aa778-79d6-575f-886a-d0e852bdff12', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 250000, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 22, 'L'),
('bb748e78-b3de-57bd-9cf8-c7ff2285c37d', 'fdad9bd3-010e-5131-9880-23c6597caca6', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 359444.44444444444, NULL, 4.575170672412271e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 23, 'L'),
('5cfbe0ae-f3b7-5e8b-b4ad-78002974fe41', '12598318-c7d0-5ac8-a7e6-4a3f4526e91a', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 379074.07407407404, NULL, 0.00019544610573626357, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 24, 'L'),
('e42f3d55-f6bc-5676-b92d-bf45f7f59a9b', 'a7132744-9f21-5d33-a867-b347457ce54c', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 313888.8888888889, NULL, -0.0001850984755742977, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 25, 'L'),
('377e11ff-5561-5164-90b1-5541a61aeb1f', 'f04ec1dd-3dad-5b78-9c28-685a60783c09', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 327777.77777777775, NULL, 0.0002648158715916882, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 26, 'L'),
('1d86525b-e4d2-5c8a-85f4-1e21d8d9bd33', 'd7c7f1f7-e216-5b06-9d6d-bda15bf2cf9a', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 328148.14814814815, NULL, 7.054673721339731e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 27, 'L'),
('e519be8c-52a9-50c4-bd48-a5f0c921b454', '4ebc6e0f-e847-5d75-af22-4286ac825579', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 233333, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 28, 'L'),
('796d0c27-c2bd-523a-ae62-0daca914f2cc', '9cea1a23-c48a-55f1-bf50-7310b9dc6782', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 247222, NULL, 0.0002548966454792259, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 29, 'L'),
('d1dfb4f6-ec47-5533-9475-d1b7e9325dab', 'c0172cbb-e42d-51e8-b69b-83b425f6a9a6', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 257777.77777777775, NULL, 4.9571422721284534e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 30, 'L'),
('269cd3b1-ba80-5bca-aba6-4c9a26c2ffcb', 'da05c5e4-05cb-5385-a0b9-42f2b9b2d2a8', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 275648.14814814815, NULL, 6.221414916372248e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 31, 'L'),
('2c3b61b2-a535-5586-931c-05f18e577043', '16bcd676-5c3f-583a-9624-cdc2045dda22', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 285555.55555555556, NULL, 4.397080494202983e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 32, 'L'),
('25513eec-553d-5ad1-92d6-533f93eb5c7f', '91f51502-41b0-534f-9604-7899a6e3d79f', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 288888.8888888889, NULL, -3.846152367312225e-07, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 33, 'L'),
('c0f3691d-ec22-5b9d-a9d3-068d522c0f94', 'ddf7a111-15c6-55a3-a4e0-e6cc55356d83', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 303240.74074074073, NULL, 0.000279528496024258, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 34, 'L'),
('5fc929b0-19a9-5d27-9560-1488f397cc10', 'ed25f116-e3c3-515e-9e57-309868b0b96e', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 308333.3333333333, NULL, 1.081082249755721e-06, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 35, 'L'),
('9de9a7c9-99cf-55c6-ae34-8a2923bf2a7c', '28f74d14-f906-55bf-bbb5-52f970250ed2', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 309166.6666666666, NULL, 0.00024480384956736967, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 36, 'L'),
('432a6b91-3dd2-53b1-8d51-d17a2e643ec5', '46330ead-1932-51a5-b78e-02e31f81bec8', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 327777.77777777775, NULL, -6.779656421361174e-07, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 37, 'L'),
('f0ab8f69-61b5-5ddc-bc85-1eed31490a3f', '88d2fa4b-f40a-5048-b026-df917322e5c1', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 368333.3333333333, NULL, 6.878301132018292e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 38, 'L'),
('7f57db0e-a237-5772-825b-36fc4dc9006b', 'a6004f61-2fd8-538d-82ef-b41b2b6b9304', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 314074.07407407404, NULL, 3.526067723368844e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 39, 'L'),
('662670b9-1d10-5ad0-b203-a0d04d822688', '9ba74a71-3103-5327-a783-1283ce9490fb', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 314110, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 40, 'L'),
('c8c8a7b3-2bf9-519c-97d1-0a22f41d5d85', 'c22d920d-1bee-5b44-82b9-bf76efa10532', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 328703.7037037037, NULL, -0.04600512631160857, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 41, 'L'),
('3ea84df0-4668-55d7-8e2a-12505475d545', '7c807842-a7d8-5fb1-a0f9-2e35b5f9a5eb', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 344629.6296296296, NULL, 0.00021659714596974623, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 42, 'L'),
('bee49265-9858-5016-ba9a-8a4b2c64508f', 'e65d6616-59ce-5691-b456-c302dbf26d63', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 359444.44444444444, NULL, 0.0432135491995311, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 43, 'L'),
('6813bd24-48cf-51ed-8ea3-e5429f309c8d', '8d5b33e9-a800-57bf-b217-c1677b55dce5', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 396388.8888888889, NULL, 0.025946746821362436, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 44, 'L'),
('21f35872-395b-5999-abc1-b5d4fda70d04', 'cbe8b0c6-d190-585b-8057-d15b0ba337f9', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 414814.8148148148, NULL, 0.048955797283672664, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 45, 'L'),
('ed4556bc-655d-58a4-9ef3-71cc764215ef', '7cd31f59-0e8c-5e00-bc52-c0977cabb363', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 429074.07407407404, NULL, 4.833860224027418e-06, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 46, 'L'),
('d67c932f-aa59-53b3-aee9-833ce977be0b', '972bf5ea-652c-59f7-9035-8d40862d5f75', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 431759.2592592592, NULL, 8.398732349032095e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 47, 'L'),
('b4ebde78-acfd-5ab1-a319-22a0814633d5', '9f8148f4-8525-5c8f-9407-0f8b8291c289', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 450000, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 48, 'L'),
('7d84fc4d-8266-54ba-ad9b-523022ed8c0a', '4aa739f8-22af-578c-be4a-d8565b5cb186', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 600000, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 49, 'L'),
('098ea7df-88e0-566d-9fcc-ade091f6a927', 'abf7b75c-7660-59a6-be13-361623ee609f', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 476851.8518518518, NULL, 0.06461770549788416, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 50, 'L'),
('47f92d61-8809-5cab-aca1-c2c61cb4c219', '082730bd-8a1e-5372-b6ef-ea7e92e99647', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 502314.8148148148, NULL, 8.325116981158425e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 51, 'L'),
('1908912c-7377-5991-8fbf-11d2380d6b72', '128060ae-d44c-529c-9aae-a9bd5b62167a', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 557870.3703703703, NULL, 9.38843321125096e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 52, 'L'),
('b439a01d-3e8d-5398-ab04-122a3d5cf48f', 'd80f690c-2ffc-5c79-96bf-a2bcb6f3448c', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 601852, NULL, 0.050686256367642075, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 53, 'L'),
('3b01b6d9-6a8f-5195-9b26-c4a91fc1727a', '07d775ca-0f58-5b2d-b92b-d631d1ea851b', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 660000, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 54, 'L'),
('cf02f3a3-02c5-5a45-aea9-0f88363a4618', 'e6f42382-2480-5845-8eb1-4254bc5ccb17', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 546296.2962962963, NULL, 3.8984570584947114e-05, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 55, 'L'),
('04f5a173-ec75-52d7-8171-a7d183c56d83', '449bd9ec-0bcd-57f0-adea-e77e35bddbad', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 537037.037037037, NULL, -0.19444484722202093, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 56, 'L'),
('0e14b7b2-69b5-5990-8b5d-0e54c964661a', 'aeb28b3b-30c5-5fb0-8fe5-23e67b9208e7', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 666667, NULL, 0, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 57, 'L'),
('a1ef1a40-9880-57a6-8473-2fb7c840ea31', '0e58e572-f3d5-5c80-89d4-3bd51fd9b83d', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 916666.6666666666, NULL, -0.17499991749999178, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 58, 'L'),
('c1face64-3403-5e8b-90ff-06f7fe2c3b3e', 'b2e54f09-dbdc-5b0d-a444-c4cc22b9f02e', '64086111-8482-587b-a383-643304ab8f3f', 'TP.HCM', 1111111.111111111, NULL, 1.0000000990686873e-07, '2026-03-01', '2026-12-31', NULL, 'Vận chuyển đến chân công trình.', 'Giá áp dụng cho tất cả các khu vực trên địa bàn HCM', 'Sheet1', 59, 'L')
ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS tiling_products_lookup ON public.tiling_products(brand, dimension_1_mm, dimension_2_mm);
CREATE INDEX IF NOT EXISTS tiling_prices_lookup ON public.tiling_prices(product_id,region,effective_date);
CREATE OR REPLACE VIEW public.v_tiling_price_database WITH (security_invoker=true) AS
SELECT p.*, r.price_id,r.source_id,r.region,r.price_ex_vat_vnd,r.price_inc_vat_vnd,r.change_ratio,r.effective_date,r.effective_end,r.commercial_terms,r.transport,r.notes,r.source_sheet,r.source_row,r.source_price_column,s.source_filename,s.data_status,s.document_date,s.effective_terms_raw
FROM public.tiling_products p JOIN public.tiling_prices r USING(product_id) JOIN public.tiling_sources s USING(source_id);
CREATE OR REPLACE VIEW public.v_tiling_price_per_m2 WITH (security_invoker=true) AS SELECT * FROM public.v_tiling_price_database WHERE unit='m2';
ALTER TABLE public.tiling_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tiling_sources FROM anon, authenticated;
GRANT SELECT ON public.tiling_sources TO authenticated;
GRANT ALL ON public.tiling_sources TO service_role;
DROP POLICY IF EXISTS tiling_sources_authenticated_read ON public.tiling_sources;
CREATE POLICY tiling_sources_authenticated_read ON public.tiling_sources FOR SELECT TO authenticated USING (true);
ALTER TABLE public.tiling_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tiling_products FROM anon, authenticated;
GRANT SELECT ON public.tiling_products TO authenticated;
GRANT ALL ON public.tiling_products TO service_role;
DROP POLICY IF EXISTS tiling_products_authenticated_read ON public.tiling_products;
CREATE POLICY tiling_products_authenticated_read ON public.tiling_products FOR SELECT TO authenticated USING (true);
ALTER TABLE public.tiling_prices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tiling_prices FROM anon, authenticated;
GRANT SELECT ON public.tiling_prices TO authenticated;
GRANT ALL ON public.tiling_prices TO service_role;
DROP POLICY IF EXISTS tiling_prices_authenticated_read ON public.tiling_prices;
CREATE POLICY tiling_prices_authenticated_read ON public.tiling_prices FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.v_tiling_price_database FROM anon, authenticated;
GRANT SELECT ON public.v_tiling_price_database TO authenticated, service_role;
REVOKE ALL ON public.v_tiling_price_per_m2 FROM anon, authenticated;
GRANT SELECT ON public.v_tiling_price_per_m2 TO authenticated, service_role;
COMMIT;
SELECT (SELECT count(*) FROM public.tiling_sources) AS sources, (SELECT count(*) FROM public.tiling_products) AS products, (SELECT count(*) FROM public.tiling_prices) AS prices;
