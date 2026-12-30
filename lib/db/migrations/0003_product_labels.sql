ALTER TABLE `products` ADD `labels` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
-- A shop that is already open has its projects: the seed won't touch them again.
UPDATE `products` SET `labels` = CASE `id`
	WHEN 'vaso-a-spirale' THEN '["home","decoration"]'
	WHEN 'paralume-a-coste' THEN '["home","decoration"]'
	WHEN 'portapenne-esagonale' THEN '["home","desk"]'
	WHEN 'razzo-da-scrivania' THEN '["desk","decoration","game"]'
	WHEN 'torre-degli-scacchi' THEN '["game"]'
	WHEN 'trottola' THEN '["game"]'
	WHEN 'ingranaggio-a-sedici-denti' THEN '["mechanics"]'
	WHEN 'manopola-zigrinata' THEN '["mechanics"]'
	ELSE `labels` END;
