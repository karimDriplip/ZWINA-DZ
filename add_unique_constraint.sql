-- Empêche définitivement les doublons d'avis : un même auteur ne peut pas avoir
-- deux fois le même avis (même note + même commentaire) sur le même restaurant.
-- À exécuter une seule fois dans le SQL Editor de Supabase.

ALTER TABLE reviews
ADD CONSTRAINT reviews_unique_entry
UNIQUE (restaurant_id, author_name, rating, comment);
