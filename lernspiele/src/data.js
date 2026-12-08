/* ======================= LERNSPIELE FÜR SENIOREN: INHALTE =======================
   Zusätzlich zu den Inhalten von Kopf-Fit (../kopf-fit/src/data.js: SPRICH_L, LIEDER_L, GEGEN_L, PAARE_L,
   SAETZE_L, DAMALS_L, MAERCHEN_L, WISSEN_L, BILDER, GRUPPEN, ABLAUF, WAREN, TAGE, MONATE).
   Alle Namen hier beginnen mit D_, damit nichts mit Kopf-Fit zusammenstößt. */

const D_list = s => s.split(",").map(x => x.trim()).filter(Boolean);

/* ---------- Themen „von A bis Z“ (Beispiele für das Lösungsblatt) ---------- */
const D_ABC = {
  stadt: ["Stadt", "Aachen,Augsburg,Amsterdam,Berlin,Bonn,Bremen,Chemnitz,Celle,Cottbus,Dresden,Düsseldorf,Dortmund,Erfurt,Essen,Emden,Frankfurt,Freiburg,Flensburg,Görlitz,Göttingen,Gera,Hamburg,Hannover,Heidelberg,Ingolstadt,Innsbruck,Jena,Jerusalem,Kiel,Köln,Kassel,Leipzig,Lübeck,Lissabon,München,Mainz,Magdeburg,Nürnberg,Neuss,Neapel,Oldenburg,Osnabrück,Oslo,Potsdam,Paris,Passau,Quedlinburg,Rostock,Regensburg,Rom,Stuttgart,Schwerin,Saarbrücken,Trier,Tübingen,Tokio,Ulm,Uelzen,Venedig,Verden,Wien,Wiesbaden,Würzburg,Xanten,Xining,York,Zwickau,Zürich"],
  land: ["Land", "Albanien,Australien,Ägypten,Belgien,Brasilien,Bulgarien,Chile,China,Dänemark,Deutschland,England,Estland,Ecuador,Frankreich,Finnland,Griechenland,Großbritannien,Holland,Honduras,Indien,Italien,Irland,Japan,Jamaika,Kanada,Kroatien,Kenia,Litauen,Luxemburg,Lettland,Mexiko,Marokko,Norwegen,Neuseeland,Österreich,Oman,Polen,Portugal,Peru,Rumänien,Russland,Schweden,Spanien,Schweiz,Tschechien,Türkei,Thailand,Ungarn,Ukraine,Uruguay,Vietnam,Venezuela,Weißrussland,Jemen,Zypern,Simbabwe"],
  fluss: ["Fluss", "Aller,Alster,Amazonas,Bode,Donau,Dnjepr,Elbe,Ems,Eider,Fulda,Havel,Hunte,Isar,Inn,Ilm,Jagst,Jordan,Kocher,Kinzig,Lahn,Lech,Main,Mosel,Mississippi,Neckar,Nil,Oder,Oker,Pegnitz,Po,Regen,Rhein,Ruhr,Saale,Spree,Themse,Tiber,Unstrut,Ural,Vils,Weser,Werra,Wolga,Ybbs,Zschopau"],
  beruf: ["Beruf", "Arzt,Apotheker,Bäcker,Busfahrer,Chemiker,Dachdecker,Dolmetscher,Elektriker,Erzieher,Friseur,Förster,Gärtner,Glaser,Hebamme,Hausmeister,Imker,Ingenieur,Journalist,Juwelier,Koch,Kellner,Lehrer,Lokführer,Maurer,Metzger,Notar,Optiker,Pfarrer,Polizist,Postbote,Quizmaster,Richter,Schneider,Schornsteinfeger,Tischler,Tierarzt,Uhrmacher,Verkäufer,Winzer,Zahnarzt,Zimmermann,Xylophonspieler,Yogalehrer"],
  tier: ["Tier", "Affe,Adler,Ameise,Bär,Biber,Chamäleon,Dachs,Delfin,Esel,Elefant,Ente,Frosch,Fuchs,Gans,Giraffe,Hase,Hund,Igel,Iltis,Jaguar,Katze,Kuh,Löwe,Lama,Maus,Marder,Nashorn,Nachtigall,Otter,Ochse,Pferd,Pinguin,Qualle,Rabe,Reh,Schaf,Storch,Tiger,Taube,Uhu,Unke,Vielfraß,Wal,Wolf,Xerus,Yak,Zebra,Ziege"],
  pflanze: ["Pflanze", "Ahorn,Aster,Birke,Buche,Christrose,Chrysantheme,Dahlie,Distel,Eiche,Efeu,Flieder,Fichte,Gänseblümchen,Geranie,Hortensie,Holunder,Iris,Jasmin,Krokus,Kastanie,Linde,Lavendel,Lilie,Margerite,Mohn,Narzisse,Nelke,Orchidee,Oleander,Primel,Pfingstrose,Quitte,Rose,Ringelblume,Sonnenblume,Schneeglöckchen,Tulpe,Tanne,Ulme,Veilchen,Vergissmeinnicht,Weide,Wacholder,Ysop,Zinnie,Zypresse"],
  vornameF: ["Frauenname", "Anna,Agnes,Berta,Brigitte,Christa,Charlotte,Doris,Dora,Elke,Erika,Frieda,Gisela,Gerda,Helga,Hildegard,Ilse,Inge,Johanna,Jutta,Karin,Käthe,Lieselotte,Lotte,Margot,Monika,Nora,Olga,Petra,Paula,Renate,Rosemarie,Sabine,Sieglinde,Thea,Ursula,Uta,Vera,Waltraud,Xenia,Yvonne,Zita"],
  vornameM: ["Männername", "Albert,Anton,Bernd,Bruno,Carl,Christian,Dieter,Detlef,Emil,Erwin,Fritz,Franz,Günter,Gerhard,Hans,Heinz,Helmut,Ingo,Jürgen,Josef,Karl,Klaus,Ludwig,Lothar,Manfred,Max,Norbert,Otto,Oskar,Peter,Paul,Quirin,Rudolf,Rolf,Siegfried,Theo,Thomas,Udo,Uwe,Volker,Walter,Werner,Xaver,Yusuf,Zacharias"],
  obstgem: ["Obst/Gemüse", "Apfel,Aprikose,Ananas,Banane,Birne,Blumenkohl,Chicorée,Dattel,Dill,Erbse,Erdbeere,Feige,Fenchel,Gurke,Grapefruit,Himbeere,Heidelbeere,Ingwer,Johannisbeere,Kartoffel,Kirsche,Kohlrabi,Lauch,Linse,Mandarine,Möhre,Melone,Nektarine,Orange,Olive,Pflaume,Paprika,Quitte,Radieschen,Rhabarber,Spargel,Spinat,Stachelbeere,Tomate,Traube,Ugli,Vogelbeere,Weintraube,Wirsing,Zitrone,Zwiebel,Zucchini"],
  essen: ["Essen", "Apfelstrudel,Bratkartoffeln,Bratwurst,Currywurst,Dampfnudeln,Eintopf,Eisbein,Frikadelle,Fischbrötchen,Gulasch,Grünkohl,Hühnersuppe,Hackbraten,Jägerschnitzel,Kartoffelsalat,Klöße,Königsberger Klopse,Labskaus,Leberkäse,Maultaschen,Milchreis,Nudelsuppe,Ochsenschwanzsuppe,Omelett,Pfannkuchen,Pizza,Quarkkeulchen,Rouladen,Rührei,Sauerbraten,Spätzle,Schnitzel,Tomatensuppe,Toast,Ungarisches Gulasch,Vanillepudding,Weißwurst,Wiener Schnitzel,Zwiebelkuchen,Zander"],
  getraenk: ["Getränk", "Apfelsaft,Apfelschorle,Bier,Buttermilch,Cola,Cappuccino,Eistee,Espresso,Früchtetee,Glühwein,Grog,Holundersaft,Hagebuttentee,Ingwertee,Johannisbeersaft,Kaffee,Kakao,Kamillentee,Limonade,Milch,Malzbier,Mineralwasser,Orangensaft,Pfefferminztee,Punsch,Rotwein,Rhabarberschorle,Sekt,Saft,Tee,Tomatensaft,Vanillemilch,Wasser,Wein,Zitronenlimonade"],
  hobby: ["Hobby", "Angeln,Aquarellmalen,Basteln,Backen,Chorsingen,Dart,Doppelkopf,Eislaufen,Fotografieren,Fahrradfahren,Gärtnern,Gymnastik,Häkeln,Handarbeit,Instrument spielen,Joggen,Kegeln,Kochen,Kreuzworträtsel,Lesen,Malen,Musizieren,Nähen,Nordic Walking,Origami,Puzzeln,Quilten,Radfahren,Rätseln,Reisen,Schach,Singen,Stricken,Schwimmen,Tanzen,Töpfern,Tischtennis,Urlaub machen,Vögel beobachten,Wandern,Werken,Xylophon spielen,Yoga,Zeichnen,Zither spielen"],
  sport: ["Sportart", "Aerobic,Badminton,Basketball,Bogenschießen,Curling,Darts,Eiskunstlauf,Fechten,Fußball,Golf,Gymnastik,Handball,Hockey,Inlineskaten,Judo,Joggen,Kegeln,Karate,Leichtathletik,Minigolf,Marathon,Nordic Walking,Orientierungslauf,Polo,Pilates,Radfahren,Rudern,Reiten,Schwimmen,Segeln,Skifahren,Tennis,Tischtennis,Turnen,Unterwasserrugby,Volleyball,Wasserball,Wandern,Yoga,Zehnkampf"],
  kleidung: ["Kleidung", "Anzug,Anorak,Bluse,Badeanzug,Cardigan,Dirndl,Daunenjacke,Einteiler,Frack,Fliege,Gürtel,Hemd,Hose,Hut,Handschuh,Jacke,Jeans,Kleid,Krawatte,Kittel,Lederhose,Mantel,Mütze,Nachthemd,Overall,Pullover,Pantoffeln,Poncho,Rock,Regenmantel,Schal,Socken,Schürze,Strumpfhose,Trainingsanzug,T-Shirt,Unterhemd,Weste,Wollmütze,Zipfelmütze"],
  haushalt: ["Haushalt", "Abfalleimer,Bügeleisen,Besen,Bürste,Couchtisch,Dosenöffner,Eimer,Eierbecher,Föhn,Fernseher,Gabel,Geschirr,Handtuch,Herd,Kühlschrank,Kanne,Löffel,Lampe,Mixer,Messer,Nähkästchen,Ofen,Pfanne,Putzlappen,Quirl,Radio,Schere,Staubsauger,Teller,Topf,Tasse,Uhr,Untersetzer,Vase,Waschmaschine,Wecker,Zuckerdose"],
  garten: ["Garten", "Apfelbaum,Beet,Blumentopf,Brunnen,Dünger,Erde,Efeu,Gießkanne,Gartenzwerg,Hecke,Harke,Igel,Kompost,Liegestuhl,Laube,Maulwurf,Nistkasten,Obstbaum,Pflanze,Quelle,Rasen,Rechen,Schubkarre,Spaten,Teich,Tomate,Unkraut,Vogelhaus,Wasserschlauch,Zaun"],
  suess: ["Süßes", "Apfelkuchen,Berliner,Bienenstich,Bonbon,Christstollen,Donauwelle,Eis,Eierlikörtorte,Frankfurter Kranz,Gummibärchen,Hefezopf,Käsekuchen,Kekse,Lebkuchen,Marmorkuchen,Marzipan,Nusskuchen,Obsttorte,Pudding,Pralinen,Quarkkuchen,Rote Grütze,Schokolade,Streuselkuchen,Schwarzwälder Kirschtorte,Tiramisu,Vanillekipferl,Waffeln,Windbeutel,Zimtschnecke"],
  musik: ["Instrument", "Akkordeon,Banjo,Blockflöte,Cello,Dudelsack,Didgeridoo,E-Gitarre,Flöte,Fagott,Geige,Gitarre,Harfe,Horn,Harmonika,Kontrabass,Klavier,Klarinette,Laute,Mandoline,Mundharmonika,Orgel,Oboe,Pauke,Posaune,Querflöte,Rassel,Saxofon,Tuba,Trompete,Triangel,Trommel,Ukulele,Violine,Waldhorn,Xylophon,Zither"],
  verb: ["Tätigkeit", "arbeiten,angeln,backen,basteln,danken,duschen,essen,erzählen,fahren,fragen,gehen,gießen,helfen,hören,impfen,joggen,jubeln,kochen,kaufen,lachen,lesen,malen,nähen,öffnen,putzen,quatschen,rechnen,reden,schlafen,singen,tanzen,trinken,umarmen,verreisen,wandern,waschen,zählen,zeichnen"],
  eigensch: ["Eigenschaft", "aufmerksam,abenteuerlustig,bescheiden,besonnen,charmant,dankbar,ehrlich,fleißig,fröhlich,freundlich,geduldig,gesellig,hilfsbereit,humorvoll,ideenreich,jung geblieben,klug,kreativ,lustig,liebevoll,mutig,neugierig,offen,pünktlich,quirlig,ruhig,sportlich,sparsam,tapfer,treu,umsichtig,verlässlich,warmherzig,weise,zuverlässig,zufrieden"],
  gluck: ["Was glücklich macht", ""],
  frueher: ["Was es früher gab", "Ausziehtisch,Bollerwagen,Bohnerwachs,Dampflok,Dauerwelle,D-Mark,Einkaufsnetz,Fernsehtruhe,Grammofon,Gummitwist,Henkelmann,Isetta,Kohleofen,Käfer,Lochkarte,Milchkanne,Nierentisch,Petticoat,Plattenspieler,Rabattmarken,Rechenschieber,Schreibmaschine,Tante-Emma-Laden,Telefonzelle,Trabant,Waschbrett,Wählscheibe,Zinkwanne"]
};

