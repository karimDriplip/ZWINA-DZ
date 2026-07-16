-- 1) Supprime les doublons en ne gardant que la ligne la plus ancienne de chaque groupe
DELETE FROM reviews a
USING reviews b
WHERE a.restaurant_id = b.restaurant_id
  AND a.author_name   = b.author_name
  AND a.rating        = b.rating
  AND a.comment       = b.comment
  AND a.created_at > b.created_at;

-- 2) Pose une contrainte unique : empêche pour toujours qu'un doublon soit ré-inséré
ALTER TABLE reviews
ADD CONSTRAINT reviews_unique_entry
UNIQUE (restaurant_id, author_name, rating, comment);
