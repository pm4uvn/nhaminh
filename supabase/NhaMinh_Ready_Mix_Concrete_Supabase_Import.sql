-- NHÀ MÌNH | 14. BÊ TÔNG THƯƠNG PHẨM
BEGIN;
CREATE TABLE IF NOT EXISTS public.ready_mix_sources (source_id uuid PRIMARY KEY, source_filename text NOT NULL, file_sha256 text NOT NULL, supplier text NOT NULL, document_number text, document_date date, effective_start date, effective_end date, effective_terms_raw text, data_status text NOT NULL, notes text);
CREATE TABLE IF NOT EXISTS public.ready_mix_products (product_id uuid PRIMARY KEY, category_code text NOT NULL DEFAULT '14', brand text NOT NULL, product_name text NOT NULL, product_family text NOT NULL DEFAULT 'Bê tông thương phẩm', grade text NOT NULL, grade_number integer NOT NULL, slump_mm integer, slump_tolerance_mm integer, strength_age_days integer, technical_standard text, specification text, manufacturer text, origin text, unit text NOT NULL DEFAULT 'm3');
CREATE TABLE IF NOT EXISTS public.ready_mix_prices (price_id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES public.ready_mix_products, source_id uuid NOT NULL REFERENCES public.ready_mix_sources, price_ex_vat_vnd numeric NOT NULL CHECK(price_ex_vat_vnd>=0), price_inc_vat_vnd numeric, region text, delivery_terms text, commercial_terms text, notes text, effective_date date, effective_end date, change_ratio_raw numeric, transport_radius_km integer, source_sheet text NOT NULL, source_row integer NOT NULL, source_price_column text NOT NULL, source_auxiliary jsonb NOT NULL DEFAULT '{}'::jsonb);
CREATE TABLE IF NOT EXISTS public.ready_mix_delivery_surcharges (rate_id uuid PRIMARY KEY, source_id uuid NOT NULL REFERENCES public.ready_mix_sources, delivery_area text NOT NULL, surcharge_ex_vat_vnd_per_m3 numeric NOT NULL CHECK(surcharge_ex_vat_vnd_per_m3>=0), effective_date date, source_cell text, notes text);
INSERT INTO public.ready_mix_sources (source_id,source_filename,file_sha256,supplier,document_number,document_date,effective_start,effective_end,effective_terms_raw,data_status,notes) VALUES
('40133a53-5b69-5757-9172-c4b031460567','Mẫu bảng giá TT 14-2023-BXD-Đính kèm CV gửi DN (1).xlsx','13ff7dffec46b4fa80c09400ff92199a7de86169160c32b261cb2cbd78340224','Việt Hàn','VHC/GBT/01/2026','2026-01-05','2026-01-05','2026-12-31','Mức giá kê khai này thực hiện từ ngày 05/01/2026 đến khi có thông báo mới (hoặc đến ngày 31/12/2026).','supplier_declared_unverified','0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.'),
('5ac5b0b0-d2b1-589b-9f15-53d8d5862384','giá liên sở tháng 26-3 -2026.xlsx','ffed601943ce62b19a68a4d1eb0ea09e0255036df70bc0e4596fc38862e24b51','HODECO','02/BTHODECO/03/2026','2026-03-18','2026-03-26',NULL,'Mức giá kê khai này thực hiện từ ngày 26/03/2026 đến khi có thông báo mới.','supplier_declared_unverified','NY và GVLCB trùng giá; Sheet1 khác giá và không có tiêu đề cột; BT có mốc 2025 không nhất quán. Chỉ nhập giá chính NY, giữ số liệu phụ để đối chiếu.')
ON CONFLICT DO NOTHING;
INSERT INTO public.ready_mix_products (product_id,brand,product_name,grade,grade_number,slump_mm,slump_tolerance_mm,strength_age_days,technical_standard,specification,manufacturer,origin) VALUES
('05b184c2-1bc3-56f7-b02e-7be4650f8641','Việt Hàn','Bê Tông Trộn Sẳn M100','M100',100,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M100','Bê tông Việt Hàn','Việt Nam'),
('196df765-bb19-567a-8f0b-bd9614278a06','Việt Hàn','Bê Tông Trộn Sẳn M150','M150',150,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M150','Bê tông Việt Hàn','Việt Nam'),
('a1024dda-7619-5358-8352-b28d95f8713e','Việt Hàn','Bê Tông Trộn Sẳn M200','M200',200,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M200','Bê tông Việt Hàn','Việt Nam'),
('5dfb3e01-1083-519b-9c3d-242388aae225','Việt Hàn','Bê Tông Trộn Sẳn M250','M250',250,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M250','Bê tông Việt Hàn','Việt Nam'),
('90c2f04d-efbc-5980-9989-136f908f2baf','Việt Hàn','Bê Tông Trộn Sẳn M300','M300',300,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M300','Bê tông Việt Hàn','Việt Nam'),
('6434fe62-6340-597c-a5a2-9dcdcee12481','Việt Hàn','Bê Tông Trộn Sẳn M350','M350',350,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M350','Bê tông Việt Hàn','Việt Nam'),
('a2bdaab8-d2f3-5fb8-815f-b84c234e7865','Việt Hàn','Bê Tông Trộn Sẳn M400','M400',400,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M400','Bê tông Việt Hàn','Việt Nam'),
('17ed74b4-b952-5dfe-bee1-9dcfe1d21062','Việt Hàn','Bê Tông Trộn Sẳn M450','M450',450,100,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M450','Bê tông Việt Hàn','Việt Nam'),
('cc9269ca-00a5-5475-b61c-ca21f919d020','Việt Hàn','Bê Tông Trộn Sẳn M500','M500',500,120,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M500','Bê tông Việt Hàn','Việt Nam'),
('81780fde-643a-545c-871a-9f43a2195e3e','Việt Hàn','Bê Tông Trộn Sẳn M600','M600',600,160,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M600','Bê tông Việt Hàn','Việt Nam'),
('2653e56b-bda9-5ab1-934e-af731a22bbd5','Việt Hàn','Bê Tông Trộn Sẳn M700','M700',700,180,20,28,'Theo TCVN 5574:2018','Bê Tông Trộn Sẳn M700','Bê tông Việt Hàn','Việt Nam'),
('432ff2da-4a00-597a-a6b6-7566b41f7ed6','HODECO','Bê tông trộn sẵn M100','M100',100,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('3b20de34-32aa-57ac-9804-d7b0d7362973','HODECO','Bê tông trộn sẵn M150','M150',150,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('788fa840-f874-5cf7-b9c1-9fff566a93bb','HODECO','Bê tông trộn sẵn M200','M200',200,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('cb26d124-3076-505c-b2bf-379c11230a64','HODECO','Bê tông trộn sẵn M250','M250',250,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('4c5b515d-81c5-5eeb-a72e-7cc83a575e69','HODECO','Bê tông trộn sẵn M300','M300',300,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('ca7fcb6d-f2dd-574a-97a6-1fc4a97ad900','HODECO','Bê tông trộn sẵn M350','M350',350,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('b535f069-ba2e-5ab8-8f08-36feee23713c','HODECO','Bê tông trộn sẵn M400','M400',400,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('0232cdf7-ee19-5f66-a0b5-8936bacab596','HODECO','Bê tông trộn sẵn M450','M450',450,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('afbcfd19-56ee-5f8e-a92a-9f1a63b42de8','HODECO','Bê tông trộn sẵn M500','M500',500,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('69940d45-3ea3-5218-a8b6-ef3162a909d9','HODECO','Bê tông trộn sẵn M550','M550',550,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam'),
('aff804ab-952f-5b91-b15a-e5fa77a69c3b','HODECO','Bê tông trộn sẵn M600','M600',600,100,20,28,'TCVN 9340:2012','R28, Độ sụt S100±20mm','Công ty CP Bê Tông và Xây Lắp HODECO','Việt Nam')
ON CONFLICT DO NOTHING;
INSERT INTO public.ready_mix_prices (price_id,product_id,source_id,price_ex_vat_vnd,price_inc_vat_vnd,region,delivery_terms,commercial_terms,notes,effective_date,effective_end,change_ratio_raw,transport_radius_km,source_sheet,source_row,source_price_column,source_auxiliary) VALUES
('bfed74a7-dff1-5fce-92fa-84f2ee369339','05b184c2-1bc3-56f7-b02e-7be4650f8641','40133a53-5b69-5757-9172-c4b031460567',1250000,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',12,'M','{}'::jsonb),
('822c29fd-1f10-5a35-bed0-75f20a4745c9','196df765-bb19-567a-8f0b-bd9614278a06','40133a53-5b69-5757-9172-c4b031460567',1296296.2962962962,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',13,'M','{}'::jsonb),
('102bf1e7-1f84-591a-8ed4-6f6052355bf9','a1024dda-7619-5358-8352-b28d95f8713e','40133a53-5b69-5757-9172-c4b031460567',1342592.5925925926,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',14,'M','{}'::jsonb),
('eaa8fd39-a7e8-5182-af61-486c85a5628b','5dfb3e01-1083-519b-9c3d-242388aae225','40133a53-5b69-5757-9172-c4b031460567',1388888.8888888888,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',15,'M','{}'::jsonb),
('70f33d60-a68a-56a5-9105-130b6a2970dc','90c2f04d-efbc-5980-9989-136f908f2baf','40133a53-5b69-5757-9172-c4b031460567',1435185.1851851852,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',16,'M','{}'::jsonb),
('dfa4bced-57e5-5097-87c9-cb4dd5136d78','6434fe62-6340-597c-a5a2-9dcdcee12481','40133a53-5b69-5757-9172-c4b031460567',1481481.4814814813,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',17,'M','{}'::jsonb),
('ad6e6816-2387-538a-94b7-2b9a15e82a1f','a2bdaab8-d2f3-5fb8-815f-b84c234e7865','40133a53-5b69-5757-9172-c4b031460567',1527777.7777777778,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',18,'M','{}'::jsonb),
('6db115ef-4fcc-5eb7-8daa-8c371fb519e0','17ed74b4-b952-5dfe-bee1-9dcfe1d21062','40133a53-5b69-5757-9172-c4b031460567',1574074.074074074,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',19,'M','{}'::jsonb),
('d6600472-c026-5abf-b0c8-fc01df6a64fe','cc9269ca-00a5-5475-b61c-ca21f919d020','40133a53-5b69-5757-9172-c4b031460567',1638888.8888888888,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',20,'M','{}'::jsonb),
('6b2bcc79-1fed-5e93-8746-e0c76783b14d','81780fde-643a-545c-871a-9f43a2195e3e','40133a53-5b69-5757-9172-c4b031460567',1768518.5185185184,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',21,'M','{}'::jsonb),
('3f572424-bbbd-59a0-8f42-57cba133756e','2653e56b-bda9-5ab1-934e-af731a22bbd5','40133a53-5b69-5757-9172-c4b031460567',1879629.6296296294,NULL,'TP.HCM','Xe bồn','Mở bảo lãnh thanh toán trong vòng 15 ngày kể từ ngày nhận hoá đơn và hồ sơ thanh toán.','R28; 0- Đơn giá trên áp dụng bán kính từ trạm đến công trình không quá 20km.','2026-01-05','2026-12-31',NULL,20,'Sheet1',22,'M','{}'::jsonb),
('4437b0db-e087-545c-9518-1271b712d18d','432ff2da-4a00-597a-a6b6-7566b41f7ed6','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1424074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',11,'L','{"GVLCB_cell": "J6", "Sheet1_unlabeled": {"I": 1402000, "J": 1252000, "K": 150000, "L": 10.699001426533524}, "BT_2025_regional_prices": {"Vũng Tàu": 1294556, "Phú Mỹ": 1294556, "Xuyên Mộc": 1294556, "Châu Đức": 1294556, "Long Đất": 1294556, "Bà Ria": 1294556}, "BT_unlabeled_T": 1101851.8518518517, "BT_unlabeled_U": 192704.14814814832}'::jsonb),
('520f2c90-1698-5a79-b595-8d03ec3e6a0b','3b20de34-32aa-57ac-9804-d7b0d7362973','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1454074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',12,'L','{"GVLCB_cell": "J7", "Sheet1_unlabeled": {"I": 1442000, "J": 1292000, "K": 150000, "L": 10.402219140083217}, "BT_2025_regional_prices": {"Vũng Tàu": 1354556, "Phú Mỹ": 1354556, "Xuyên Mộc": 1354556, "Châu Đức": 1354556, "Long Đất": 1354556, "Bà Ria": 1354556}, "BT_unlabeled_T": 1141666.6666666665, "BT_unlabeled_U": 212889.3333333335}'::jsonb),
('27774437-c4c8-53f3-be62-ee869013d722','788fa840-f874-5cf7-b9c1-9fff566a93bb','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1484074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',13,'L','{"GVLCB_cell": "J8", "Sheet1_unlabeled": {"I": 1482000, "J": 1332000, "K": 150000, "L": 10.121457489878543}, "BT_2025_regional_prices": {"Vũng Tàu": 1414556, "Phú Mỹ": 1414556, "Xuyên Mộc": 1414556, "Châu Đức": 1414556, "Long Đất": 1414556, "Bà Ria": 1414556}, "BT_unlabeled_T": 1181481.4814814813, "BT_unlabeled_U": 233074.51851851866}'::jsonb),
('346c6908-0b30-5eb5-aa6a-1b90742113c8','cb26d124-3076-505c-b2bf-379c11230a64','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1541074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',14,'L','{"GVLCB_cell": "J9", "Sheet1_unlabeled": {"I": 1522000, "J": 1372000, "K": 150000, "L": 9.85545335085414}, "BT_2025_regional_prices": {"Vũng Tàu": 1474556, "Phú Mỹ": 1426556, "Xuyên Mộc": 1426556, "Châu Đức": 1426556, "Long Đất": 1426556, "Bà Ria": 1426556}, "BT_unlabeled_T": 1222222.2222222222, "BT_unlabeled_U": 204333.77777777775}'::jsonb),
('1fb29077-dd06-541e-b6b2-ddb0a7009378','4c5b515d-81c5-5eeb-a72e-7cc83a575e69','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1564074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',15,'L','{"GVLCB_cell": "J10", "Sheet1_unlabeled": {"I": 1572000, "J": 1422000, "K": 150000, "L": 9.541984732824428}, "BT_2025_regional_prices": {"Vũng Tàu": 1534556, "Phú Mỹ": 1481556, "Xuyên Mộc": 1481556, "Châu Đức": 1481556, "Long Đất": 1481556, "Bà Ria": 1481556}, "BT_unlabeled_T": 1272222.2222222222, "BT_unlabeled_U": 209333.77777777775}'::jsonb),
('fa9fe827-dbd0-591b-9e1f-341010a1b19b','ca7fcb6d-f2dd-574a-97a6-1fc4a97ad900','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1614074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',16,'L','{"GVLCB_cell": "J11", "Sheet1_unlabeled": {"I": 1622000, "J": 1472000, "K": 150000, "L": 9.247842170160297}, "BT_2025_regional_prices": {"Vũng Tàu": 1594556, "Phú Mỹ": 1536556, "Xuyên Mộc": 1536556, "Châu Đức": 1536556, "Long Đất": 1536556, "Bà Ria": 1536556}, "BT_unlabeled_T": 1322222.2222222222, "BT_unlabeled_U": 214333.77777777775}'::jsonb),
('e5e74874-ffe5-5b05-9b2b-56149af2a73a','b535f069-ba2e-5ab8-8f08-36feee23713c','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1664074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',17,'L','{"GVLCB_cell": "J12", "Sheet1_unlabeled": {"I": 1672000, "J": 1522000, "K": 150000, "L": 8.971291866028707}, "BT_2025_regional_prices": {"Vũng Tàu": 1654556, "Phú Mỹ": 1596556, "Xuyên Mộc": 1596556, "Châu Đức": 1596556, "Long Đất": 1596556, "Bà Ria": 1596556}, "BT_unlabeled_T": 1372222.2222222222, "BT_unlabeled_U": 224333.77777777775}'::jsonb),
('9bf2a304-c574-5617-8758-70acb7de2e0e','0232cdf7-ee19-5f66-a0b5-8936bacab596','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1714074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',18,'L','{"GVLCB_cell": "J13", "Sheet1_unlabeled": {"I": 1722000, "J": 1572000, "K": 150000, "L": 8.710801393728223}, "BT_2025_regional_prices": {"Vũng Tàu": 1714556, "Phú Mỹ": 1714556, "Xuyên Mộc": 1714556, "Châu Đức": 1714556, "Long Đất": 1714556, "Bà Ria": 1714556}, "BT_unlabeled_T": 1422222.222222222, "BT_unlabeled_U": 292333.777777778}'::jsonb),
('04ade581-ff01-5e95-9b40-324a3b3354cd','afbcfd19-56ee-5f8e-a92a-9f1a63b42de8','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1764074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',19,'L','{"GVLCB_cell": "J14", "Sheet1_unlabeled": {"I": 1772000, "J": 1622000, "K": 150000, "L": 8.465011286681715}, "BT_2025_regional_prices": {"Vũng Tàu": 1774556, "Phú Mỹ": 1774556, "Xuyên Mộc": 1774556, "Châu Đức": 1774556, "Long Đất": 1774556, "Bà Ria": 1774556}, "BT_unlabeled_T": 1472222.222222222, "BT_unlabeled_U": 302333.777777778}'::jsonb),
('2f9ca788-9a81-5baf-b2be-783fa10167f5','69940d45-3ea3-5218-a8b6-ef3162a909d9','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1814074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',20,'L','{"GVLCB_cell": "J15", "Sheet1_unlabeled": {"I": 1822000, "J": 1672000, "K": 150000, "L": 8.232711306256862}, "BT_2025_regional_prices": {"Vũng Tàu": 1834556, "Phú Mỹ": 1834556, "Xuyên Mộc": 1834556, "Châu Đức": 1834556, "Long Đất": 1834556, "Bà Ria": 1834556}, "BT_unlabeled_T": 1522222.222222222, "BT_unlabeled_U": 312333.777777778}'::jsonb),
('791c9622-8850-5a02-ac67-cd7736031e03','aff804ab-952f-5b91-b15a-e5fa77a69c3b','5ac5b0b0-d2b1-589b-9f15-53d8d5862384',1864074,NULL,'TP.HCM','Tại công trình bằng xe bồn chuyên dụng. ','
- Các Phường, xã: Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; xã Long Sơn; xã Long Điền; xã Phước Hải; xã Long Hải: Theo giá thông báo.

- Xã Đất Đỏ: Theo giá thông báo cộng thêm 60.000 đồng/1m3.

- Phường Phú Mỹ; xã Châu Đức: Theo giá thông báo cộng thêm 70.000 đồng/1m3.

- Xã Xuyên Mộc: Theo giá thông báo cộng thêm 90.000 đồng/1m3.','Đơn giá chưa bao gồm chiết khấu sản lượng, các ưu đãi giảm giá. Chưa bao gồm chi phí vận chuyển ngoài các khu vực khác (tại điều kiện thương mại); chi phí thí nghiệm tần suất; chi phí bơm; chi phí cường độ sớm; chi phí tăng độ sụt và chi phí nhiệt độ.','2026-03-26',NULL,0.11,NULL,'NY',21,'L','{"GVLCB_cell": "J16", "Sheet1_unlabeled": {"I": 1872000, "J": 1722000, "K": 150000, "L": 8.012820512820513}, "BT_2025_regional_prices": {"Vũng Tàu": 1894556, "Phú Mỹ": 1894556, "Xuyên Mộc": 1894556, "Châu Đức": 1894556, "Long Đất": 1894556, "Bà Ria": 1894556}, "BT_unlabeled_T": 1572222.222222222, "BT_unlabeled_U": 322333.777777778}'::jsonb)
ON CONFLICT DO NOTHING;
INSERT INTO public.ready_mix_delivery_surcharges (rate_id,source_id,delivery_area,surcharge_ex_vat_vnd_per_m3,effective_date,source_cell,notes) VALUES
('e451ae3a-4e84-5a8d-891d-c12583dd5175','5ac5b0b0-d2b1-589b-9f15-53d8d5862384','Vũng Tàu; Tam Thắng; Rạch Dừa; Phước Thắng; Bà Rịa; Long Hương; Tam Long; Long Sơn; Long Điền; Phước Hải; Long Hải',0,'2026-03-26','NY!I11','Phụ thu theo vùng giao hàng, không áp dụng toàn TP.HCM.'),
('43daf74e-1722-50e2-951d-848c8653d311','5ac5b0b0-d2b1-589b-9f15-53d8d5862384','Đất Đỏ',60000,'2026-03-26','NY!I11','Phụ thu theo vùng giao hàng, không áp dụng toàn TP.HCM.'),
('52083fdb-3257-532a-91c7-7f1ad6f3ec7a','5ac5b0b0-d2b1-589b-9f15-53d8d5862384','Phú Mỹ; Châu Đức',70000,'2026-03-26','NY!I11','Phụ thu theo vùng giao hàng, không áp dụng toàn TP.HCM.'),
('389eff78-4e39-5ad1-8c9b-3681562e1352','5ac5b0b0-d2b1-589b-9f15-53d8d5862384','Xuyên Mộc',90000,'2026-03-26','NY!I11','Phụ thu theo vùng giao hàng, không áp dụng toàn TP.HCM.')
ON CONFLICT DO NOTHING;
ALTER TABLE public.ready_mix_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ready_mix_products FROM anon, authenticated;
GRANT SELECT ON public.ready_mix_products TO authenticated;
GRANT ALL ON public.ready_mix_products TO service_role;
DROP POLICY IF EXISTS authenticated_read ON public.ready_mix_products;
CREATE POLICY authenticated_read ON public.ready_mix_products FOR SELECT TO authenticated USING (true);
ALTER TABLE public.ready_mix_sources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ready_mix_sources FROM anon, authenticated;
GRANT SELECT ON public.ready_mix_sources TO authenticated;
GRANT ALL ON public.ready_mix_sources TO service_role;
DROP POLICY IF EXISTS authenticated_read ON public.ready_mix_sources;
CREATE POLICY authenticated_read ON public.ready_mix_sources FOR SELECT TO authenticated USING (true);
ALTER TABLE public.ready_mix_prices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ready_mix_prices FROM anon, authenticated;
GRANT SELECT ON public.ready_mix_prices TO authenticated;
GRANT ALL ON public.ready_mix_prices TO service_role;
DROP POLICY IF EXISTS authenticated_read ON public.ready_mix_prices;
CREATE POLICY authenticated_read ON public.ready_mix_prices FOR SELECT TO authenticated USING (true);
ALTER TABLE public.ready_mix_delivery_surcharges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ready_mix_delivery_surcharges FROM anon, authenticated;
GRANT SELECT ON public.ready_mix_delivery_surcharges TO authenticated;
GRANT ALL ON public.ready_mix_delivery_surcharges TO service_role;
DROP POLICY IF EXISTS authenticated_read ON public.ready_mix_delivery_surcharges;
CREATE POLICY authenticated_read ON public.ready_mix_delivery_surcharges FOR SELECT TO authenticated USING (true);
CREATE INDEX IF NOT EXISTS ready_mix_grade_idx ON public.ready_mix_products(grade_number,brand);
CREATE INDEX IF NOT EXISTS ready_mix_price_product_idx ON public.ready_mix_prices(product_id,effective_date);
CREATE INDEX IF NOT EXISTS ready_mix_price_source_idx ON public.ready_mix_prices(source_id);
CREATE INDEX IF NOT EXISTS ready_mix_surcharge_source_idx ON public.ready_mix_delivery_surcharges(source_id);
CREATE OR REPLACE VIEW public.v_ready_mix_price_database WITH (security_invoker=true) AS SELECT p.*, r.price_id,r.source_id,r.price_ex_vat_vnd,r.price_inc_vat_vnd,r.region,r.delivery_terms,r.commercial_terms,r.notes,r.effective_date,r.effective_end,r.change_ratio_raw,r.transport_radius_km,r.source_sheet,r.source_row,r.source_price_column,r.source_auxiliary,s.source_filename,s.data_status FROM public.ready_mix_products p JOIN public.ready_mix_prices r USING(product_id) JOIN public.ready_mix_sources s USING(source_id);
CREATE OR REPLACE VIEW public.v_ready_mix_price_per_m3 WITH (security_invoker=true) AS SELECT * FROM public.v_ready_mix_price_database WHERE unit='m3';
REVOKE ALL ON public.v_ready_mix_price_database,public.v_ready_mix_price_per_m3 FROM anon,authenticated;
GRANT SELECT ON public.v_ready_mix_price_database,public.v_ready_mix_price_per_m3 TO authenticated,service_role;
COMMIT;
SELECT brand,count(*) AS total FROM public.v_ready_mix_price_database GROUP BY brand;