/* ---------- Gedächtnis-Bilder: Thema → Bild|Name ---------- */
const D_MEM = {
  sport: ["Sport", "⚽|Fußball,🎾|Tennisball,🏓|Tischtennisschläger,🏸|Federball,🥊|Boxhandschuh,🏑|Hockeyschläger,⛳|Golffahne,🎳|Kegeln,🏀|Basketball,🏐|Volleyball,⛸️|Schlittschuh,🎿|Skier,🚲|Fahrrad,🏆|Pokal,🥇|Medaille,👟|Turnschuh,🩱|Badeanzug,🎯|Dartscheibe,🏹|Pfeil und Bogen,⛵|Segelboot,🛶|Kanu,🪁|Drachen,🥅|Tor,⏱️|Stoppuhr,🤿|Taucherbrille"],
  kueche: ["Küche", "🍳|Pfanne,🥄|Löffel,🍴|Messer und Gabel,🫖|Teekanne,☕|Kaffeetasse,🍽️|Teller,🧂|Salzstreuer,🥣|Schüssel,🫙|Einmachglas,🧈|Butter,🥚|Ei,🍞|Brot,🧀|Käse,🍰|Kuchen,🧊|Eiswürfel,🍯|Honigtopf,🥤|Becher,🧽|Schwamm,⏲️|Küchenwecker,🥛|Milch,🍋|Zitrone,🥖|Baguette"],
  garten: ["Garten", "🌻|Sonnenblume,🌷|Tulpe,🌹|Rose,🌳|Baum,🌲|Tanne,🍄|Pilz,🐌|Schnecke,🐝|Biene,🦋|Schmetterling,🐞|Marienkäfer,🪱|Wurm,🐦|Vogel,🦔|Igel,🍓|Erdbeere,🍅|Tomate,🥕|Karotte,🪴|Topfpflanze,🪣|Eimer,🌱|Keimling,🍂|Laub,🐸|Frosch,🌵|Kaktus,🍎|Apfel"],
  hof: ["Bauernhof", "🐄|Kuh,🐖|Schwein,🐓|Hahn,🐑|Schaf,🐐|Ziege,🐎|Pferd,🦆|Ente,🐕|Hund,🐈|Katze,🐇|Kaninchen,🐁|Maus,🚜|Traktor,🌾|Getreide,🥚|Ei,🥛|Milch,🐣|Küken,🦃|Truthahn,🐂|Ochse,🌽|Mais,🧺|Korb,🐔|Huhn"],
  obst: ["Obst und Gemüse", "🍎|Apfel,🍐|Birne,🍌|Banane,🍒|Kirschen,🍓|Erdbeere,🍇|Weintrauben,🍋|Zitrone,🍊|Orange,🍑|Pfirsich,🍉|Melone,🍍|Ananas,🥝|Kiwi,🥥|Kokosnuss,🥕|Karotte,🥔|Kartoffel,🥒|Gurke,🍅|Tomate,🌽|Mais,🧅|Zwiebel,🧄|Knoblauch,🥦|Brokkoli,🫑|Paprika,🍆|Aubergine,🥬|Salat,🍄|Pilz"],
  werk: ["Werkstatt", "🔨|Hammer,🪛|Schraubenzieher,🔧|Schraubenschlüssel,🪚|Säge,🪓|Axt,📏|Lineal,📐|Geodreieck,✂️|Schere,🪜|Leiter,🔩|Schraube,🧲|Magnet,🪝|Haken,🧰|Werkzeugkasten,🔦|Taschenlampe,🪣|Eimer,🖌️|Pinsel,🧵|Garn,🧶|Wolle,📎|Büroklammer,📌|Pinnnadel,🔑|Schlüssel,🔒|Schloss,⛏️|Spitzhacke"],
  weihn: ["Weihnachten", "🎄|Tannenbaum,⭐|Stern,🎁|Geschenk,🕯️|Kerze,🔔|Glocke,🎅|Weihnachtsmann,⛄|Schneemann,❄️|Schneeflocke,🦌|Rentier,🛷|Schlitten,🧦|Strumpf,🍪|Plätzchen,🌰|Kastanie,🍊|Orange,👼|Engel,🎀|Schleife,🧤|Handschuhe,🧣|Schal,⛪|Kirche,🎺|Trompete,🥨|Brezel,🍷|Glühwein"],
  urlaub: ["Urlaub", "🏖️|Strand,⛱️|Sonnenschirm,🩴|Badelatschen,🕶️|Sonnenbrille,👒|Sonnenhut,🐚|Muschel,🦀|Krebs,🐟|Fisch,⛵|Segelboot,🚢|Schiff,✈️|Flugzeug,🧳|Koffer,🗺️|Landkarte,📷|Fotoapparat,🍦|Eis,🏰|Burg,⛺|Zelt,🚂|Zug,🌴|Palme,☀️|Sonne,🎫|Fahrkarte,🧴|Sonnencreme,🏄|Surfer"],
  kleid: ["Kleidung", "👕|T-Shirt,👖|Hose,👗|Kleid,👔|Hemd,🧥|Mantel,🧣|Schal,🧤|Handschuhe,🧦|Socken,👟|Turnschuh,👞|Schuh,👠|Stöckelschuh,👢|Stiefel,🎩|Zylinder,👒|Hut,🧢|Kappe,👓|Brille,👜|Handtasche,👛|Geldbörse,🌂|Regenschirm,💍|Ring,⌚|Armbanduhr,🩳|kurze Hose,🥾|Wanderschuh"],
  musik: ["Musik", "🎹|Klavier,🎸|Gitarre,🎻|Geige,🎺|Trompete,🎷|Saxofon,🥁|Trommel,🪗|Akkordeon,🪕|Banjo,🎤|Mikrofon,🎧|Kopfhörer,📻|Radio,🎼|Notenblatt,🔔|Glocke,📯|Posthorn,💿|CD,🎵|Note,🪘|Bongo,📢|Lautsprecher,🎙️|Studiomikrofon,💃|Tänzerin"],
  verkehr: ["Verkehr", "🚗|Auto,🚌|Bus,🚕|Taxi,🚑|Krankenwagen,🚒|Feuerwehr,🚓|Polizeiauto,🚲|Fahrrad,🛵|Motorroller,🏍️|Motorrad,🚂|Lokomotive,🚋|Straßenbahn,✈️|Flugzeug,🚁|Hubschrauber,🚀|Rakete,🚢|Schiff,🚜|Traktor,🚚|Lastwagen,🛴|Tretroller,🚦|Ampel,🛑|Stoppschild,⛽|Zapfsäule,🚠|Seilbahn,🛶|Kanu"],
  wohnen: ["Zuhause", "🛋️|Sofa,🪑|Stuhl,🛏️|Bett,🚪|Tür,🪟|Fenster,🕰️|Uhr,📺|Fernseher,📻|Radio,☎️|Telefon,💡|Glühbirne,🕯️|Kerze,🖼️|Bild,📚|Bücher,🪞|Spiegel,🧸|Teddybär,🪴|Zimmerpflanze,🛁|Badewanne,🚿|Dusche,🧹|Besen,🧺|Wäschekorb,🗝️|Schlüssel,🧻|Klopapier,🧼|Seife"],
  fruehst: ["Frühstück", "☕|Kaffee,🫖|Teekanne,🥐|Croissant,🥖|Baguette,🍞|Brot,🧈|Butter,🍯|Honig,🧀|Käse,🥚|Ei,🍳|Spiegelei,🥓|Speck,🥛|Milch,🍊|Orange,🥣|Müsli,🍓|Erdbeere,🍌|Banane,🥞|Pfannkuchen,🧇|Waffel,🍎|Apfel,🥨|Brezel,🧃|Saft,🍅|Tomate,🥒|Gurke"],
  buero: ["Schreibtisch", "✏️|Bleistift,🖊️|Kugelschreiber,🖍️|Wachsmalstift,📏|Lineal,✂️|Schere,📎|Büroklammer,📌|Pinnnadel,📒|Heft,📖|Buch,✉️|Brief,📬|Briefkasten,📅|Kalender,📞|Telefonhörer,💻|Laptop,🖨️|Drucker,🔍|Lupe,📦|Paket,🗂️|Karteikasten,🧮|Rechenschieber,🔋|Batterie,🪙|Münze,⏰|Wecker"],
  wald: ["Wald", "🦊|Fuchs,🦌|Hirsch,🐗|Wildschwein,🐿️|Eichhörnchen,🦔|Igel,🦉|Eule,🐻|Bär,🐺|Wolf,🦡|Dachs,🐇|Hase,🍄|Pilz,🌲|Tanne,🌳|Laubbaum,🌰|Kastanie,🍂|Blätter,🐦|Vogel,🐸|Frosch,🐍|Schlange,🦋|Schmetterling,🐜|Ameise,🪵|Holz,🕷️|Spinne,🦅|Adler,🐌|Schnecke"],
  zoo: ["Zoo", "🦁|Löwe,🐘|Elefant,🦒|Giraffe,🦓|Zebra,🐒|Affe,🐯|Tiger,🦛|Nilpferd,🦏|Nashorn,🐊|Krokodil,🐧|Pinguin,🦩|Flamingo,🐼|Panda,🐨|Koala,🦘|Känguru,🐫|Kamel,🦜|Papagei,🐢|Schildkröte,🦭|Robbe,🐬|Delfin,🦈|Hai,🐙|Krake,🐻|Bär"],
  feier: ["Feiern und Freizeit", "🎂|Torte,🎈|Luftballon,🎉|Konfetti,🎁|Geschenk,🍾|Sektflasche,🥂|Sektgläser,🎆|Feuerwerk,🎭|Theatermasken,🎪|Zirkuszelt,🃏|Spielkarte,🎲|Würfel,♟️|Schachfigur,🧩|Puzzle,🎨|Malpalette,📷|Kamera,🎬|Filmklappe,🎟️|Eintrittskarte,🎠|Karussell,🎡|Riesenrad,💐|Blumenstrauß,🎻|Geige,🕺|Tänzer"]
};

