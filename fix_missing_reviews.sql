INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Brahim Adv', 5, 'Le service était au top, personnel très accueillant. Je recommande vivement !', 'approved'
FROM restaurants WHERE name = 'Tuscan house';

INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Esty Esty', 5, 'Le repas est très délicieux et le personnel est très aimable. Une belle découverte !', 'approved'
FROM restaurants WHERE name = 'Tuscan house';

INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Karim B.', 4, 'Très bon restaurant de poisson, frais et bien préparé. Cadre agréable.', 'approved'
FROM restaurants WHERE name = 'La Presqu''ile';

INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Samira L.', 5, 'Excellent ! Le poisson est frais, la vue est magnifique. On reviendra !', 'approved'
FROM restaurants WHERE name = 'La Presqu''ile';

INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Youcef M.', 4, 'Bon rapport qualité/prix, service rapide et sympathique.', 'approved'
FROM restaurants WHERE name = 'La Presqu''ile';

INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Nadia R.', 3, 'Correct dans l ensemble, poisson bien cuisiné mais service un peu lent.', 'approved'
FROM restaurants WHERE name = 'La Presqu''ile';

INSERT INTO reviews (restaurant_id, author_name, rating, comment, status)
SELECT id, 'Mehdi K.', 5, 'Le meilleur restaurant de poisson d Alger selon moi. Incontournable !', 'approved'
FROM restaurants WHERE name = 'La Presqu''ile';

UPDATE restaurants r
SET review_count = (
  SELECT COUNT(*) FROM reviews
  WHERE restaurant_id = r.id AND status = 'approved'
)
WHERE name IN ('Tuscan house', 'La Presqu''ile');
