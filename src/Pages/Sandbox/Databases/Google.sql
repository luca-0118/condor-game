CREATE TABLE IF NOT EXISTS "sites" (
	"id" INTEGER,
	"domain" TEXT NOT NULL UNIQUE,
	"name" TEXT NOT NULL,
	-- Page title shown in Google results; empty means the site name is used.
	"title" TEXT,
	"url" TEXT,
	"displayurl" TEXT,
	"description" TEXT,
	"category" TEXT,
	"headline" TEXT,
	"content" TEXT,
	PRIMARY KEY("id")
);

CREATE TABLE IF NOT EXISTS "fillerSites" (
	"id" INTEGER,
	"domain" TEXT NOT NULL UNIQUE,
	"name" TEXT NOT NULL,
	-- Page title shown in Google results; empty means the site name is used.
	"title" TEXT,
	"url" TEXT,
	"displayurl" TEXT,
	"description" TEXT,
	"category" TEXT,
	"headline" TEXT,
	"content" TEXT,
	PRIMARY KEY("id")
);

CREATE TABLE IF NOT EXISTS "wikiFillerSites" (
	"id" INTEGER,
	"domain" TEXT NOT NULL UNIQUE,
	"name" TEXT NOT NULL,
	-- Page title shown in Google results; empty means the site name is used.
	"title" TEXT,
	"url" TEXT,
	"displayurl" TEXT,
	"description" TEXT,
	"category" TEXT,
	"headline" TEXT,
	"content" TEXT,
	PRIMARY KEY("id")
);

INSERT INTO "sites" ("id", "domain", "name", "url", "displayurl", "description", "category", "headline", "content") VALUES
	(1, 'instagram.com', 'Instagram', '/sandbox/instagram', 'https://instagram.com', 'Share photos and videos, and explore updates from friends.', NULL, NULL, NULL),
	(2, 'facebook.com', 'Facebook', '/sandbox/facebook', 'https://facebook.com', 'Connect with friends and discover what is happening.', NULL, NULL, NULL),
	(3, 'google.com', 'Google', '/sandbox', 'https://google.com', 'Search the web.', NULL, NULL, NULL),
	(4, 'monajewelry.com', 'Mona Jewelry', '/sandbox/monajewelry', 'https://monajewelry.com', 'Mona Jewelry best online shop for buying jewelry.', NULL, NULL, NULL)
ON CONFLICT("domain") DO UPDATE SET
	"id" = excluded."id",
	"name" = excluded."name",
	"url" = excluded."url",
	"displayurl" = excluded."displayurl",
	"description" = excluded."description",
	"category" = excluded."category",
	"headline" = excluded."headline",
	"content" = excluded."content";