/* ---------- Lange Wörter für „Wörter bilden“ ---------- */
const D_LONG = "WOLLWESTE,SONNENBLUME,GARTENZWERG,KAFFEEKANNE,SCHNEEMANN,TURNHALLE,GEBURTSTAG,APFELKUCHEN,REGENSCHIRM,SOMMERFERIEN,WEIHNACHTSBAUM,BLUMENSTRAUSS,OSTERHASE,ERDBEERTORTE,KARTOFFELSALAT,SPAZIERGANG,MARMELADE,POSTKARTE,BADEWANNE,FERNSEHER,LIEBESBRIEF,STRICKNADEL,ROSENGARTEN,TANNENBAUM,KIRSCHBAUM,MITTAGESSEN,HANDTASCHE,SPORTVEREIN,TISCHTENNIS,LESEBRILLE,TELEFONBUCH,SCHLAFZIMMER,KINDERGARTEN,MORGENSONNE,WINTERMANTEL,FAHRRADTOUR,STRANDKORB,LEUCHTTURM,SEGELBOOT,HAUSMEISTER,BRIEFTRAEGER,TEEKESSEL,ADVENTSKRANZ,FRUEHSTUECK,SANDBURG,KAMINFEUER".split(",");

/* Wörterbuch für die Lösungen von „Wörter bilden“ (dazu kommen alle anderen Wörter dieser Datei) */
const D_DICT = D_list(`Aal,Abend,Ader,Affe,Alm,Alt,Amsel,Angel,Angst,Anker,Arm,Art,Arzt,Ast,Atem,Aue,Bad,Bahn,Ball,Band,Bank,Bart,Bau,Bauer,Baum,Beet,Bein,Berg,Bett,Biene,Bier,Bild,Birne,Blatt,Blei,Blume,Boot,Brei,Brett,Brot,Bruder,Brust,Buch,Bus,Bude,Burg,Butter,Dach,Dame,Damm,Dank,Decke,Deich,Dorf,Dose,Draht,Duft,Ehe,Eber,Ecke,Ei,Eiche,Eile,Eimer,Eis,Elf,Ende,Ente,Erbe,Erde,Ernte,Esel,Essen,Eule,Fahne,Falte,Farbe,Fass,Feder,Fee,Feier,Feld,Fell,Fels,Ferien,Fest,Feuer,Film,Finger,Fisch,Flasche,Floh,Flur,Fluss,Form,Frau,Fuss,Gans,Garten,Gast,Geist,Geld,Gold,Gras,Gurke,Gut,Hafen,Hahn,Hai,Hals,Hand,Hase,Haus,Haut,Heft,Heim,Held,Hemd,Herd,Herz,Heu,Hof,Holz,Honig,Horn,Hose,Hut,Igel,Insel,Jahr,Kahn,Kai,Kamm,Kanne,Karte,Kasse,Kater,Katze,Keks,Kerl,Kern,Kerze,Kessel,Kette,Kind,Kinn,Kino,Kiste,Klee,Knie,Koch,Kohl,Korb,Korn,Kost,Kraut,Kreis,Kuchen,Kuh,Kunst,Laden,Lamm,Lampe,Land,Laus,Leben,Lehm,Leim,Leine,Lied,Linie,Liste,Loch,Lohn,Los,Luft,Lust,Mal,Mann,Mantel,Mark,Markt,Maus,Meer,Mehl,Meise,Meister,Messe,Messer,Miete,Milch,Mist,Mond,Moor,Moos,Mut,Mutter,Nabel,Nacht,Nadel,Nagel,Name,Narr,Nase,Nebel,Nest,Netz,Nord,Not,Nuss,Ober,Ofen,Ohr,Ort,Ost,Paar,Paket,Park,Pass,Pfad,Pferd,Pilz,Platz,Post,Preis,Rabe,Rad,Rand,Rang,Rast,Rat,Raum,Regen,Reh,Reim,Reis,Rest,Ring,Rock,Rolle,Rose,Ruhe,Saal,Saft,Sahne,Salat,Salz,Same,Sand,Satz,Schal,Schaf,Schi,Schiff,Schnee,Schuh,Schule,See,Seele,Segel,Seil,Seite,Senf,Sieb,Sinn,Sohn,Sonne,Spass,Sport,Stall,Stamm,Stein,Stern,Stier,Stirn,Stock,Stoff,Strand,Straus,Strom,Stuhl,Sturm,Tag,Tal,Tanne,Tante,Tanz,Tasche,Tasse,Tat,Tau,Taube,Tee,Teich,Teil,Tenor,Test,Tier,Tisch,Tod,Ton,Tor,Torte,Traum,Treue,Tuch,Tulpe,Turm,Uhr,Ulme,Unke,Vase,Vater,Wahl,Wald,Wand,Wanne,Ware,Weg,Wein,Welle,Welt,Wert,Weste,Wetter,Wiese,Wind,Winter,Wolf,Wolle,Wort,Wurst,Zahl,Zahn,Zaun,Zeit,Zelt,Zettel,Ziege,Ziel,Zimmer,Zoll,Zopf,Zug,Zwerg,alt,arm,bald,bange,bitte,blau,bunt,dabei,danke,dein,dort,dumm,echt,edel,eilen,eins,elf,eng,ernst,essen,fair,fein,fern,fest,flott,froh,ganz,gar,gehen,gern,gut,halb,hart,heiss,hell,hier,hoch,hold,hut,kalt,kahl,klar,klein,kurz,lahm,lang,laut,leer,lesen,leise,los,matt,mild,mein,mit,nah,nass,nett,neu,nie,nun,oben,oft,rar,rasen,rennen,rot,ruhig,sanft,satt,sein,selten,sieben,singen,stark,still,stur,tanzen,tief,toll,treu,trinken,warm,weit,wild,zahm,zart,zehn,zwei,drei,vier,neun,acht,eins,Aster,Lea,Lena,Ina,Ute,Uwe,Tom,Tim,Ole,Otto,Anna,Rita,Emil,Nina,Mia,Lotte,Elke,Erna,Gerd,Bert,Udo,Ilse,Inge,Edda,Tina,Rosa,Rene,Leo,Ben,Senta,Lisa,Dora,Liebe,Brief,Lese,Brille,Biene,Ebbe,Neid,Reise,Seife,Speise,Strasse,Rasse,Masse,Tasse,Klasse,Sense,Liter,Meter,Gramm,Kilo,Rente,Ente,Ernte,Nest,Rest,Stelle,Treppe,Mantel,Socke,Rente,Lein,Leiter,Reiter,Ritter,Kette,Note,Rot,Tante,Eltern,Enkel,Onkel,Oma,Opa,Arzt,Kur,Tour,Tor,Ruder,Boot,Kanal,Kanu,Karte,Rakete,Kamin,Mais,Hafer,Torf,Sumpf,Zange,Kanone,Kaffee,Kakao,Tee,Saft,Bier,Wein,Sekt,Most,Met,Rum,Gin,Fee,Feen,Ekel,Kerne,Nerv,Herr,Heer,Rehe,Seher,Erbse,Bande,Ende,Hafen,Kerker,Nackt,Anke,Fenn,Senf,Ferse,Serie,Riese,Rebe,Hebel,Esse,Fass,Seen,Reden,Rede,Hering,Ring,Sehne,Nerz,Herz,Ferne,Wanne,Bader,Biene,Daune,Wade,Wand,Wunde,Erben,Nabe,Bank,Kanne,Affe,Kaffee,Karaffe,Nerven,Henne,Hennen,Reh,Rente,Sense,Sehen,Ernst,Herbst,Stern,Strand,Rand,Bande,Becher,Tasche,Rasen,Hase,Haar,Saat,Tran,Kran,Kranz,Tanne,Nest,Ente,Bart,Brand,Dorn,Draht,Dunst,Ecke,Eiche,Ehre,Feder,Fehler,Flasche,Gabel,Gans,Gast,Geste,Glanz,Gnade,Gras,Grab,Grenze,Hecke,Heide,Hemd,Hund,Kante,Karte,Kern,Kette,Knabe,Knie,Krebs,Kugel,Lager,Laune,Leder,Lehre,Leute,Linse,Masche,Mauer,Mensch,Monat,Motor,Nudel,Orgel,Panne,Pause,Rabe,Rasse,Rinde,Rost,Ruder,Same,Schatz,Schere,Schwan,Sonde,Spur,Stab,Steg,Stern,Tante,Torte,Trank,Treue,Tube,Wache,Wagen,Waffe,Wange,Wasser,Weide,Wesen,Wolke,Zange,Zehe,Zeh,Zone,Zunge,Tenne,Senne,Bohne,Sohle,Ohren,Rose,Hosen,Nase,Base,Rasse,Laden,Nadel,Kalb,Lack,Lunge,Bein,Beine,Rinne,Wiesel,Sessel,Kessel,Ferkel,Enkel`);

