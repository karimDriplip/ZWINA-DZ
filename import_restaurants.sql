-- KOUL DZ — Import restaurants réels depuis Excel
-- À coller dans Supabase → SQL Editor → Run

INSERT INTO restaurants (name, category, address, phone, whatsapp_number, rating, tier, is_listed, subscription_status) VALUES
('Restaurant la vague', 'Poisson', 'Bir Mourad Raïs, Sidi Yahia, Alger', '213795863808', '213795863808', 5.0, 'FREE', true, 'active'),
('Restaurant La Maison Blanche', 'Gastro', '23 Rue des Frères Benali Abdellah, Hydra, Alger', '213541559672', '213541559672', 4.4, 'FREE', true, 'active'),
('Restaurant Couzina', 'Gastro', 'Hydra, Alger', '213549074312', '213549074312', 4.3, 'FREE', true, 'active'),
('Le Perchoir', 'Gastro', 'Hydra, Alger', '213560959926', '213560959926', 4.2, 'FREE', true, 'active'),
('restaurant Le Grill', 'Grillades', 'Chem. Sidi Yahia, Bir Mourad Raïs, Alger', '213668018506', '213668018506', 4.6, 'FREE', true, 'active'),
('Restaurant Diwan', 'Gastro', 'Bir Mourad Raïs, Alger', '213770597649', '213770597649', 4.4, 'FREE', true, 'active'),
('La Presqu''ile', 'Poisson', '16 Chem. Sidi Yahia, Bir Mourad Raïs, Alger', '213770205992', '213770205992', 4.3, 'FREE', true, 'active'),
('restaurant La Braise', 'Grillades', 'Hydra, Alger', '213674673867', '213674673867', 4.5, 'FREE', true, 'active'),
('Oriental feeling', 'Local', '2 Hamdani Lahcen, Hydra, Alger', '213563360410', '213563360410', 4.9, 'FREE', true, 'active'),
('La Terrasse Sidi Yahia', 'Gastro', 'Hydra, Alger', '213661772144', '213661772144', 3.8, 'FREE', true, 'active'),
('L''Escale Restaurant', 'Gastro', '22 Hamdani Lahcen, Hydra, Alger', '213698108352', '213698108352', 3.9, 'FREE', true, 'active'),
('Tuscan house', 'Italien', 'Chem. Said Hamdine, Hydra, Alger', '213776011658', '213776011658', 4.6, 'FREE', true, 'active'),
('Chic Chic Restaurant', 'Gastro', 'Bir Mourad Raïs, Sidi Yahia, Alger', '213000000000', '213000000000', 4.0, 'FREE', true, 'active'),
('Érudit Connect lounge', 'Brunch', '14 Rue du Sahel, Hydra, Alger', '213555959599', '213555959599', 4.8, 'FREE', true, 'active'),
('Bellagio Restaurant & Brunch', 'Brunch', '15 Chem. de Sidi Yahia, Bir Mourad Raïs, Alger', '213554585236', '213554585236', 4.0, 'FREE', true, 'active'),
('Big Ben Restaurant', 'Gastro', '06 Chem. Sidi Yahia, Bir Mourad Raïs, Alger', '213550989750', '213550989750', 4.3, 'FREE', true, 'active'),
('SaladBox Sidi Yahia', 'Salade', 'P2QQ+V24, 62 Chem. Sidi Yahia, Hydra, Alger', '213558191919', '213558191919', 4.1, 'FREE', true, 'active'),
('Restaurant L''Assiette', 'Gastro', '49 Rue du Hoggar, Hydra, Alger', '213674623641', '213674623641', 4.2, 'FREE', true, 'active'),
('Restaurant La Salsa', 'Tapas', '84/554 Logts, Bir Mourad Raïs, Alger', '213552182448', '213552182448', 4.3, 'FREE', true, 'active')
ON CONFLICT DO NOTHING;
