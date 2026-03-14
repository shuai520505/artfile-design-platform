CREATE TABLE IF NOT EXISTS user_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    balance INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS credit_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    amount INTEGER NOT NULL, -- positive for earn/top-up, negative for spend
    type VARCHAR(50) NOT NULL, -- top_up, purchase, refund, bonus, etc.
    description TEXT,
    related_id UUID, -- optional reference to order, image generation, etc.
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert initial config for image generation cost
INSERT INTO system_configs (config_key, config_value, value_type, description, category, is_public)
VALUES ('image_generation_cost', '10', 'number', '积分消耗：每次生成图片花费的积分数', 'payment', true)
ON CONFLICT (config_key) DO NOTHING;

-- Also ensure conversion rate config exists (1元 = 100积分)
INSERT INTO system_configs (config_key, config_value, value_type, description, category, is_public)
VALUES ('cny_to_credit_rate', '100', 'number', '人民币到积分的兑换比例：1元 = 100积分', 'payment', true)
ON CONFLICT (config_key) DO NOTHING;