/* ---------- Silbenrätsel: Thema → Wörter mit Silben-Trennung ---------- */
const D_SILBEN = {
  blumen: ["Blumen", "Ro-se,Tul-pe,Nel-ke,Veil-chen,Li-lie,Son-nen-blu-me,Dah-lie,Mar-ge-ri-te,Kro-kus,Nar-zis-se"],
  tiere: ["Tiere", "E-le-fant,Gi-raf-fe,Ka-nin-chen,Eich-hörn-chen,Pin-gu-in,Schild-krö-te,Fle-der-maus,Kro-ko-dil,Na-se-horn,Mar-der"],
  staedte: ["Städte", "Ber-lin,Ham-burg,Mün-chen,Dres-den,Leip-zig,Han-no-ver,Stutt-gart,Mag-de-burg,Pots-dam,Nürn-berg"],
  berufe: ["Berufe", "Bä-cker,Leh-rer,Fri-seu-rin,Tisch-ler,Gärt-ne-rin,Po-li-zist,Mau-rer,Kran-ken-schwes-ter,Brief-trä-ger,Schnei-der"],
  obst: ["Obst und Gemüse", "Ba-na-ne,Erd-bee-re,To-ma-te,Kar-tof-fel,Zwie-bel,A-pri-ko-se,Gur-ke,Ra-dies-chen,Him-bee-re,Zi-tro-ne"],
  musik: ["Musikinstrumente", "Gi-tar-re,Kla-vier,Trom-pe-te,Gei-ge,Ak-kor-de-on,Flö-te,Trom-mel,Har-fe,Po-sau-ne,Xy-lo-phon"],
  kueche: ["In der Küche", "Kühl-schrank,Pfan-ne,Tel-ler,Ga-bel,Löf-fel,Kaf-fee-ma-schi-ne,Toas-ter,Koch-topf,Schüs-sel,Ser-vi-et-te"],
  laender: ["Länder", "Ita-li-en,Spa-ni-en,Frank-reich,Ös-ter-reich,Po-len,Dä-ne-mark,Schwe-den,Nor-we-gen,Un-garn,Grie-chen-land"]
};

