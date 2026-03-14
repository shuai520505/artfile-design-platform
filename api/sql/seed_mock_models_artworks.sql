INSERT INTO style_models (id, designer_id, name, description, style_tags, training_images, model_url, model_type, status, accuracy, usage_count, rating, is_public, created_at, updated_at)
VALUES
('11111111-2222-3333-4444-555555555555','8b6a1b5e-1c2d-4a5b-8c9d-1234567890ab','墨韵山海','山海经主题国风插画模型',["国风","山海经","墨韵"],["/uploads/train/a1.jpg","/uploads/train/a2.jpg"],NULL,'stable_diffusion','ready',0.92,128,4.6,true,now(),now()),
('22222222-3333-4444-5555-666666666666','2f3a4b5c-6d7e-8f90-a1b2-34567890abcd','像素复古体','怀旧像素风与扁平色块融合',["像素","复古","扁平色"],["/uploads/train/b1.jpg","/uploads/train/b2.jpg"],NULL,'stable_diffusion','ready',0.88,76,4.2,true,now(),now());

INSERT INTO generated_artworks (id, style_model_id, url, prompt, parameters, generation_time, quality_score, created_at)
VALUES
('aaaaaaa1-bbbb-cccc-dddd-eeeeeeeeeee1','11111111-2222-3333-4444-555555555555','https://picsum.photos/seed/huimeng-001/1024/1024','山海经神兽 白泽 立绘',{"steps":30,"guidanceScale":7.5,"width":1024,"height":1024},5200,0.91,now()),
('aaaaaaa2-bbbb-cccc-dddd-eeeeeeeeeee2','11111111-2222-3333-4444-555555555555','https://picsum.photos/seed/huimeng-002/1024/1024','鲲鹏 翔空 国风画卷',{"steps":28,"guidanceScale":8.0,"width":1024,"height":1024},4800,0.88,now()),
('bbbbbbb1-cccc-dddd-eeee-fffffffffff1','22222222-3333-4444-5555-666666666666','https://picsum.photos/seed/huimeng-003/1024/1024','像素城市 夜景 霓虹',{"steps":24,"guidanceScale":7.0,"width":1024,"height":1024},4300,0.84,now()),
('bbbbbbb2-cccc-dddd-eeee-fffffffffff2','22222222-3333-4444-5555-666666666666','https://picsum.photos/seed/huimeng-004/1024/1024','8位机风格 Logo 现代',{"steps":26,"guidanceScale":7.8,"width":1024,"height":1024},4500,0.86,now());

INSERT INTO style_model_ratings (id, style_model_id, user_id, rating, created_at, updated_at)
VALUES
('r1111111-2222-3333-4444-555555555551','11111111-2222-3333-4444-555555555555','7e2d4c6b-8a9f-0b1c-2d3e-4567890abcde',5,now(),now()),
('r1111111-2222-3333-4444-555555555552','11111111-2222-3333-4444-555555555555','6c5b4a3d-2e1f-0a9b-8c7d-6543210fedcb',4,now(),now()),
('r2222222-3333-4444-5555-666666666661','22222222-3333-4444-5555-666666666666','9a8b7c6d-5e4f-3a2b-1c0d-abcdef123456',5,now(),now());

