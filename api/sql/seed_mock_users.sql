INSERT INTO users (id, email, username, password_hash, phone, role, is_verified, is_designer_certified, is_active, created_at, updated_at, last_login_at)
VALUES
('8b6a1b5e-1c2d-4a5b-8c9d-1234567890ab','designer1@demo.cn','逐梦-一号','$2a$12$NT0I31Sa7ihGEWpka9ASYrEFkhuTNeBQ2xfZskIiiJeyFXhRgS.Sy','13800000001','designer',true,true,true,now(),now(),now()),
('2f3a4b5c-6d7e-8f90-a1b2-34567890abcd','designer2@demo.cn','墨影-二号','$2a$12$NT0I31Sa7ihGEWpka9ASYrEFkhuTNeBQ2xfZskIiiJeyFXhRgS.Sy','13800000002','designer',true,false,true,now(),now(),now()),
('7e2d4c6b-8a9f-0b1c-2d3e-4567890abcde','user1@demo.cn','星海-用户一','$2a$12$NT0I31Sa7ihGEWpka9ASYrEFkhuTNeBQ2xfZskIiiJeyFXhRgS.Sy','13900000001','user',true,false,true,now(),now(),now()),
('6c5b4a3d-2e1f-0a9b-8c7d-6543210fedcb','user2@demo.cn','流光-用户二','$2a$12$NT0I31Sa7ihGEWpka9ASYrEFkhuTNeBQ2xfZskIiiJeyFXhRgS.Sy','13900000002','user',true,false,true,now(),now(),now()),
('9a8b7c6d-5e4f-3a2b-1c0d-abcdef123456','user3@demo.cn','晨曦-用户三','$2a$12$NT0I31Sa7ihGEWpka9ASYrEFkhuTNeBQ2xfZskIiiJeyFXhRgS.Sy','13900000003','user',true,false,true,now(),now(),now());

INSERT INTO designer_profiles (id, user_id, display_name, specialties, portfolio_count, completed_orders, average_rating, total_reviews, response_rate, availability_status, is_featured, created_at, updated_at)
VALUES
('8b6a1b5e-1c2d-4a5b-8c9d-1234567890ab','8b6a1b5e-1c2d-4a5b-8c9d-1234567890ab','逐梦-一号',ARRAY['插画','国风','赛博'],10,25,4.7,58,0.96,'available',true,now(),now()),
('2f3a4b5c-6d7e-8f90-a1b2-34567890abcd','2f3a4b5c-6d7e-8f90-a1b2-34567890abcd','墨影-二号',ARRAY['像素','复古','Logo'],6,12,4.3,21,0.89,'busy',false,now(),now());