/* ---------- Brückenwörter: Anfang | Mitte | Ende (Anfang+Mitte und Mitte+Ende sind Wörter) ---------- */
const D_BRUECKE = `Apfel|Baum|Haus;Sonnen|Schirm|Ständer;Haus|Tür|Klinke;Hand|Schuh|Karton;Fuß|Ball|Spiel;Schnee|Mann|Schaft;Garten|Zaun|Pfahl;Blumen|Topf|Deckel;Regen|Wurm|Loch;Kinder|Garten|Zwerg;Haus|Schlüssel|Bund;Wasser|Fall|Schirm;Sonnen|Blume|Topf;Feuer|Werk|Zeug;Hoch|Zeit|Schrift;Bahn|Hof|Hund;Butter|Brot|Korb;Kirsch|Kern|Seife;Haus|Arzt|Praxis;Tee|Löffel|Stiel;Nacht|Tisch|Bein;Winter|Mantel|Tasche;Geburts|Tag|Traum;Wochen|Ende|Spurt;Kopf|Kissen|Bezug;Fenster|Bank|Konto;Gold|Fisch|Teich;Schul|Tasche|Geld;Ober|Arm|Band;Augen|Blick|Winkel;Lebens|Mittel|Punkt;Rot|Wein|Glas;Erd|Ball|Kleid;Stroh|Hut|Schachtel;Küchen|Uhr|Zeit;Abend|Brot|Zeit;Holz|Haus|Frau;Sand|Kasten|Brot;Milch|Kuh|Stall;Pferde|Stall|Tür;Blut|Wurst|Brot;Eis|Berg|Steiger;Schreib|Tisch|Lampe;Nadel|Baum|Stamm;Leucht|Turm|Uhr;Tür|Schloss|Garten;Apfel|Saft|Presse;Wolken|Bruch|Stück;Sommer|Ferien|Haus;Post|Bote|Gang`.split(";").map(l => l.split("|"));

/* ---------- Teekesselchen: Wort | Bedeutung 1 | Bedeutung 2 ---------- */
const D_TEEKESSEL = `Bank|Man kann darauf sitzen.|Dort liegt das Geld.
Schloss|Darin wohnt ein König.|Es ist an der Tür.
Birne|Ein Obst.|Sie leuchtet in der Lampe.
Maus|Ein kleines Tier.|Man braucht sie am Computer.
Hahn|Er kräht auf dem Hof.|Aus ihm kommt das Wasser.
Ball|Man spielt damit.|Ein großes Tanzfest.
Leiter|Man steigt darauf.|Der Chef einer Firma.
Kiefer|Ein Nadelbaum.|Ein Knochen im Gesicht.
Strauß|Ein großer Vogel.|Viele Blumen zusammen.
Decke|Man deckt sich damit zu.|Sie ist oben im Zimmer.
Flügel|Ein Vogel hat zwei davon.|Ein großes Klavier.
Mutter|Die Mama.|Sie gehört zur Schraube.
Schimmel|Ein weißes Pferd.|Er wächst auf altem Brot.
Pony|Ein kleines Pferd.|Kurze Haare über der Stirn.
Bremse|Am Fahrrad.|Ein Insekt, das sticht.
Kater|Eine männliche Katze.|Kopfweh nach zu viel Wein.
Blatt|Es wächst am Baum.|Man schreibt darauf.
Zug|Er fährt auf Schienen.|Ein kalter Luftzug.
Ton|Ein Klang.|Daraus töpfert man.
Absatz|Am Schuh.|Ein neuer Abschnitt im Text.
Pflaster|Man klebt es auf die Wunde.|Die Steine auf der Straße.
Krone|Der König trägt sie.|Ein künstlicher Zahn.
Nagel|Am Finger.|Man schlägt ihn mit dem Hammer ein.
Steuer|Damit lenkt man.|Geld für das Finanzamt.
Gericht|Eine Speise.|Dort spricht der Richter.
Brücke|Sie führt über den Fluss.|Ein Zahnersatz.
Schlange|Ein Tier ohne Beine.|Viele Leute warten hintereinander.
Bart|Er wächst im Gesicht.|Der Teil des Schlüssels, der ins Schloss geht.
Hering|Ein Fisch.|Er hält das Zelt fest.
Läufer|Ein Sportler.|Ein langer, schmaler Teppich.
Fliege|Ein Insekt.|Man trägt sie statt einer Krawatte.
Rock|Ein Kleidungsstück.|Eine laute Musik.
Tor|Beim Fußball.|Ein großer Eingang.
Messe|Ein Gottesdienst.|Eine große Ausstellung.
Gang|Ein langer Flur.|Man schaltet ihn im Auto.
Feder|Ein Vogel verliert sie.|Eine Spirale aus Draht.
Erde|Unser Planet.|Darin wachsen die Blumen.
Schalter|Damit macht man Licht an.|Dort kauft man Fahrkarten.
Note|Sie steht im Zeugnis.|Sie steht auf dem Notenblatt.
Glas|Man trinkt daraus.|Daraus sind Fenster gemacht.`.split("\n").map(l => l.split("|"));

/* ---------- Reime: Wort | Beispiele ---------- */
const D_REIME = `Haus|Maus, Laus, raus
Hose|Rose, Dose, lose
Hund|Mund, bunt, rund
Katze|Tatze, Glatze, Matratze
Hase|Nase, Vase, Blase
Brot|Boot, rot, Not
Bein|Schwein, Wein, klein
Hand|Sand, Wand, Land
Kuh|Schuh, zu, Ruh
Geld|Zelt, Welt, Feld
Baum|Traum, Raum, Schaum
Stern|gern, fern, Kern
Fisch|Tisch, frisch, Gemisch
Kanne|Tanne, Wanne, Panne
Tasche|Flasche, Masche, Asche
Kuchen|suchen, Buchen, fluchen
Teller|Keller, schneller, heller
Wagen|Kragen, Magen, tragen
Sonne|Wonne, Tonne, Nonne
Mond|wohnt, lohnt, schont
Herz|Scherz, Schmerz, März
Ring|Ding, fing, ging
Nacht|lacht, Macht, acht
Feuer|teuer, Scheuer, neuer
Socke|Glocke, Locke, Flocke
Tanne|Kanne, Wanne, Panne
Regen|Segen, wegen, legen
Liebe|Diebe, Siebe, Triebe
Hut|gut, Mut, Glut
Bett|nett, fett, Brett
Kopf|Topf, Zopf, Knopf
Rabe|Gabe, Knabe, habe
Bauch|Rauch, Strauch, auch
Wiese|Riese, Liese, diese
Schnee|Tee, See, Klee
Tag|mag, lag, Schlag`.split("\n").map(l => l.split("|"));

