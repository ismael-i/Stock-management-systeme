-- =============================================
-- SEED DATA FOR TESTING
-- =============================================

-- Insert categories
INSERT INTO public.categories (id, name, description) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Électronique', 'Appareils et composants électroniques'),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Fournitures Bureau', 'Articles de bureau et papeterie'),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Mobilier', 'Meubles et équipements de bureau'),
  ('d4e5f6a7-b8c9-0123-defa-234567890123', 'Informatique', 'Équipements informatiques'),
  ('e5f6a7b8-c9d0-1234-efab-345678901234', 'Consommables', 'Produits consommables divers')
ON CONFLICT DO NOTHING;

-- Insert suppliers
INSERT INTO public.suppliers (id, name, contact_name, email, phone, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'TechSupply SARL', 'Jean Dupont', 'contact@techsupply.fr', '+33 1 23 45 67 89', '123 Rue de la Tech, 75001 Paris'),
  ('22222222-2222-2222-2222-222222222222', 'Bureau Pro', 'Marie Martin', 'marie@bureaupro.fr', '+33 1 98 76 54 32', '456 Avenue des Affaires, 69001 Lyon'),
  ('33333333-3333-3333-3333-333333333333', 'InfoMat Distribution', 'Pierre Bernard', 'pierre@infomat.fr', '+33 4 56 78 90 12', '789 Boulevard Digital, 33000 Bordeaux')
ON CONFLICT DO NOTHING;

-- Insert products
INSERT INTO public.products (id, sku, name, description, category_id, unit, min_stock_level, current_stock, unit_price) VALUES
  ('aaaa1111-1111-1111-1111-111111111111', 'ELEC-001', 'Câble HDMI 2m', 'Câble HDMI haute vitesse 2 mètres', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'unité', 20, 150, 12.99),
  ('aaaa2222-2222-2222-2222-222222222222', 'ELEC-002', 'Multiprise 6 prises', 'Multiprise avec protection surtension', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'unité', 15, 80, 24.99),
  ('bbbb1111-1111-1111-1111-111111111111', 'FOUR-001', 'Ramette papier A4', 'Papier blanc 80g/m² 500 feuilles', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'ramette', 50, 200, 4.99),
  ('bbbb2222-2222-2222-2222-222222222222', 'FOUR-002', 'Stylos bille bleu x50', 'Pack de 50 stylos bille bleus', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'pack', 10, 45, 15.99),
  ('cccc1111-1111-1111-1111-111111111111', 'MOBI-001', 'Chaise de bureau ergonomique', 'Chaise réglable avec support lombaire', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'unité', 5, 25, 189.99),
  ('dddd1111-1111-1111-1111-111111111111', 'INFO-001', 'Souris sans fil', 'Souris optique sans fil USB', 'd4e5f6a7-b8c9-0123-defa-234567890123', 'unité', 30, 120, 19.99),
  ('dddd2222-2222-2222-2222-222222222222', 'INFO-002', 'Clavier USB', 'Clavier AZERTY filaire USB', 'd4e5f6a7-b8c9-0123-defa-234567890123', 'unité', 25, 95, 29.99),
  ('dddd3333-3333-3333-3333-333333333333', 'INFO-003', 'Écran 24 pouces', 'Moniteur LED Full HD 24"', 'd4e5f6a7-b8c9-0123-defa-234567890123', 'unité', 10, 35, 149.99),
  ('eeee1111-1111-1111-1111-111111111111', 'CONS-001', 'Cartouche encre noire', 'Cartouche compatible imprimante HP', 'e5f6a7b8-c9d0-1234-efab-345678901234', 'unité', 20, 8, 22.99),
  ('eeee2222-2222-2222-2222-222222222222', 'CONS-002', 'Toner laser', 'Toner noir pour imprimante laser', 'e5f6a7b8-c9d0-1234-efab-345678901234', 'unité', 10, 12, 79.99)
ON CONFLICT DO NOTHING;
