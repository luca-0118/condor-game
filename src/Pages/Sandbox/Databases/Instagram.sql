CREATE TABLE IF NOT EXISTS "users" (
	"id" INTEGER,
	"username" TEXT NOT NULL UNIQUE,
	"full_name" TEXT,
	"bio" TEXT,
	"website_url" TEXT,
	"public_email" TEXT,
	"public_phone" TEXT,
	"profile_pic_filename" TEXT,
	"is_private" INTEGER NOT NULL DEFAULT 0,
	"is_verified" INTEGER NOT NULL DEFAULT 0,
	"is_business" INTEGER NOT NULL DEFAULT 0,
	"category" TEXT,
	"location_text" TEXT,
	"created_at" TEXT,
	"followers_count" INTEGER,
	PRIMARY KEY("id")
);

INSERT INTO "users" (
	"id",
	"username",
	"full_name",
	"bio",
	"website_url",
	"public_email",
	"public_phone",
	"profile_pic_filename",
	"is_private",
	"is_verified",
	"is_business",
	"category",
	"location_text",
	"created_at",
	"followers_count"
) VALUES
	(1, 'sofia.vale', 'Sofia Vale', 'Fotograaf 📸 | Reisliefhebber ✈️
42 landen en tellen 🌍
📍 Amsterdam', 'monajewelry.com', NULL, NULL, 'sofia-vale.png', 0, 1, 0, 'Digitale creator', 'Amsterdam', NULL, 12840),
	(2, 'sofianovak', 'Sofia Novak', 'Coffee first ☕', NULL, NULL, NULL, 'sofia-novak.png', 0, 0, 0, NULL, NULL, NULL, 863),
	(3, 'liamj', 'Liam Jansen', 'Football & fitness', NULL, NULL, NULL, 'liam-jansen.png', 0, 0, 0, NULL, NULL, NULL, 2310),
	(4, 'emma.devries', 'Emma de Vries', 'Art student 🎨', NULL, NULL, NULL, 'emma-de-vries.png', 0, 0, 0, NULL, NULL, NULL, 5421),
	(5, 'noahbkr', 'Noah Bakker', 'Gaming 🎮', NULL, NULL, NULL, 'noah-bakker.png', 0, 0, 0, NULL, NULL, NULL, 312),
	(6, 'oliviasmit', 'Olivia Smit', 'Music & concerts 🎶', NULL, NULL, NULL, 'olivia-smit.png', 0, 1, 0, NULL, NULL, NULL, 19087),
	(7, 'luca-0118', 'Luca Klomp', 'Coder by day, gamer by night', NULL, NULL, NULL, NULL, 0, 1, 0, NULL, NULL, NULL, 180199),
	(8, 'milavdijk', 'Mila van Dijk', 'Foodie 🍕 recipes every week', NULL, NULL, NULL, 'mila-van-dijk.png', 0, 0, 0, NULL, NULL, NULL, 7654),
	(9, 'daanvisser', 'Daan Visser', 'Coder by day, gamer by night', NULL, NULL, NULL, 'daan-visser.png', 0, 0, 0, NULL, NULL, NULL, 954),
	(10, 'yara.ea', 'Yara El Amrani', 'Fashion & design ✂️', NULL, NULL, NULL, 'yara-el-amrani.png', 0, 1, 0, NULL, NULL, NULL, 15230),
	(11, 'finndb', 'Finn de Boer', 'Cycling 🚴', NULL, NULL, NULL, 'finn-de-boer.png', 0, 0, 0, NULL, NULL, NULL, 421),
	(12, 'tessw', 'Tess Willems', 'Dog mom 🐶', NULL, NULL, NULL, 'tess-willems.png', 0, 0, 0, NULL, NULL, NULL, 2087),
	(13, 'anouk.meijer', 'Anouk Meijer', 'Coffee & good vibes ☕', NULL, NULL, NULL, 'people/anouk-meijer.jpg', 0, 0, 0, NULL, NULL, NULL, 995),
	(14, 'lottemulder', 'Lotte Mulder', 'Hardloper 🏃 | marathon #3 loading', NULL, NULL, NULL, 'people/lotte-mulder.jpg', 0, 0, 0, NULL, NULL, NULL, 649),
	(15, 'samirahad', 'Samira Haddad', 'Surfer 🏄 Scheveningen', NULL, NULL, NULL, 'people/samira-haddad.jpg', 0, 0, 0, NULL, NULL, NULL, 844),
	(16, 'bashendriks', 'Bas Hendriks', 'Ajax tot de dood ❤️🤍', NULL, NULL, NULL, 'people/bas-hendriks.jpg', 0, 0, 0, NULL, NULL, NULL, 150),
	(17, 'fleurgro', 'Fleur de Groot', 'Gamer 🎮', NULL, NULL, NULL, 'people/fleur-de-groot.jpg', 0, 0, 0, NULL, NULL, NULL, 444),
	(18, 'isa.kramer', 'Isa Kramer', 'Hardloper 🏃 | marathon #3 loading', NULL, NULL, NULL, 'people/isa-kramer.jpg', 0, 0, 0, NULL, NULL, NULL, 382),
	(19, 'jeroen_bos', 'Jeroen Bos', 'Dreamer. Doer. ✌️', NULL, NULL, NULL, 'people/jeroen-bos.jpg', 0, 0, 0, NULL, NULL, NULL, 110),
	(20, 'mei.tan', 'Mei Lin Tan', 'Yoga & meditatie 🧘', NULL, NULL, NULL, 'people/mei-lin-tan.jpg', 0, 0, 0, NULL, NULL, NULL, 190),
	(21, 'thijsvos', 'Thijs Vos', 'Mama van 2 💛', NULL, NULL, NULL, 'people/thijs-vos.jpg', 0, 0, 0, NULL, NULL, NULL, 816),
	(22, 'ruud.peters', 'Ruud Peters', 'Zeilen ⛵', NULL, NULL, NULL, 'people/ruud-peters.jpg', 0, 0, 0, NULL, NULL, NULL, 310),
	(23, 'marco_rossi', 'Marco Rossi', 'Reizen is leven ✈️', NULL, NULL, NULL, 'people/marco-rossi.jpg', 0, 0, 0, NULL, NULL, NULL, 399),
	(24, 'sanne.dekker', 'Sanne Dekker', 'Ondernemer 🚀', NULL, NULL, NULL, 'people/sanne-dekker.jpg', 0, 0, 0, NULL, NULL, NULL, 940),
	(25, 'rachid30', 'Rachid Benali', 'Muziek is alles 🎧', NULL, NULL, NULL, 'people/rachid-benali.jpg', 0, 0, 0, NULL, NULL, NULL, 858),
	(26, 'eriklee', 'Erik van Leeuwen', 'Wijn & kaas 🍷🧀', NULL, NULL, NULL, 'people/erik-van-leeuwen.jpg', 0, 0, 0, NULL, NULL, NULL, 149),
	(27, 'lisabro', 'Lisa Brouwer', 'Verpleegkundige 💉 | nachtdienst survivor', NULL, NULL, NULL, 'people/lisa-brouwer.jpg', 0, 0, 0, NULL, NULL, NULL, 197),
	(28, 'omar92', 'Omar Aziz', 'Amateur chef 🍝', NULL, NULL, NULL, 'people/omar-aziz.jpg', 0, 0, 0, NULL, NULL, NULL, 302),
	(29, 'femke_jacobs', 'Femke Jacobs', 'Hondenliefhebber 🐕', NULL, NULL, NULL, 'people/femke-jacobs.jpg', 0, 0, 0, NULL, NULL, NULL, 2597),
	(30, 'hanswit', 'Hans de Wit', 'Amateur chef 🍝', NULL, NULL, NULL, 'people/hans-de-wit.jpg', 0, 0, 0, NULL, NULL, NULL, 555),
	(31, 'ingriddij', 'Ingrid Dijkstra', 'Tuinieren is therapie 🌻', NULL, NULL, NULL, 'people/ingrid-dijkstra.jpg', 0, 0, 0, NULL, NULL, NULL, 73),
	(32, 'roos18', 'Roos Smits', 'Muziek is alles 🎧', NULL, NULL, NULL, 'people/roos-smits.jpg', 0, 0, 0, NULL, NULL, NULL, 765),
	(33, 'daniel.costa', 'Daniel Costa', 'Festival season 🎪', NULL, NULL, NULL, 'people/daniel-costa.jpg', 0, 0, 0, NULL, NULL, NULL, 2015),
	(34, 'julia_verbeek', 'Julia Verbeek', 'Plant parent 🌿', NULL, NULL, NULL, 'people/julia-verbeek.jpg', 0, 0, 0, NULL, NULL, NULL, 342),
	(35, 'arjunpatel', 'Arjun Patel', NULL, NULL, NULL, NULL, 'people/arjun-patel.jpg', 0, 0, 0, NULL, NULL, NULL, 1475),
	(36, 'mehmetyilmaz', 'Mehmet Yilmaz', 'Mama van 2 💛', NULL, NULL, NULL, 'people/mehmet-yilmaz.jpg', 0, 0, 0, NULL, NULL, NULL, 761),
	(37, 'stijnkok', 'Stijn Kok', 'Vintage lover 🧥', NULL, NULL, NULL, 'people/stijn-kok.jpg', 0, 0, 0, NULL, NULL, NULL, 531),
	(38, 'youssefamr', 'Youssef Amrani', 'Living my best life ✨', NULL, NULL, NULL, 'people/youssef-amrani.jpg', 0, 0, 0, NULL, NULL, NULL, 175),
	(39, 'yuki20', 'Yuki Tanaka', 'Wijn & kaas 🍷🧀', NULL, NULL, NULL, 'people/yuki-tanaka.jpg', 0, 0, 0, NULL, NULL, NULL, 968),
	(40, 'rubensch', 'Ruben Schouten', 'Boeken > mensen 📚', NULL, NULL, NULL, 'people/ruben-schouten.jpg', 0, 0, 0, NULL, NULL, NULL, 621),
	(41, 'elenagar', 'Elena Garcia', 'Gamer 🎮', NULL, NULL, NULL, 'people/elena-garcia.jpg', 0, 0, 0, NULL, NULL, NULL, 900),
	(42, 'karim.saidi', 'Karim Saidi', 'Techie 💻 | Rotterdam', NULL, NULL, NULL, 'people/karim-saidi.jpg', 0, 0, 0, NULL, NULL, NULL, 248),
	(43, 'ninahoe', 'Nina Hoekstra', 'Student @ UvA 🎓', NULL, NULL, NULL, 'people/nina-hoekstra.jpg', 0, 0, 0, NULL, NULL, NULL, 308),
	(44, 'joostber', 'Joost van den Berg', 'Hardloper 🏃 | marathon #3 loading', NULL, NULL, NULL, 'people/joost-van-den-berg.jpg', 0, 0, 0, NULL, NULL, NULL, 188),
	(45, 'pieterkos', 'Pieter Koster', 'Yoga & meditatie 🧘', NULL, NULL, NULL, 'people/pieter-koster.jpg', 0, 0, 0, NULL, NULL, NULL, 702),
	(46, 'diego70', 'Diego Ramos', 'Mama van 2 💛', NULL, NULL, NULL, 'people/diego-ramos.jpg', 0, 0, 0, NULL, NULL, NULL, 57),
	(47, 'eva64', 'Eva Prins', 'Bakken op zondag 🧁', NULL, NULL, NULL, 'people/eva-prins.jpg', 0, 0, 0, NULL, NULL, NULL, 1234),
	(48, 'maaike_huisman', 'Maaike Huisman', 'Dreamer. Doer. ✌️', NULL, NULL, NULL, 'people/maaike-huisman.jpg', 0, 0, 0, NULL, NULL, NULL, 1350),
	(49, 'linda78', 'Linda Peeters', 'Amateur chef 🍝', NULL, NULL, NULL, 'people/linda-peeters.jpg', 0, 0, 0, NULL, NULL, NULL, 443),
	(50, 'gerrit19', 'Gerrit Post', 'Dreamer. Doer. ✌️', NULL, NULL, NULL, 'people/gerrit-post.jpg', 0, 0, 0, NULL, NULL, NULL, 2481),
	(51, 'mateofernandez', 'Mateo Fernandez', 'Wijn & kaas 🍷🧀', NULL, NULL, NULL, 'people/mateo-fernandez.jpg', 0, 0, 0, NULL, NULL, NULL, 1019),
	(52, 'iris72', 'Iris van Dam', 'Mama van 2 💛', NULL, NULL, NULL, 'people/iris-van-dam.jpg', 0, 0, 0, NULL, NULL, NULL, 32),
	(53, 'marloes_bakx', 'Marloes Bakx', 'Ajax tot de dood ❤️🤍', NULL, NULL, NULL, 'people/marloes-bakx.jpg', 0, 0, 0, NULL, NULL, NULL, 2157),
	(54, 'charlotte81', 'Charlotte Kuipers', 'Amateur chef 🍝', NULL, NULL, NULL, 'people/charlotte-kuipers.jpg', 0, 0, 0, NULL, NULL, NULL, 257),
	(55, 'kenjiwatanabe', 'Kenji Watanabe', 'Living my best life ✨', NULL, NULL, NULL, 'people/kenji-watanabe.jpg', 0, 0, 0, NULL, NULL, NULL, 894),
	(56, 'laurabianchi', 'Laura Bianchi', 'Verpleegkundige 💉 | nachtdienst survivor', NULL, NULL, NULL, 'people/laura-bianchi.jpg', 0, 0, 0, NULL, NULL, NULL, 1199),
	(57, 'saradem', 'Sara Demir', 'Hardloper 🏃 | marathon #3 loading', NULL, NULL, NULL, 'people/sara-demir.jpg', 0, 0, 0, NULL, NULL, NULL, 945),
	(58, 'noor.vermeulen', 'Noor Vermeulen', 'Altijd onderweg 🚗', NULL, NULL, NULL, 'people/noor-vermeulen.jpg', 0, 0, 0, NULL, NULL, NULL, 744),
	(59, 'petra.blom', 'Petra Blom', 'Ajax tot de dood ❤️🤍', NULL, NULL, NULL, 'people/petra-blom.jpg', 0, 0, 0, NULL, NULL, NULL, 1078),
	(60, 'amirakha', 'Amira Khalil', 'Festival season 🎪', NULL, NULL, NULL, 'people/amira-khalil.jpg', 0, 0, 0, NULL, NULL, NULL, 930),
	(61, 'jasmijn_veenstra', 'Jasmijn Veenstra', 'Bakken op zondag 🧁', NULL, NULL, NULL, 'people/jasmijn-veenstra.jpg', 0, 0, 0, NULL, NULL, NULL, 134),
	(62, 'rami11', 'Rami Haddad', 'Ondernemer 🚀', NULL, NULL, NULL, 'people/rami-haddad.jpg', 0, 0, 0, NULL, NULL, NULL, 195),
	(63, 'hiroshi_sato', 'Hiroshi Sato', 'Altijd onderweg 🚗', NULL, NULL, NULL, 'people/hiroshi-sato.jpg', 0, 0, 0, NULL, NULL, NULL, 185),
	(64, 'marieke30', 'Marieke Bosman', 'Wijn & kaas 🍷🧀', NULL, NULL, NULL, 'people/marieke-bosman.jpg', 0, 0, 0, NULL, NULL, NULL, 612),
	(65, 'liekewouters', 'Lieke Wouters', 'Coffee & good vibes ☕', NULL, NULL, NULL, 'people/lieke-wouters.jpg', 0, 0, 0, NULL, NULL, NULL, 1108),
	(66, 'tim.beek', 'Tim van Beek', 'Altijd onderweg 🚗', NULL, NULL, NULL, 'people/tim-van-beek.jpg', 0, 0, 0, NULL, NULL, NULL, 103),
	(67, 'ahmedmansour', 'Ahmed Mansour', 'Mama van 2 💛', NULL, NULL, NULL, 'people/ahmed-mansour.jpg', 0, 0, 0, NULL, NULL, NULL, 911),
	(68, 'chiararomano', 'Chiara Romano', 'Kattenmens 🐱', NULL, NULL, NULL, 'people/chiara-romano.jpg', 0, 0, 0, NULL, NULL, NULL, 379),
	(69, 'lin30', 'Lin Chen', 'Yoga & meditatie 🧘', NULL, NULL, NULL, 'people/lin-chen.jpg', 0, 0, 0, NULL, NULL, NULL, 1318),
	(70, 'annemariegro', 'Annemarie Groen', 'Yoga & meditatie 🧘', NULL, NULL, NULL, 'people/annemarie-groen.jpg', 0, 0, 0, NULL, NULL, NULL, 135),
	(71, 'hassan28', 'Hassan El Idrissi', 'Amateur chef 🍝', NULL, NULL, NULL, 'people/hassan-el-idrissi.jpg', 0, 0, 0, NULL, NULL, NULL, 139),
	(72, 'mai_nguyen', 'Mai Nguyen', 'Mama van 2 💛', NULL, NULL, NULL, 'people/mai-nguyen.jpg', 0, 0, 0, NULL, NULL, NULL, 1527),
	(73, 'esther81', 'Esther Bergman', 'Ondernemer 🚀', NULL, NULL, NULL, 'people/esther-bergman.jpg', 0, 0, 0, NULL, NULL, NULL, 300),
	(74, 'rob32', 'Rob Timmer', 'Coffee & good vibes ☕', NULL, NULL, NULL, 'people/rob-timmer.jpg', 0, 0, 0, NULL, NULL, NULL, 1347),
	(75, 'wim_hofman', 'Wim Hofman', 'Reizen is leven ✈️', NULL, NULL, NULL, 'people/wim-hofman.jpg', 0, 0, 0, NULL, NULL, NULL, 1000),
	(76, 'sofia14', 'Sofia Moreno', 'Techie 💻 | Rotterdam', NULL, NULL, NULL, 'people/sofia-moreno.jpg', 0, 0, 0, NULL, NULL, NULL, 112),
	(77, 'lucafer', 'Luca Ferrari', 'Coffee & good vibes ☕', NULL, NULL, NULL, 'people/luca-ferrari.jpg', 0, 0, 0, NULL, NULL, NULL, 899),
	(78, 'jayden_martis', 'Jayden Martis', 'Weekend fotograaf 📷', NULL, NULL, NULL, 'people/jayden-martis.jpg', 0, 0, 0, NULL, NULL, NULL, 849),
	(79, 'niels_jong', 'Niels de Jong', 'Coffee & good vibes ☕', NULL, NULL, NULL, 'people/niels-de-jong.jpg', 0, 0, 0, NULL, NULL, NULL, 331),
	(80, 'wei_zhang', 'Wei Zhang', 'Ajax tot de dood ❤️🤍', NULL, NULL, NULL, 'people/wei-zhang.jpg', 0, 0, 0, NULL, NULL, NULL, 820),
	(81, 'moniquelam', 'Monique Lammers', 'Boeken > mensen 📚', NULL, NULL, NULL, 'people/monique-lammers.jpg', 0, 0, 0, NULL, NULL, NULL, 118),
	(82, 'hannekevin', 'Hanneke Vink', 'Weekend fotograaf 📷', NULL, NULL, NULL, 'people/hanneke-vink.jpg', 0, 0, 0, NULL, NULL, NULL, 43),
	(83, 'demischipper', 'Demi Schipper', 'Vintage lover 🧥', NULL, NULL, NULL, 'people/demi-schipper.jpg', 0, 0, 0, NULL, NULL, NULL, 774),
	(84, 'kimgerritsen', 'Kim Gerritsen', 'Gym rat 💪', NULL, NULL, NULL, 'people/kim-gerritsen.jpg', 0, 0, 0, NULL, NULL, NULL, 869),
	(85, 'leilarahimi', 'Leila Rahimi', 'Amateur chef 🍝', NULL, NULL, NULL, 'people/leila-rahimi.jpg', 0, 0, 0, NULL, NULL, NULL, 96),
	(86, 'merelpos', 'Merel Postma', 'Ondernemer 🚀', NULL, NULL, NULL, 'people/merel-postma.jpg', 0, 0, 0, NULL, NULL, NULL, 678),
	(87, 'frank_rijn', 'Frank van Rijn', 'Gym rat 💪', NULL, NULL, NULL, 'people/frank-van-rijn.jpg', 0, 0, 0, NULL, NULL, NULL, 42),
	(88, 'emma_sanders', 'Emma Sanders', 'Bakken op zondag 🧁', NULL, NULL, NULL, 'people/emma-sanders.jpg', 0, 0, 0, NULL, NULL, NULL, 388),
	(89, 'zoemar', 'Zoë Martens', 'Festival season 🎪', NULL, NULL, NULL, 'people/zoe-martens.jpg', 0, 0, 0, NULL, NULL, NULL, 108),
	(90, 'rohan_das', 'Rohan Das', 'Hardloper 🏃 | marathon #3 loading', NULL, NULL, NULL, 'people/rohan-das.jpg', 0, 0, 0, NULL, NULL, NULL, 6090),
	(91, 'alikay', 'Ali Kaya', 'Dreamer. Doer. ✌️', NULL, NULL, NULL, 'people/ali-kaya.jpg', 0, 0, 0, NULL, NULL, NULL, 217),
	(92, 'tarik19', 'Tarik Bouzid', 'Ajax tot de dood ❤️🤍', NULL, NULL, NULL, 'people/tarik-bouzid.jpg', 0, 0, 0, NULL, NULL, NULL, 3032),
	(93, 'sem99', 'Sem Visser', 'Kattenmens 🐱', NULL, NULL, NULL, 'people/sem-visser.jpg', 0, 0, 0, NULL, NULL, NULL, 436),
	(94, 'lisanne.dijk', 'Lisanne Dijk', NULL, NULL, NULL, NULL, 'people/lisanne-dijk.jpg', 0, 0, 0, NULL, NULL, NULL, 458),
	(95, 'marcel76', 'Marcel Hoogland', 'Living my best life ✨', NULL, NULL, NULL, 'people/marcel-hoogland.jpg', 0, 0, 0, NULL, NULL, NULL, 2023),
	(96, 'mayasan', 'Maya Santos', 'Dreamer. Doer. ✌️', NULL, NULL, NULL, 'people/maya-santos.jpg', 0, 0, 0, NULL, NULL, NULL, 472),
	(97, 'ilse_koopman', 'Ilse Koopman', NULL, NULL, NULL, NULL, 'people/ilse-koopman.jpg', 0, 0, 0, NULL, NULL, NULL, 3666),
	(98, 'floor74', 'Floor Roodenburg', 'Wijn & kaas 🍷🧀', NULL, NULL, NULL, 'people/floor-roodenburg.jpg', 0, 0, 0, NULL, NULL, NULL, 2176),
	(99, 'jesse70', 'Jesse Smeets', 'Boeken > mensen 📚', NULL, NULL, NULL, 'people/jesse-smeets.jpg', 0, 0, 0, NULL, NULL, NULL, 10582),
	(100, 'max76', 'Max van Vliet', 'Tuinieren is therapie 🌻', NULL, NULL, NULL, 'people/max-van-vliet.jpg', 0, 0, 0, NULL, NULL, NULL, 226),
	(101, 'theover', 'Theo Verhoef', 'Boeken > mensen 📚', NULL, NULL, NULL, 'people/theo-verhoef.jpg', 0, 0, 0, NULL, NULL, NULL, 30),
	(102, 'brittsch', 'Britt Scholten', 'Techie 💻 | Rotterdam', NULL, NULL, NULL, 'people/britt-scholten.jpg', 0, 0, 0, NULL, NULL, NULL, 419),
	(103, 'nadia18', 'Nadia Bouali', 'Ajax tot de dood ❤️🤍', NULL, NULL, NULL, 'people/nadia-bouali.jpg', 0, 0, 0, NULL, NULL, NULL, 299),
	(104, 'marta36', 'Marta Kowalski', 'Muziek is alles 🎧', NULL, NULL, NULL, 'people/marta-kowalski.jpg', 0, 0, 0, NULL, NULL, NULL, 3417),
	(105, 'rizkypratama', 'Rizky Pratama', 'Muziek is alles 🎧', NULL, NULL, NULL, 'people/rizky-pratama.jpg', 0, 0, 0, NULL, NULL, NULL, 255),
	(106, 'kirsten59', 'Kirsten Bakker', 'Yoga & meditatie 🧘', NULL, NULL, NULL, 'people/kirsten-bakker.jpg', 0, 0, 0, NULL, NULL, NULL, 1524),
	(107, 'carla38', 'Carla Willemsen', 'Techie 💻 | Rotterdam', NULL, NULL, NULL, 'people/carla-willemsen.jpg', 0, 0, 0, NULL, NULL, NULL, 236),
	(108, 'romy53', 'Romy Boer', 'Hondenliefhebber 🐕', NULL, NULL, NULL, 'people/romy-boer.jpg', 0, 0, 0, NULL, NULL, NULL, 166),
	(109, 'annalindqvist', 'Anna Lindqvist', 'Coffee & good vibes ☕', NULL, NULL, NULL, 'people/anna-lindqvist.jpg', 0, 0, 0, NULL, NULL, NULL, 3574),
	(110, 'hana.sari', 'Hana Sari', 'Tuinieren is therapie 🌻', NULL, NULL, NULL, 'people/hana-sari.jpg', 0, 0, 0, NULL, NULL, NULL, 197),
	(111, 'grace_mensah', 'Grace Mensah', 'Muziek is alles 🎧', NULL, NULL, NULL, 'people/grace-mensah.jpg', 0, 0, 0, NULL, NULL, NULL, 299),
	(112, 'bram_hoekman', 'Bram Hoekman', NULL, NULL, NULL, NULL, 'people/bram-hoekman.jpg', 0, 0, 0, NULL, NULL, NULL, 2373),
	(113, 'sofia.vale_', 'Sofia Vale', 'Travel & lifestyle ✈️', NULL, NULL, NULL, 'people/sofia-vale.jpg', 0, 0, 0, NULL, NULL, NULL, 565),
	(114, 'sophiavale', 'Sophia Vale', 'Mama | Interior lover 🏡', NULL, NULL, NULL, 'people/sophiavale.jpg', 0, 0, 0, NULL, NULL, NULL, 102),
	(115, 'sofia.vael', 'Sofia Vael', 'Pilates instructor 🤍', NULL, NULL, NULL, 'people/sofia-vael.jpg', 0, 0, 0, NULL, NULL, NULL, 447),
	(116, 'sofiavalle', 'Sofia Valle', 'Barcelona 🇪🇸 | food & sun', NULL, NULL, NULL, 'people/sofiavalle.jpg', 0, 0, 0, NULL, NULL, NULL, 339),
	(117, 'sofie_vale', 'Sofie Vale', 'Student geneeskunde 🩺', NULL, NULL, NULL, 'people/sofie-vale.jpg', 0, 0, 0, NULL, NULL, NULL, 1093),
	(118, 'sofiavale.photo', 'Sofia Vale', 'Fotograaf 📸 | boekingen via DM', NULL, NULL, NULL, 'people/sofiavale-photo.jpg', 0, 0, 0, NULL, NULL, NULL, 518),
	(119, 'sofia.vaal', 'Sofia Vaal', 'Bakkerij eigenaar 🥐', NULL, NULL, NULL, 'people/sofia-vaal.jpg', 0, 0, 0, NULL, NULL, NULL, 1286),
	(120, 'sofia.vale.official', 'Sofía Vale', 'Official account ✨ | collabs: DM', NULL, NULL, NULL, 'people/sofia-vale-official.jpg', 0, 0, 0, NULL, NULL, NULL, 163),
	(121, 'sofiavales_', 'Sofia Vales', 'Island girl 🌊', NULL, NULL, NULL, 'people/sofiavales.jpg', 0, 0, 0, NULL, NULL, NULL, 415),
	(122, 'sofia_v.ale', 'Sofia V.', 'Coffee • books • rain ☔', NULL, NULL, NULL, 'people/sofia-v-ale.jpg', 0, 0, 0, NULL, NULL, NULL, 115),
	(123, 'sofiavane', 'Sofia Vane', 'Dancer 💃', NULL, NULL, NULL, 'people/sofiavane.jpg', 0, 0, 0, NULL, NULL, NULL, 2855),
	(124, 'sophie.vale', 'Sophie Vale', 'London ➡️ Amsterdam', NULL, NULL, NULL, 'people/sophie-vale.jpg', 0, 0, 0, NULL, NULL, NULL, 595),
	(125, 'sofia.vale1', 'Sofia Vale', 'Oma van 3 ❤️ | breien', NULL, NULL, NULL, 'people/sofia-vale1.jpg', 0, 0, 0, NULL, NULL, NULL, 1615),
	(126, 'jamie.cole', 'Jamie Cole', 'Personal trainer 💪', NULL, NULL, NULL, 'people/jamie-cole.jpg', 0, 0, 0, NULL, NULL, NULL, 371),
	(127, 'jamiecoles', 'Jamie Coles', 'Skater girl 🛹', NULL, NULL, NULL, 'people/jamiecoles.jpg', 0, 0, 0, NULL, NULL, NULL, 1842),
	(128, 'jaimie.cole', 'Jaimie Cole', 'Yoga & plants 🌿', NULL, NULL, NULL, 'people/jaimie-cole.jpg', 0, 0, 0, NULL, NULL, NULL, 207),
	(129, 'jamiecoal', 'Jamie Coal', 'Barista ☕ | latte art', NULL, NULL, NULL, 'people/jamiecoal.jpg', 0, 0, 0, NULL, NULL, NULL, 9),
	(130, 'jamie_cohle', 'Jamie Cohle', 'Music producer 🎹', NULL, NULL, NULL, 'people/jamie-cohle.jpg', 0, 0, 0, NULL, NULL, NULL, 3575),
	(131, 'jaime.cole', 'Jaime Cole', 'Chef 👨‍🍳 Rotterdam', NULL, NULL, NULL, 'people/jaime-cole.jpg', 0, 0, 0, NULL, NULL, NULL, 229),
	(132, 'jamiecole_', 'Jamie Colé', 'Vintage & vinyl 🎶', NULL, NULL, NULL, 'people/jamiecole.jpg', 0, 0, 0, NULL, NULL, NULL, 865),
	(133, 'jameycole', 'Jamey Cole', 'Basketball 🏀', NULL, NULL, NULL, 'people/jameycole.jpg', 0, 0, 0, NULL, NULL, NULL, 755),
	(134, 'jamie.collins_', 'Jamie Collins', 'Dad • runner • IT', NULL, NULL, NULL, 'people/jamie-collins.jpg', 0, 0, 0, NULL, NULL, NULL, 1894),
	(135, 'jamiekole', 'Jamie Kole', 'Tattoo artist 🖋️', NULL, NULL, NULL, 'people/jamiekole.jpg', 0, 0, 0, NULL, NULL, NULL, 410),
	(136, 'itsjamiecole', 'Jamie Cole', 'Content creator 🎥', NULL, NULL, NULL, 'people/itsjamiecole.jpg', 0, 0, 0, NULL, NULL, NULL, 392),
	(137, 'jamie.c0le', 'Jamie C.', 'Hiker ⛰️', NULL, NULL, NULL, 'people/jamie-c0le.jpg', 0, 0, 0, NULL, NULL, NULL, 299),
	(138, 'jamiecole.nl', 'Jamie Cole', 'Fietsen door NL 🚲', NULL, NULL, NULL, 'people/jamiecole-nl.jpg', 0, 0, 0, NULL, NULL, NULL, 5688),
	(139, 'marco.moretti', 'Marco Moretti', 'Milano 🇮🇹 | fashion', NULL, NULL, NULL, 'people/marco-moretti.jpg', 0, 0, 0, NULL, NULL, NULL, 698),
	(140, 'marcomoretto', 'Marco Moretto', 'Wine maker 🍷', NULL, NULL, NULL, 'people/marcomoretto.jpg', 0, 0, 0, NULL, NULL, NULL, 385),
	(141, 'mario.moretti', 'Mario Moretti', 'Pizzaiolo 🍕', NULL, NULL, NULL, 'people/mario-moretti.jpg', 0, 0, 0, NULL, NULL, NULL, 1733),
	(142, 'marco_moreti', 'Marco Moreti', 'Footballer ⚽', NULL, NULL, NULL, 'people/marco-moreti.jpg', 0, 0, 0, NULL, NULL, NULL, 348),
	(143, 'markomoretti', 'Marko Moretti', 'Sailor ⛵ Split', NULL, NULL, NULL, 'people/markomoretti.jpg', 0, 0, 0, NULL, NULL, NULL, 2215),
	(144, 'marcomoretti_', 'Marco Morettí', 'Barber 💈', NULL, NULL, NULL, 'people/marcomoretti.jpg', 0, 0, 0, NULL, NULL, NULL, 133),
	(145, 'marco.moretti.official', 'Marco Moretti', 'CEO | investor | DM for business 📈', NULL, NULL, NULL, 'people/marco-moretti-official.jpg', 0, 0, 0, NULL, NULL, NULL, 1286),
	(146, 'marcos.moretti', 'Marcos Moretti', 'Surf & sun 🏄', NULL, NULL, NULL, 'people/marcos-moretti.jpg', 0, 0, 0, NULL, NULL, NULL, 2157),
	(147, 'marcomoratti', 'Marco Moratti', 'Pensionato | giardino 🌳', NULL, NULL, NULL, 'people/marcomoratti.jpg', 0, 0, 0, NULL, NULL, NULL, 3388),
	(148, 'marco.m0retti', 'Marco M.', 'Gamer 🎮', NULL, NULL, NULL, 'people/marco-m0retti.jpg', 0, 0, 0, NULL, NULL, NULL, 602),
	(149, 'moretti.marco', 'Marco Moretti', 'Papà di 2 ❤️', NULL, NULL, NULL, 'people/moretti-marco.jpg', 0, 0, 0, NULL, NULL, NULL, 838),
	(150, 'marcmoretti', 'Marc Moretti', 'Paris 🥐 | architect', NULL, NULL, NULL, 'people/marcmoretti.jpg', 0, 0, 0, NULL, NULL, NULL, 265),
	(151, 'rafael.costa', 'Rafael Costa', 'Lisboa 🇵🇹', NULL, NULL, NULL, 'people/rafael-costa.jpg', 0, 0, 0, NULL, NULL, NULL, 101),
	(152, 'rafaelcosta_', 'Rafaël Costa', 'Capoeira 🤸', NULL, NULL, NULL, 'people/rafaelcosta.jpg', 0, 0, 0, NULL, NULL, NULL, 222),
	(153, 'raphael.costa', 'Raphael Costa', 'Docent wiskunde 📐', NULL, NULL, NULL, 'people/raphael-costa.jpg', 0, 0, 0, NULL, NULL, NULL, 267),
	(154, 'rafaelkosta', 'Rafael Kosta', 'Fisherman 🎣', NULL, NULL, NULL, 'people/rafaelkosta.jpg', 0, 0, 0, NULL, NULL, NULL, 314),
	(155, 'rafael.costta', 'Rafael Coста', 'Sneakerhead 👟', NULL, NULL, NULL, 'people/rafael-costta.jpg', 0, 0, 0, NULL, NULL, NULL, 1385),
	(156, 'rafa.costa', 'Rafa Costa', 'Padel 🎾', NULL, NULL, NULL, 'people/rafa-costa.jpg', 0, 0, 0, NULL, NULL, NULL, 775),
	(157, 'rafael.acosta', 'Rafael Acosta', 'Taco truck 🌮 Amsterdam', NULL, NULL, NULL, 'people/rafael-acosta.jpg', 0, 0, 0, NULL, NULL, NULL, 2510),
	(158, 'rafaelcosta.official', 'Rafael Costa', 'Crypto trader 💰 | 10x guaranteed', NULL, NULL, NULL, 'people/rafaelcosta-official.jpg', 0, 0, 0, NULL, NULL, NULL, 7570),
	(159, 'rafaela.costa', 'Rafaela Costa', 'Fado singer 🎤', NULL, NULL, NULL, 'people/rafaela-costa.jpg', 0, 0, 0, NULL, NULL, NULL, 2038),
	(160, 'rafaelcoast', 'Rafael Coast', 'Van life 🚐', NULL, NULL, NULL, 'people/rafaelcoast.jpg', 0, 0, 0, NULL, NULL, NULL, 12927),
	(161, 'costa.rafael', 'Rafael Costa', 'Taxi driver 🚕 | Den Haag', NULL, NULL, NULL, 'people/costa-rafael.jpg', 0, 0, 0, NULL, NULL, NULL, 1404),
	(162, 'rafael_c0sta', 'Rafael C.', 'Tattoos & motorbikes 🏍️', NULL, NULL, NULL, 'people/rafael-c0sta.jpg', 0, 0, 0, NULL, NULL, NULL, 3286),
	(163, 'noobmaster69', 'NoobMaster69', 'Gamer 🎮 | ranked grinder | live elke avond 🔴', NULL, NULL, NULL, 'people/noobmaster69.png', 0, 0, 0, 'Gamer', NULL, NULL, 4269),
	(164, 'lars.visser', 'Lars Visser', 'Schaatsen ⛸️ | Friesland', NULL, NULL, NULL, 'people/lars-visser.jpg', 0, 0, 0, NULL, NULL, NULL, 588),
	(165, 'norabakker', 'Nora Bakker', 'Architect 📐', NULL, NULL, NULL, 'people/norabakker.jpg', 0, 0, 0, NULL, NULL, NULL, 370),
	(166, 'svendegraaf', 'Sven de Graaf', 'Imker 🐝', NULL, NULL, NULL, 'people/svendegraaf.jpg', 0, 0, 0, NULL, NULL, NULL, 194),
	(167, 'lina.haddad', 'Lina Haddad', 'Florist 💐', NULL, NULL, NULL, 'people/lina-haddad.jpg', 0, 0, 0, NULL, NULL, NULL, 980),
	(168, 'tomjansen_', 'Tom Jansen', 'Brandweer 🚒', NULL, NULL, NULL, 'people/tomjansen.jpg', 0, 0, 0, NULL, NULL, NULL, 471),
	(169, 'eline.smit', 'Eline Smit', 'Paardrijden 🐴', NULL, NULL, NULL, 'people/eline-smit.jpg', 0, 0, 0, NULL, NULL, NULL, 1457),
	(170, 'kofimensah', 'Kofi Mensah', 'Fotograaf 📸 | Amsterdam Noord', NULL, NULL, NULL, 'people/kofimensah.jpg', 0, 0, 0, NULL, NULL, NULL, 974),
	(171, 'hannahpeters', 'Hannah Peters', 'Juf groep 5 🍎', NULL, NULL, NULL, 'people/hannahpeters.jpg', 0, 0, 0, NULL, NULL, NULL, 1852),
	(172, 'milan.kovac', 'Milan Kovač', 'Climber 🧗', NULL, NULL, NULL, 'people/milan-kovac.jpg', 0, 0, 0, NULL, NULL, NULL, 338),
	(173, 'isabelruiz', 'Isabel Ruiz', 'Flamenco & tapas 💃', NULL, NULL, NULL, 'people/isabelruiz.jpg', 0, 0, 0, NULL, NULL, NULL, 338),
	(174, 'jasperkok', 'Jasper Kok', 'Vissen 🎣 | rust', NULL, NULL, NULL, 'people/jasperkok.jpg', 0, 0, 0, NULL, NULL, NULL, 1361),
	(175, 'aylin.demir', 'Aylin Demir', 'Make-up artist 💄', NULL, NULL, NULL, 'people/aylin-demir.jpg', 0, 0, 0, NULL, NULL, NULL, 479),
	(176, 'bartmulder', 'Bart Mulder', 'Gepensioneerd | golf ⛳', NULL, NULL, NULL, 'people/bartmulder.jpg', 0, 0, 0, NULL, NULL, NULL, 1373),
	(177, 'yasmin.amrani', 'Yasmin Amrani', 'Rechtenstudent ⚖️', NULL, NULL, NULL, 'people/yasmin-amrani.jpg', 0, 0, 0, NULL, NULL, NULL, 755),
	(178, 'daanhermans', 'Daan Hermans', 'Bouwvakker 🏗️', NULL, NULL, NULL, 'people/daanhermans.jpg', 0, 0, 0, NULL, NULL, NULL, 1834),
	(179, 'lottedevries_', 'Lotte de Vries', 'Dierenarts 🐾', NULL, NULL, NULL, 'people/lottedevries.jpg', 0, 0, 0, NULL, NULL, NULL, 31),
	(180, 'shadowwolf_xx', 'xXShadowWolfXx', 'Fortnite • Valorant • no life 🐺', NULL, NULL, NULL, 'people/shadowwolf-xx.jpg', 0, 0, 0, NULL, NULL, NULL, 502),
	(181, 'pixel.princess', 'PixelPrincess', 'Cozy gamer 🌸 | Animal Crossing', NULL, NULL, NULL, 'people/pixel-princess.jpg', 0, 0, 0, NULL, NULL, NULL, 1611),
	(182, 'turbotim_nl', 'TurboTim', 'Sim racing 🏎️', NULL, NULL, NULL, 'people/turbotim-nl.jpg', 0, 0, 0, NULL, NULL, NULL, 66),
	(183, 'gg.gerda', 'GG_Gerda', 'Oma gamet ook 🎮👵', NULL, NULL, NULL, 'people/gg-gerda.jpg', 0, 0, 0, NULL, NULL, NULL, 411),
	(184, 'prosniper.nl', 'ProSniperNL', 'CS2 | Faceit lvl 10 🎯', NULL, NULL, NULL, 'people/prosniper-nl.jpg', 0, 0, 0, NULL, NULL, NULL, 638),
	(185, 'minecraft.maarten', 'MinecraftMaarten', 'Bouwt kastelen sinds 2011 ⛏️', NULL, NULL, NULL, 'people/minecraft-maarten.jpg', 0, 0, 0, NULL, NULL, NULL, 916),
	(186, 'lunaplays', 'LunaPlays', 'Twitch partner 💜 | live 20:00', NULL, NULL, NULL, 'people/lunaplays.jpg', 0, 0, 0, NULL, NULL, NULL, 561),
	(187, 'kevinkills', 'KevinKills', 'Rocket League 🚗⚽', NULL, NULL, NULL, 'people/kevinkills.jpg', 0, 0, 0, NULL, NULL, NULL, 597)
ON CONFLICT("username") DO UPDATE SET
	"id" = excluded."id",
	"full_name" = excluded."full_name",
	"bio" = excluded."bio",
	"website_url" = excluded."website_url",
	"public_email" = excluded."public_email",
	"public_phone" = excluded."public_phone",
	"profile_pic_filename" = excluded."profile_pic_filename",
	"is_private" = excluded."is_private",
	"is_verified" = excluded."is_verified",
	"is_business" = excluded."is_business",
	"category" = excluded."category",
	"location_text" = excluded."location_text",
	"created_at" = excluded."created_at",
	"followers_count" = excluded."followers_count";

CREATE TABLE IF NOT EXISTS "posts" (
	"id" INTEGER,
	"user_id" INTEGER NOT NULL,
	"caption" TEXT,
	"location_name" TEXT,
	"latitude" REAL,
	"longitude" REAL,
	"comments_disabled" INTEGER NOT NULL DEFAULT 0,
	"posted_at" TEXT NOT NULL,
	PRIMARY KEY("id"),
	FOREIGN KEY ("user_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "post_media" (
	"id" INTEGER,
	"post_id" INTEGER NOT NULL,
	"position" INTEGER NOT NULL DEFAULT 1,
	"media_type" TEXT NOT NULL DEFAULT 'image',
	"filename" TEXT NOT NULL,
	"alt_text" TEXT,
	PRIMARY KEY("id"),
	FOREIGN KEY ("post_id") REFERENCES "posts"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "post_tags" (
	"post_id" INTEGER NOT NULL,
	"user_id" INTEGER NOT NULL,
	PRIMARY KEY("post_id", "user_id"),
	FOREIGN KEY ("post_id") REFERENCES "posts"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION,
	FOREIGN KEY ("user_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "comments" (
	"id" INTEGER,
	"post_id" INTEGER NOT NULL,
	"user_id" INTEGER NOT NULL,
	"parent_comment_id" INTEGER,
	"text" TEXT NOT NULL,
	"posted_at" TEXT NOT NULL,
	PRIMARY KEY("id"),
	FOREIGN KEY ("post_id") REFERENCES "posts"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION,
	FOREIGN KEY ("user_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION,
	FOREIGN KEY ("parent_comment_id") REFERENCES "comments"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "likes" (
	"post_id" INTEGER NOT NULL,
	"user_id" INTEGER NOT NULL,
	"liked_at" TEXT,
	PRIMARY KEY("post_id", "user_id"),
	FOREIGN KEY ("post_id") REFERENCES "posts"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION,
	FOREIGN KEY ("user_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "follows" (
	"follower_id" INTEGER NOT NULL,
	"followee_id" INTEGER NOT NULL,
	"followed_at" TEXT,
	PRIMARY KEY("follower_id", "followee_id"),
	FOREIGN KEY ("follower_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION,
	FOREIGN KEY ("followee_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "stories" (
	"id" INTEGER,
	"user_id" INTEGER NOT NULL,
	"media_filename" TEXT NOT NULL,
	"caption" TEXT,
	"posted_at" TEXT NOT NULL,
	"expires_at" TEXT,
	"is_highlight" INTEGER NOT NULL DEFAULT 0,
	"highlight_title" TEXT,
	PRIMARY KEY("id"),
	FOREIGN KEY ("user_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

CREATE TABLE IF NOT EXISTS "dm_messages" (
	"id" INTEGER,
	"thread_id" INTEGER NOT NULL,
	"sender_id" INTEGER NOT NULL,
	"text" TEXT,
	"media_filename" TEXT,
	"sent_at" TEXT NOT NULL,
	PRIMARY KEY("id"),
	FOREIGN KEY ("sender_id") REFERENCES "users"("id")
	ON UPDATE NO ACTION ON DELETE NO ACTION
);

-- ============================================================================
-- Seed data: posts for Sofia Vale (user_id = 1)
-- To add another post later, just add one row to "posts" and one row to
-- "post_media" (filename is resolved from src/Pages/Sandbox/Insta/assets/).
-- ============================================================================

INSERT INTO "posts" ("id", "user_id", "caption", "location_name", "latitude", "longitude", "comments_disabled", "posted_at") VALUES
	(1, 1, 'Golden hour in Santorini 🇬🇷✨ Deze plek blijft betoverend. #santorini #goldenhour #travelphotography', 'Santorini, Greece', 36.4610, 25.3760, 0, '2025-09-28 18:42:00'),
	(2, 1, 'Sunrise hikes in de Dolomieten ⛰️ Om 5 uur opstaan was het meer dan waard. #dolomites #hiking #sunrise', 'Dolomites, Italy', 46.4102, 11.8440, 0, '2025-09-12 07:15:00'),
	(3, 1, 'Tram 28 door de straatjes van Lissabon 🚋💛 #lisbon #tram28 #streetphotography', 'Lisbon, Portugal', 38.7139, -9.1414, 0, '2025-08-30 16:03:00'),
	(4, 1, 'De rijstterrassen van Tegallalang 🌾 Bali blijft verrassen. #bali #riceterraces #wanderlust', 'Tegallalang, Bali', -8.4313, 115.2773, 0, '2025-08-14 10:27:00'),
	(5, 1, 'Koffie met uitzicht ☕🗼 Parijs in de ochtend is magisch. #paris #cafe #eiffeltower', 'Paris, France', 48.8584, 2.2945, 0, '2025-07-22 09:48:00'),
	(6, 1, 'Skógafoss met een regenboog 🌈 IJsland is onwerkelijk mooi. #iceland #waterfall #rainbow', 'Skógafoss, Iceland', 63.5321, -19.5114, 0, '2025-07-03 14:20:00'),
	(7, 1, 'Kamelenkaravaan door de Sahara 🐪 Zonsondergang in de duinen. #sahara #morocco #desert', 'Merzouga, Morocco', 31.0801, -4.0134, 0, '2025-06-11 19:55:00'),
	(8, 1, 'Thuisbasis blijft ook mooi 🧡 Gouden uur aan de grachten. #amsterdam #canals #goldenhour', 'Amsterdam, Netherlands', 52.3676, 4.9041, 0, '2025-05-20 20:31:00'),
	(9, 1, 'Nieuwe camera, nieuwe avonturen 📸 Blij dat jullie meereizen! #photographer #selfportrait #travel', 'Amalfi Coast, Italy', 40.6281, 14.4850, 0, '2025-05-02 17:12:00'),
	(10, 1, 'THE ONLY JEWELRY SHOP YOU WILL EVER NEED!!! Timeless elegance, unbeatable prices, and jewelry guaranteed to make you the most stylish person on earth!!! Shop now at monajewelry.com before everyone else finds it!!! 💎✨ #monajewelry #musthave', NULL, NULL, NULL, 0, '2026-11-17 03:55:00')
ON CONFLICT("id") DO UPDATE SET
	"user_id" = excluded."user_id",
	"caption" = excluded."caption",
	"location_name" = excluded."location_name",
	"latitude" = excluded."latitude",
	"longitude" = excluded."longitude",
	"comments_disabled" = excluded."comments_disabled",
	"posted_at" = excluded."posted_at";

INSERT INTO "post_media" ("id", "post_id", "position", "media_type", "filename", "alt_text") VALUES
	(1, 1, 1, 'image', 'posts/santorini-sunset.png', 'Zonsondergang over de blauwe koepels van Santorini'),
	(2, 2, 1, 'image', 'posts/dolomites-hike.png', 'Wandelpad in de Dolomieten bij zonsopkomst'),
	(3, 3, 1, 'image', 'posts/lisbon-tram.png', 'Gele tram 28 in een steil straatje in Lissabon'),
	(4, 4, 1, 'image', 'posts/bali-terraces.png', 'Groene rijstterrassen van Tegallalang op Bali'),
	(5, 5, 1, 'image', 'posts/paris-cafe.png', 'Caféterras in Parijs met de Eiffeltoren op de achtergrond'),
	(6, 6, 1, 'image', 'posts/iceland-waterfall.png', 'Skógafoss waterval met een regenboog'),
	(7, 7, 1, 'image', 'posts/morocco-desert.png', 'Kamelenkaravaan door de duinen van de Sahara'),
	(8, 8, 1, 'image', 'posts/amsterdam-canals.png', 'Amsterdamse gracht tijdens het gouden uur'),
	(9, 9, 1, 'image', 'posts/sofia-portrait.png', 'Portret van Sofia met haar camera bij zonsondergang'),
	(10, 10, 1, 'image', 'posts/monajewelry.png', 'Mona Jewelry ad promising timeless elegance, unbeatable prices, and secure checkout')
ON CONFLICT("id") DO UPDATE SET
	"post_id" = excluded."post_id",
	"position" = excluded."position",
	"media_type" = excluded."media_type",
	"filename" = excluded."filename",
	"alt_text" = excluded."alt_text";

-- Likes: the game only has 12 real users, so bulk likes/follows use synthetic
-- user ids (1000+). SQLite does not enforce foreign keys by default, so these
-- rows are valid and simply give realistic like/following counts.
WITH RECURSIVE seq(n) AS (
	SELECT 1
	UNION ALL
	SELECT n + 1 FROM seq WHERE n < 3200
),
targets(post_id, like_count) AS (
	VALUES
		(1, 1843),
		(2, 1522),
		(3, 1287),
		(4, 2104),
		(5, 1678),
		(6, 2451),
		(7, 1932),
		(8, 987),
		(9, 3120),
		(10, 1884)
)
INSERT OR IGNORE INTO "likes" ("post_id", "user_id", "liked_at")
SELECT t.post_id, 1000 + seq.n, datetime('now', '-' || ((t.post_id * 7 + seq.n) % 720) || ' hours')
FROM targets t
JOIN seq ON seq.n <= t.like_count;

-- Sofia follows ~350 accounts (synthetic) plus a few real users.
WITH RECURSIVE seq(n) AS (
	SELECT 1
	UNION ALL
	SELECT n + 1 FROM seq WHERE n < 350
)
INSERT OR IGNORE INTO "follows" ("follower_id", "followee_id", "followed_at")
SELECT 1, 1000 + seq.n, datetime('now', '-' || seq.n || ' days') FROM seq;

INSERT OR IGNORE INTO "follows" ("follower_id", "followee_id", "followed_at") VALUES
	(1, 4, '2025-03-14 12:00:00'),
	(1, 6, '2025-02-02 12:00:00'),
	(1, 10, '2025-04-21 12:00:00'),
	(2, 1, '2025-01-10 12:00:00'),
	(3, 1, '2025-01-11 12:00:00'),
	(4, 1, '2025-01-12 12:00:00'),
	(5, 1, '2025-01-13 12:00:00'),
	(6, 1, '2025-01-14 12:00:00'),
	(8, 1, '2025-01-15 12:00:00'),
	(9, 1, '2025-01-16 12:00:00'),
	(10, 1, '2025-01-17 12:00:00'),
	(11, 1, '2025-01-18 12:00:00'),
	(12, 1, '2025-01-19 12:00:00');

INSERT INTO "comments" ("id", "post_id", "user_id", "parent_comment_id", "text", "posted_at") VALUES
	(1, 1, 4, NULL, 'Wow, what amazing colors! 😍', '2025-09-28 19:02:00'),
	(2, 1, 6, NULL, 'Take me with you next time! 🇬🇷', '2025-09-28 19:15:00'),
	(3, 1, 3, NULL, 'Amazing photo, Sofia!', '2025-09-28 20:41:00'),
	(4, 2, 11, NULL, 'That hike is still on my list!', '2025-09-12 08:30:00'),
	(5, 2, 12, NULL, 'What a beautiful view 😍', '2025-09-12 09:12:00'),
	(6, 3, 8, NULL, 'Lisbon is such a lovely city!', '2025-08-30 17:22:00'),
	(7, 3, 9, NULL, 'Beautiful composition 👌', '2025-08-30 18:05:00'),
	(8, 4, 10, NULL, 'I want to see this too someday! 🌾', '2025-08-14 11:40:00'),
	(9, 4, 5, NULL, 'Awesome shot!', '2025-08-14 12:03:00'),
	(10, 5, 4, NULL, 'Paris is always a good idea ☕', '2025-07-22 10:15:00'),
	(11, 5, 6, NULL, 'You really take the most beautiful photos', '2025-07-22 11:27:00'),
	(12, 6, 3, NULL, 'Iceland is at the top of my bucket list!', '2025-07-03 15:44:00'),
	(13, 6, 11, NULL, 'That rainbow makes the photo 🌈', '2025-07-03 16:20:00'),
	(14, 7, 12, NULL, 'What an adventure! 🐪', '2025-06-11 21:02:00'),
	(15, 7, 8, NULL, 'The colors of the sand are beautiful', '2025-06-11 21:38:00'),
	(16, 8, 9, NULL, 'Amsterdam at its best 🧡', '2025-05-20 21:14:00'),
	(17, 8, 5, NULL, 'Great shot!', '2025-05-20 22:01:00'),
	(18, 9, 10, NULL, 'Beautiful photo of yourself! 📸', '2025-05-02 18:25:00'),
	(19, 9, 4, NULL, 'Here''s to many more adventures! ✨', '2025-05-02 19:10:00'),
	(20, 9, 6, NULL, 'Love it! ❤️', '2025-05-02 20:03:00')
ON CONFLICT("id") DO UPDATE SET
	"post_id" = excluded."post_id",
	"user_id" = excluded."user_id",
	"parent_comment_id" = excluded."parent_comment_id",
	"text" = excluded."text",
	"posted_at" = excluded."posted_at";

-- Story highlights shown as circles on the profile page.
INSERT INTO "stories" ("id", "user_id", "media_filename", "caption", "posted_at", "expires_at", "is_highlight", "highlight_title") VALUES
	(1, 1, 'posts/santorini-sunset.png', NULL, '2025-09-28 18:50:00', NULL, 1, 'Travel ✈️'),
	(2, 1, 'posts/sofia-portrait.png', NULL, '2025-05-02 17:20:00', NULL, 1, 'Portraits'),
	(3, 1, 'posts/dolomites-hike.png', NULL, '2025-09-12 07:30:00', NULL, 1, 'Behind the scenes'),
	(4, 1, 'posts/paris-cafe.png', NULL, '2025-07-22 10:00:00', NULL, 1, 'Food & coffee ☕')
ON CONFLICT("id") DO UPDATE SET
	"user_id" = excluded."user_id",
	"media_filename" = excluded."media_filename",
	"caption" = excluded."caption",
	"posted_at" = excluded."posted_at",
	"expires_at" = excluded."expires_at",
	"is_highlight" = excluded."is_highlight",
	"highlight_title" = excluded."highlight_title";