/* ---------- Redewendungen: Redewendung | Bedeutung ---------- */
const D_REDE = `Tomaten auf den Augen haben|etwas Offensichtliches nicht sehen
Jemandem einen Bären aufbinden|jemandem eine Lüge erzählen
Die Katze im Sack kaufen|etwas ungeprüft kaufen
Den Nagel auf den Kopf treffen|genau das Richtige sagen
Etwas auf die lange Bank schieben|etwas immer wieder aufschieben
Hals- und Beinbruch!|Viel Glück!
Schwein haben|Glück haben
Jemandem die Daumen drücken|jemandem Glück wünschen
Mit dem linken Fuß aufstehen|schlechte Laune haben
Eulen nach Athen tragen|etwas Überflüssiges tun
Den Kopf in den Sand stecken|einem Problem ausweichen
Jemandem auf den Wecker gehen|jemanden nerven
Um den heißen Brei herumreden|nicht zur Sache kommen
Ins Fettnäpfchen treten|etwas Peinliches sagen oder tun
Die Flinte ins Korn werfen|zu früh aufgeben
Kein Blatt vor den Mund nehmen|offen seine Meinung sagen
Etwas aus dem Ärmel schütteln|etwas ganz mühelos können
Auf großem Fuß leben|viel Geld ausgeben
Jemandem reinen Wein einschenken|jemandem die Wahrheit sagen
Den Wald vor lauter Bäumen nicht sehen|das Wichtigste übersehen
Da liegt der Hase im Pfeffer|das ist der Kern des Problems
Blau machen|nicht zur Arbeit gehen
Wie auf Wolken schweben|sehr glücklich sein
Ein Brett vor dem Kopf haben|etwas nicht verstehen
Jemandem den Kopf waschen|jemanden tüchtig ausschimpfen
Alles in Butter|alles in Ordnung
Tomaten auf den Ohren haben|nicht zuhören
Sich die Beine in den Bauch stehen|sehr lange warten müssen
Jemandem ein Loch in den Bauch fragen|jemandem sehr viele Fragen stellen
Nicht alle Tassen im Schrank haben|nicht ganz bei Verstand sein`.split("\n").map(l => l.split("|"));

/* ---------- Richtig oder falsch? (r / f) ---------- */
const D_RF = `Ein Jahr hat zwölf Monate.|r
Die Sonne geht im Westen auf.|f
Ein Dreieck hat vier Ecken.|f
Die Hauptstadt von Italien ist Rom.|r
Bienen machen Honig.|r
Pinguine können fliegen.|f
Der Rhein fließt durch Köln.|r
Eine Spinne hat sechs Beine.|f
Weihnachten ist im Dezember.|r
Wasser kocht bei 100 Grad.|r
Der Februar hat immer 31 Tage.|f
Ein Fußballteam hat elf Spieler auf dem Platz.|r
Tomaten sind blau.|f
Der Mond ist größer als die Erde.|f
Hamburg liegt an der Elbe.|r
Eine Woche hat sieben Tage.|r
Kühe legen Eier.|f
Der Eiffelturm steht in Paris.|r
Ein Schmetterling war vorher eine Raupe.|r
Zitronen schmecken süß.|f
Die Zugspitze ist der höchste Berg Deutschlands.|r
Ein Dutzend sind zwölf Stück.|r
Die Ostsee ist ein Ozean.|f
Der Igel hält einen Winterschlaf.|r
Fünf mal fünf ist dreißig.|f
Goethe hat den „Faust“ geschrieben.|r
Ein Klavier hat Saiten.|r
Kartoffeln wachsen auf Bäumen.|f
Der Wal ist ein Fisch.|f
Im Herbst fallen die Blätter von den Bäumen.|r
Ein Tag hat 24 Stunden.|r
Der Bodensee liegt an der Nordsee.|f
Eine Geige hat vier Saiten.|r
Die Farbe der Ampel für „Gehen“ ist rot.|f
Schnee ist weiß.|r
Ein Pferd hat Hufe.|r
Die Donau mündet ins Schwarze Meer.|r
Berlin ist die Hauptstadt von Österreich.|f
Ein Liter sind 1000 Milliliter.|r
Die Biene ist ein Säugetier.|f
Ein Marathon ist ungefähr 42 Kilometer lang.|r
Ein Kilogramm Federn ist leichter als ein Kilogramm Steine.|f
Der Frühling beginnt im März.|r
Beim Skat spielt man mit 32 Karten.|r
Ein Schaltjahr hat 366 Tage.|r
Die Brüder Grimm haben Märchen gesammelt.|r
Das Rote Kreuz hat ein grünes Zeichen.|f
Ein Oktopus hat acht Arme.|r
Der Kölner Dom steht in Düsseldorf.|f
Eine Stunde hat 100 Minuten.|f
Der Storch bringt im Frühling seine Jungen in Afrika zur Welt.|f
Mit einem Thermometer misst man die Temperatur.|r
Der Löwe ist der König der Tiere.|r
Auf einem Würfel ist die höchste Zahl die 6.|r
Der Kuckuck baut ein großes Nest.|f
Mozart war ein Komponist.|r
Eis schmilzt in der Sonne.|r
In Spanien spricht man Italienisch.|f
Die Erde dreht sich um die Sonne.|r
Ein Quadrat hat vier gleich lange Seiten.|r`.split("\n").map(l => l.split("|"));

/* ---------- Wer bin ich? (Rätsel zum Vorlesen) ---------- */
const D_WERBIN = `Ich habe einen langen Rüssel und große Ohren.|Elefant
Ich habe einen sehr langen Hals und fresse Blätter von hohen Bäumen.|Giraffe
Ich trage mein Haus auf dem Rücken und bin sehr langsam.|Schnecke
Ich bin schwarz-weiß gestreift und lebe in Afrika.|Zebra
Ich habe Stacheln und rolle mich zusammen, wenn ich Angst habe.|Igel
Ich mache Honig und summe.|Biene
Ich gebe Milch und sage „Muh“.|Kuh
Ich habe Federn, kann aber nicht fliegen. Ich watschle über das Eis.|Pinguin
Ich sitze nachts im Baum und rufe „Uhu“.|Eule
Ich bringe jeden Morgen Briefe und Pakete.|Briefträger
Ich backe frühmorgens Brot und Brötchen.|Bäcker
Ich lösche Feuer und rette Menschen.|Feuerwehrmann
Ich schneide Haare.|Friseur
Ich habe Zeiger, aber keine Hände.|Uhr
Ich habe Zähne, aber ich beiße nicht. Man kämmt sich mit mir.|Kamm
Ich werde nass, wenn ich trockne.|Handtuch
Ich habe einen Kopf und einen Fuß, aber keine Beine. Ich halte Bilder an der Wand.|Nagel
Je mehr man von mir wegnimmt, desto größer werde ich.|Loch
Ich gehe auf und unter, bewege mich aber nicht von der Stelle. Ich bin warm und hell.|Sonne
Ich habe Blätter, bin aber kein Baum.|Buch
Ich bin rund, man tritt mich, und trotzdem lieben mich alle.|Fußball
Ich habe ein Gesicht und zwei Hände, sage aber nie ein Wort.|Uhr
Ich bin weiß, falle im Winter vom Himmel und schmelze in der Hand.|Schnee
Ich bin eine Frucht, gelb und krumm. Affen mögen mich besonders.|Banane
Ich habe viele Tasten und mache Musik.|Klavier
Ich trage eine Krone und wohne im Schloss.|König
Ich bin grün, quake und lebe am Teich.|Frosch
Man schlägt mich, und dann leuchte ich. Ich komme aus einer kleinen Schachtel.|Streichholz`.split("\n").map(l => l.split("|"));

/* ---------- Ballspiel-Fragen (Ball zuwerfen, Antwort rufen) ---------- */
const D_BALL = D_list(`Ein Tier mit vier Beinen,Eine Stadt am Meer,Ein Gericht mit Kartoffeln,Ein Vorname mit A,Eine Blume im Garten,Etwas, das rot ist,Ein Lied, das Sie gern singen,Ein Beruf mit Uniform,Ein Land in Europa,Etwas aus der Küche,Ein Vogel,Ein Märchen,Eine Sportart mit Ball,Ein Kuchen,Ein Kleidungsstück für den Winter,Ein Werkzeug,Ein Musikinstrument,Ein Fluss in Deutschland,Etwas, das man im Urlaub braucht,Ein Baum,Ein Getränk,Ein Tier im Wald,Etwas Rundes,Ein Spiel aus der Kindheit,Ein Gewürz,Eine Obstsorte,Ein Gemüse,Ein Fahrzeug,Ein Körperteil,Ein Monat mit R,Etwas Süßes,Ein Möbelstück,Eine Farbe,Etwas, das fliegen kann,Ein Wort mit „Sonne“,Ein Wort mit „Haus“,Ein Brotbelag,Ein Feiertag,Etwas im Badezimmer,Ein Fisch`);

/* ---------- Pantomime-Karten ---------- */
const D_PANTO = D_list(`Zähne putzen,Fenster putzen,Kuchen backen,Auto fahren,Fahrrad fahren,Angeln,Telefonieren,Stricken,Holz hacken,Einen Brief schreiben,Kegeln,Walzer tanzen,Schwimmen,Haare kämmen,Zeitung lesen,Blumen gießen,Bügeln,Staubsaugen,Kartoffeln schälen,Geige spielen,Ein Orchester dirigieren,Einen Schneeball werfen,Einen Regenschirm aufspannen,Teig kneten,Wäsche aufhängen,Koffer packen,Tennis spielen,Ein Baby wiegen,Fotografieren,Einen Knopf annähen,Sich rasieren,Kaffee trinken,Einen Nagel einschlagen,Einen Hund ausführen,Rasen mähen,Schuhe zubinden`);

/* ---------- Sammel-Aufgaben: Aufgabe | Beispiele ---------- */
const D_SAMMEL = `Dinge, die rund sind|Ball, Teller, Uhr, Rad, Münze, Apfel, Knopf, Mond, Ring, Orange, Kugel, Pizza, Reifen, Tomate, Erbse
Dinge, die rot sind|Tomate, Erdbeere, Feuerwehrauto, Rose, Kirsche, Ampel, Herz, Lippenstift, Briefkasten (früher), Paprika, Marienkäfer, Blut, Klatschmohn
Dinge, die gelb sind|Zitrone, Banane, Sonne, Butter, Eigelb, Sonnenblume, Küken, Briefkasten, Raps, Löwenzahn, Kanarienvogel, Mais
Dinge, die grün sind|Gras, Gurke, Frosch, Salat, Tannenbaum, Erbse, Laub, Kiwi, Petersilie, Spinat, Ampel (Gehen), Apfel
Dinge, die weiß sind|Schnee, Milch, Zucker, Mehl, Wolke, Schwan, Brautkleid, Salz, Papier, Zähne, Kreide, Gänseblümchen
Dinge, die blau sind|Himmel, Meer, Jeans, Heidelbeere, Vergissmeinnicht, Kornblume, Blaulicht, Veilchen, Blaumeise, Pflaume
Was im Kühlschrank steht|Milch, Butter, Käse, Wurst, Joghurt, Eier, Marmelade, Saft, Quark, Salat, Senf, Sahne, Gurken, Bier
Was man im Badezimmer findet|Zahnbürste, Seife, Handtuch, Spiegel, Badewanne, Dusche, Kamm, Föhn, Shampoo, Waschlappen, Toilette, Creme
Was man in der Küche findet|Herd, Topf, Pfanne, Kühlschrank, Spüle, Messer, Löffel, Schneebesen, Teller, Tasse, Kaffeemaschine, Toaster
Was in den Urlaubskoffer kommt|Badeanzug, Sonnencreme, Zahnbürste, Hemd, Hose, Schuhe, Sonnenbrille, Buch, Pass, Fotoapparat, Hut, Schlafanzug
Was fliegen kann|Vogel, Flugzeug, Biene, Schmetterling, Hubschrauber, Drachen, Luftballon, Fledermaus, Rakete, Fliege, Marienkäfer, Zeppelin
Was Räder hat|Auto, Fahrrad, Bus, Zug, Kinderwagen, Rollstuhl, Rollator, Schubkarre, Traktor, Roller, Koffer, Einkaufswagen
Was man im Winter braucht|Schal, Mütze, Handschuhe, Schneeschaufel, Schlitten, Wintermantel, Stiefel, Heizung, Wärmflasche, Streusalz, Kerzen
Was es auf dem Jahrmarkt gibt|Karussell, Riesenrad, Zuckerwatte, gebrannte Mandeln, Losbude, Schießbude, Autoscooter, Bratwurst, Lebkuchenherz, Achterbahn
Was man aus Holz machen kann|Tisch, Stuhl, Schrank, Löffel, Bleistift, Haus, Boot, Zaun, Spielzeug, Papier, Bilderrahmen, Brett
Was man aus Milch macht|Butter, Käse, Joghurt, Quark, Sahne, Kakao, Pudding, Milchreis, Buttermilch, Eis, Kefir, Schmand
Was Löcher hat|Sieb, Käse, Socke, Knopf, Gießkanne, Netz, Flöte, Nudel (Makkaroni), Schwamm, Donut, Gürtel, Salzstreuer
Was weich ist|Kissen, Watte, Teddybär, Daunendecke, Butter, Wolle, Katzenfell, Schwamm, Bett, Pudding, Samt, Brot
Was laut ist|Gewitter, Flugzeug, Presslufthammer, Feuerwerk, Trompete, Martinshorn, Wecker, Hahn, Motorrad, Kirchenglocke, Trommel
Was gut riecht|Rose, Kaffee, frisches Brot, Flieder, Parfüm, Zimt, Lavendel, Kuchen, Tannennadeln, frische Wäsche, Vanille
Tiere mit vier Beinen|Hund, Katze, Pferd, Kuh, Schaf, Ziege, Elefant, Löwe, Maus, Hase, Fuchs, Reh, Igel, Bär, Schwein
Tiere, die im Wasser leben|Fisch, Wal, Delfin, Hai, Robbe, Krebs, Qualle, Seestern, Frosch, Ente, Schwan, Biber, Krokodil
Vögel|Amsel, Spatz, Meise, Taube, Storch, Adler, Eule, Rabe, Specht, Möwe, Schwan, Huhn, Papagei, Kuckuck, Fink
Wörter mit „Haus“|Haustür, Hausschuh, Hausaufgabe, Hausarzt, Haustier, Gartenhaus, Krankenhaus, Rathaus, Vogelhaus, Hausfrau, Hausmeister
Wörter mit „Sonne“|Sonnenschein, Sonnenblume, Sonnenschirm, Sonnenbrille, Sonnenaufgang, Sonnenuntergang, Abendsonne, Sonntag, Sonnenbrand
Wörter mit „Wasser“|Wasserfall, Wasserglas, Mineralwasser, Wasserkocher, Wasserhahn, Leitungswasser, Salzwasser, Wasserball, Wassermelone
Wörter, die mit „Garten“ anfangen|Gartenzwerg, Gartenzaun, Gartentür, Gartenschlauch, Gartenhaus, Gartenstuhl, Gartenfest, Gartenarbeit, Gartenbank
Kuchen- und Tortensorten|Apfelkuchen, Käsekuchen, Bienenstich, Streuselkuchen, Marmorkuchen, Schwarzwälder Kirschtorte, Donauwelle, Pflaumenkuchen
Wörter, die auf „-ung“ enden|Zeitung, Wohnung, Rechnung, Heizung, Übung, Hoffnung, Kleidung, Werbung, Meinung, Ordnung, Wanderung, Rettung
Wörter mit doppeltem Buchstaben|Kaffee, Butter, Sonne, Teller, Mutter, Wasser, Himmel, Tee, Boot, Klee, Ball, Tanne, Puppe, Suppe
Wörter mit nur drei Buchstaben|Ei, Uhr, Hut, Ohr, Eis, Tag, Bus, Rad, Tee, Zug, Arm, Weg, Kuh, Rat, Ast, Ton, Bad
Wörter mit „ei“|Ei, Eimer, Bein, Wein, Seife, Meise, Kleid, Reise, Zeitung, Eis, Leiter, Schwein, Teig, Brei
Was man in der Turnhalle findet|Ball, Matte, Reck, Sprossenwand, Kasten, Bock, Seil, Reifen, Bank, Ringe, Barren, Pfeife, Stoppuhr, Netz, Korb
Märchen, die Sie kennen|Rotkäppchen, Schneewittchen, Dornröschen, Aschenputtel, Hänsel und Gretel, Frau Holle, Rumpelstilzchen, Der Froschkönig
Spiele aus der Kindheit|Gummitwist, Murmeln, Himmel und Hölle, Seilspringen, Verstecken, Blindekuh, Völkerball, Kreisel, Fangen, Topfschlagen
Gesellschafts- und Kartenspiele|Skat, Doppelkopf, Rommé, Canasta, Mau-Mau, Schwarzer Peter, Mensch ärgere dich nicht, Halma, Mühle, Dame, Schach, Domino
Gewürze und Kräuter|Pfeffer, Salz, Petersilie, Dill, Schnittlauch, Zimt, Paprika, Muskat, Basilikum, Thymian, Rosmarin, Kümmel, Majoran, Lorbeer
Brot- und Brötchensorten|Vollkornbrot, Roggenbrot, Pumpernickel, Weißbrot, Brezel, Brötchen, Baguette, Toast, Knäckebrot, Zwieback, Bauernbrot
Was man zum Backen braucht|Mehl, Zucker, Eier, Butter, Milch, Backpulver, Schüssel, Rührgerät, Backblech, Kuchenform, Waage, Nudelholz
Dinge, die man aufmachen kann|Tür, Fenster, Flasche, Brief, Geschenk, Dose, Regenschirm, Buch, Augen, Koffer, Schrank, Knopf
Was man im Zoo sieht|Löwe, Elefant, Giraffe, Affe, Zebra, Pinguin, Bär, Krokodil, Nashorn, Flamingo, Tiger, Kamel, Papagei
Dinge mit Knöpfen|Hemd, Jacke, Telefon, Fernbedienung, Radio, Mantel, Aufzug, Waschmaschine, Taschenrechner, Akkordeon, Kissenbezug
Was man auf dem Wochenmarkt kauft|Obst, Gemüse, Eier, Käse, Blumen, Brot, Fisch, Honig, Kartoffeln, Wurst, Kräuter, Äpfel`.split("\n").map(l => l.split("|"));

/* ---------- Verbinden ---------- */
const D_VERB = {
  hst: ["Land und Hauptstadt", "Deutschland|Berlin,Frankreich|Paris,Italien|Rom,Spanien|Madrid,Österreich|Wien,Polen|Warschau,Dänemark|Kopenhagen,Griechenland|Athen,Ungarn|Budapest,Schweden|Stockholm,Norwegen|Oslo,Portugal|Lissabon,Tschechien|Prag,Niederlande|Amsterdam,Belgien|Brüssel,Schweiz|Bern,England|London,Irland|Dublin,Finnland|Helsinki,Türkei|Ankara"],
  bl: ["Bundesland und Landeshauptstadt", "Bayern|München,Sachsen|Dresden,Hessen|Wiesbaden,Niedersachsen|Hannover,Nordrhein-Westfalen|Düsseldorf,Baden-Württemberg|Stuttgart,Thüringen|Erfurt,Brandenburg|Potsdam,Schleswig-Holstein|Kiel,Mecklenburg-Vorpommern|Schwerin,Rheinland-Pfalz|Mainz,Saarland|Saarbrücken,Sachsen-Anhalt|Magdeburg"],
  kind: ["Tier und Tierkind", "Kuh|Kalb,Pferd|Fohlen,Schaf|Lamm,Hund|Welpe,Katze|Kätzchen,Schwein|Ferkel,Huhn|Küken,Reh|Kitz,Ziege|Zicklein,Frosch|Kaulquappe,Schmetterling|Raupe,Hirsch|Hirschkalb,Gans|Gössel,Ente|Entenküken"],
  laut: ["Tier und was es macht", "Hund|bellt,Katze|miaut,Kuh|muht,Pferd|wiehert,Schwein|grunzt,Schaf|blökt,Esel|iaht,Hahn|kräht,Ente|quakt,Löwe|brüllt,Wolf|heult,Biene|summt,Schlange|zischt,Taube|gurrt,Ziege|meckert,Maus|piepst"],
  beruf: ["Beruf und Werkzeug", "Maler|Pinsel,Friseur|Schere,Arzt|Stethoskop,Koch|Kochlöffel,Gärtner|Spaten,Zimmermann|Hammer,Schneider|Nähmaschine,Lehrer|Kreide,Bäcker|Backofen,Fotograf|Kamera,Briefträger|Posttasche,Förster|Fernglas,Feuerwehrmann|Schlauch,Fischer|Netz"],
  essen: ["Land und Spezialität", "Italien|Pizza,Frankreich|Baguette,Schweiz|Käsefondue,Spanien|Paella,Ungarn|Gulasch,Österreich|Sachertorte,Griechenland|Gyros,England|Fish and Chips,Belgien|Pralinen,Holland|Gouda,Japan|Sushi,Mexiko|Tacos,USA|Hamburger,Russland|Borschtsch"],
  paar: ["Berühmte Paare", "Hänsel|Gretel,Max|Moritz,Romeo|Julia,Adam|Eva,Schneewittchen|die sieben Zwerge,Pat|Patachon,Dick|Doof,Tristan|Isolde,Asterix|Obelix,Siegfried|Roy,Bonnie|Clyde,Kain|Abel,Ernie|Bert,Plisch|Plum"]
};

/* ---------- Geographie- und Wissensfragen (Frage | richtig | falsch | falsch) ---------- */
const D_GEO = `Wie heißt der höchste Berg Deutschlands?|Zugspitze|Brocken|Feldberg
An welchem Fluss liegt Köln?|Rhein|Elbe|Main
Welche Stadt nennt man „Elbflorenz“?|Dresden|Hamburg|Magdeburg
Wie heißt die größte Insel Deutschlands?|Rügen|Sylt|Usedom
Welches Meer liegt im Norden Deutschlands neben der Ostsee?|Nordsee|Mittelmeer|Schwarzes Meer
In welcher Stadt steht das Brandenburger Tor?|Berlin|Potsdam|Brandenburg
Wie heißt der größte See Deutschlands (ganz in Deutschland)?|Müritz|Chiemsee|Ammersee
Welcher Fluss fließt durch München?|Isar|Donau|Neckar
In welchem Gebirge liegt der Brocken?|Harz|Erzgebirge|Schwarzwald
Wofür ist Lübeck berühmt?|Marzipan|Lebkuchen|Weißwurst
Welche Stadt ist für ihre Lebkuchen bekannt?|Nürnberg|Bremen|Kiel
Wo findet jedes Jahr das Oktoberfest statt?|München|Stuttgart|Köln
Welche Stadt hat die Stadtmusikanten als Wahrzeichen?|Bremen|Hannover|Hameln
Wo soll der Rattenfänger gewesen sein?|Hameln|Bremen|Goslar
Welche Insel ist für ihre roten Felsen bekannt?|Helgoland|Rügen|Föhr
Wie heißt der lange Fluss, der durch Wien und Budapest fließt?|Donau|Rhein|Oder
Welches Land hat die Form eines Stiefels?|Italien|Spanien|Griechenland
Wie heißt die Hauptstadt von England?|London|Manchester|Dublin
Auf welchem Kontinent liegt Ägypten?|Afrika|Asien|Europa
Wie viele Bundesländer hat Deutschland?|16|12|20`.split("\n").map(l => l.split("|"));

/* ---------- Gruppen-Spielideen für die Turnhalle ---------- */
const D_SPIELIDEEN = [
  ["Ich packe meinen Koffer", "Alle sitzen im Kreis. Die erste Person sagt: „Ich packe meinen Koffer und nehme mit: einen Hut.“ Die nächste wiederholt alles und fügt etwas hinzu. Wer etwas vergisst, bekommt Hilfe von der Gruppe. Variante: Die Dinge gehen nach dem ABC (Apfel, Badeanzug, Creme …)."],
  ["Ball-ABC", "Der Ball wird im Kreis zugeworfen. Wer ihn fängt, nennt ein Wort zum Thema (z. B. Tiere) mit dem nächsten Buchstaben im ABC: Affe – Bär – Chamäleon …"],
  ["Wörterkette", "Das letzte Wort eines Begriffs wird zum Anfang des nächsten: Haustür – Türschloss – Schlossgarten – Gartenzwerg … Dazu kann man den Ball weitergeben."],
  ["Stadt, Land, Fluss im Stehen", "Die Leitung nennt einen Buchstaben. Wer eine Antwort weiß, steht auf und ruft sie. Für jede Kategorie gibt es einen Applaus."],
  ["Sprichwort-Kreis", "Die Leitung beginnt ein Sprichwort („Morgenstund hat …“), die Gruppe ergänzt gemeinsam – dabei werden die Arme nach oben gestreckt."],
  ["Aufstehen oder sitzen bleiben", "Die Leitung liest Aussagen vor. Stimmt die Aussage, stehen alle auf; ist sie falsch, bleiben alle sitzen. Das bringt Kopf und Beine in Schwung."],
  ["Klatsch-Spiel", "Die Leitung liest eine Wortliste. Bei jedem Wort aus einer bestimmten Gruppe (z. B. Tiere) wird einmal geklatscht. Schwieriger: bei Tieren klatschen, bei Pflanzen stampfen."],
  ["Teekesselchen", "Eine Person beschreibt zwei Bedeutungen eines Wortes: „Mein Teekesselchen kann man essen – und es leuchtet.“ (Birne). Die anderen raten."],
  ["Pantomime", "Eine Person zieht eine Karte und spielt die Tätigkeit ohne Worte vor. Die Gruppe rät. Gut für Bewegung und Fantasie."],
  ["Zahlen-Kreis", "Alle zählen reihum. Bei jeder Zahl mit 3 oder jeder Zahl, die durch 3 teilbar ist, wird nicht gesprochen, sondern geklatscht."]
];
