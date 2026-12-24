/* ======================= INHALTE 2 (1.21): Englisch, Lesen, Sachunterricht/Erdkunde, Formen, Geld/Zeit =======================
   Fragen-Zeilen wie in data.js: Frage|richtige Antwort|falsch;falsch;falsch|Tipp (Tipp darf fehlen). */

/* ---------- Englisch: Bild|englisch|deutsch|Kategorie|weitere richtige englische Antworten (beim Sprechen) ---------- */
const EN_WORDS = `
🔴|red|rot|farb;🔵|blue|blau|farb;🟢|green|grün|farb;🟡|yellow|gelb|farb;🟠|orange|orange|farb;🟣|purple|lila|farb|violet;⚫|black|schwarz|farb;⚪|white|weiß|farb;🟤|brown|braun|farb;💗|pink|rosa|farb
🐶|dog|Hund|tier|doggy,puppy;🐱|cat|Katze|tier|kitty,kitten;🐦|bird|Vogel|tier;🐟|fish|Fisch|tier;🐴|horse|Pferd|tier|pony;🐮|cow|Kuh|tier;🐷|pig|Schwein|tier;🐭|mouse|Maus|tier;🐰|rabbit|Hase|tier|bunny;🦆|duck|Ente|tier;🐑|sheep|Schaf|tier;🦁|lion|Löwe|tier;🐘|elephant|Elefant|tier;🐵|monkey|Affe|tier;🐸|frog|Frosch|tier;🐻|bear|Bär|tier|teddy bear;🐯|tiger|Tiger|tier;🐍|snake|Schlange|tier;🐔|chicken|Huhn|tier|hen;🦉|owl|Eule|tier
🍎|apple|Apfel|essen;🍌|banana|Banane|essen;🍞|bread|Brot|essen;🥛|milk|Milch|essen;🧀|cheese|Käse|essen;🥚|egg|Ei|essen;🍕|pizza|Pizza|essen;🎂|cake|Kuchen|essen|birthday cake;🍦|ice cream|Eis|essen;💧|water|Wasser|essen;🧃|juice|Saft|essen;🥕|carrot|Karotte|essen;🍅|tomato|Tomate|essen;🍓|strawberry|Erdbeere|essen;🍇|grapes|Trauben|essen;🍫|chocolate|Schokolade|essen;🥪|sandwich|Sandwich|essen;🍲|soup|Suppe|essen;🥔|potato|Kartoffel|essen;🍪|cookie|Keks|essen|biscuit
👁️|eye|Auge|koerper;👂|ear|Ohr|koerper;👃|nose|Nase|koerper;👄|mouth|Mund|koerper|lips;✋|hand|Hand|koerper;🦶|foot|Fuß|koerper;🦵|leg|Bein|koerper;💪|arm|Arm|koerper;🦷|tooth|Zahn|koerper;👅|tongue|Zunge|koerper
👩|mother|Mutter|familie|mum,mom,mummy,mommy;👨|father|Vater|familie|dad,daddy;👧|sister|Schwester|familie|girl;👦|brother|Bruder|familie|boy;👶|baby|Baby|familie;👵|grandma|Oma|familie|grandmother,granny;👴|grandpa|Opa|familie|grandfather,granddad
📕|book|Buch|schule;🖊️|pen|Kuli|schule;✏️|pencil|Bleistift|schule;🎒|schoolbag|Schultasche|schule|bag,backpack,school bag;📏|ruler|Lineal|schule;✂️|scissors|Schere|schule;🧑‍🏫|teacher|Lehrer|schule;🏫|school|Schule|schule;💻|computer|Computer|schule|laptop;🖍️|crayon|Wachsmalstift|schule|crayons
👕|T-shirt|T-Shirt|kleid|shirt,tshirt,t shirt;👖|trousers|Hose|kleid|jeans,pants;👗|dress|Kleid|kleid;👟|shoes|Schuhe|kleid|shoe,trainers,sneakers;👒|hat|Hut|kleid;🧢|cap|Kappe|kleid;🧦|socks|Socken|kleid|sock;🧥|jacket|Jacke|kleid|coat;🧤|gloves|Handschuhe|kleid|glove;🧣|scarf|Schal|kleid
🏠|house|Haus|haus|home;🚪|door|Tür|haus;🪟|window|Fenster|haus;🛏️|bed|Bett|haus;🪑|chair|Stuhl|haus;💡|lamp|Lampe|haus|light;🛁|bath|Badewanne|haus|bathtub;🛋️|sofa|Sofa|haus|couch;📺|TV|Fernseher|haus|television,tv;🔑|key|Schlüssel|haus
☀️|sun|Sonne|wetter|sunny;🌧️|rain|Regen|wetter|rainy;❄️|snow|Schnee|wetter|snowy;💨|wind|Wind|wetter|windy;☁️|cloud|Wolke|wetter|cloudy;🌳|tree|Baum|wetter;🌸|flower|Blume|wetter;🌙|moon|Mond|wetter;⭐|star|Stern|wetter;🌈|rainbow|Regenbogen|wetter
🚗|car|Auto|verkehr;🚌|bus|Bus|verkehr;🚲|bike|Fahrrad|verkehr|bicycle;🚂|train|Zug|verkehr;✈️|plane|Flugzeug|verkehr|airplane,aeroplane;⛵|boat|Boot|verkehr|sailing boat;🚢|ship|Schiff|verkehr;🚕|taxi|Taxi|verkehr|cab;🚁|helicopter|Hubschrauber|verkehr;🚜|tractor|Traktor|verkehr
🏃|run|rennen|verb|running;🏊|swim|schwimmen|verb|swimming;🍽️|eat|essen|verb|eating;🥤|drink|trinken|verb|drinking;😴|sleep|schlafen|verb|sleeping;📖|read|lesen|verb|reading;✍️|write|schreiben|verb|writing;🎤|sing|singen|verb|singing;💃|dance|tanzen|verb|dancing;⚽|play|spielen|verb|playing;🧗|climb|klettern|verb|climbing;😂|laugh|lachen|verb|laughing
😊|happy|glücklich|gefuehl;😢|sad|traurig|gefuehl;😠|angry|wütend|gefuehl;🥱|tired|müde|gefuehl;🤤|hungry|hungrig|gefuehl;🐘|big|groß|gefuehl|large;🐜|small|klein|gefuehl|little;🔥|hot|heiß|gefuehl;🥶|cold|kalt|gefuehl;🐆|fast|schnell|gefuehl;🐢|slow|langsam|gefuehl;😨|scared|ängstlich|gefuehl|afraid`;
const EN_CATS = { farb: ["Farben", 1, "🎨"], tier: ["Tiere", 1, "🐶"], essen: ["Essen und Trinken", 2, "🍎"], koerper: ["Mein Körper", 2, "👃"], familie: ["Familie", 2, "👨‍👩‍👧"], kleid: ["Kleidung", 2, "👕"], schule: ["In der Schule", 3, "🎒"], haus: ["Zu Hause", 3, "🏠"], wetter: ["Wetter und Natur", 3, "🌦️"], verkehr: ["Fahrzeuge", 3, "🚗"], verb: ["Was tust du? (Verben)", 4, "🏃"], gefuehl: ["Wie ist es? (Adjektive)", 4, "😊"] };
const EN_NUM = "zero,one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen,twenty";
const EN_TENS = "twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety";
const EN_DAYS = "Monday|Montag,Tuesday|Dienstag,Wednesday|Mittwoch,Thursday|Donnerstag,Friday|Freitag,Saturday|Samstag,Sunday|Sonntag";
const EN_MONTHS = "January|Januar,February|Februar,March|März,April|April,May|Mai,June|Juni,July|Juli,August|August,September|September,October|Oktober,November|November,December|Dezember";
/* Sätze und Grammatik: englische Frage|richtig|falsch;falsch;falsch|Tipp */
const EN_Q = {
  hello: `Hello!|Hallo!|Tschüss!;Danke!;Bitte!
Goodbye!|Tschüss!|Hallo!;Gute Nacht!;Danke!
Good morning!|Guten Morgen!|Gute Nacht!;Guten Abend!;Hallo!
Good night!|Gute Nacht!|Guten Morgen!;Tschüss!;Danke!
Thank you!|Danke!|Bitte!;Hallo!;Entschuldigung!
Please.|Bitte.|Danke.;Ja.;Nein.
Yes.|Ja.|Nein.;Bitte.;Danke.
No.|Nein.|Ja.;Bitte.;Hallo.
Sorry!|Entschuldigung!|Danke!;Hallo!;Bitte!
How are you?|Wie geht es dir?|Wie heißt du?;Wie alt bist du?;Wo wohnst du?
I'm fine.|Mir geht es gut.|Ich bin müde.;Ich heiße Tom.;Ich bin sieben.
What's your name?|Wie heißt du?|Wie geht es dir?;Wo wohnst du?;Wie alt bist du?
My name is Tom.|Ich heiße Tom.|Ich bin Toms Freund.;Tom ist mein Bruder.;Ich mag Tom.
How old are you?|Wie alt bist du?|Wie heißt du?;Wie geht es dir?;Wo bist du?
I'm seven.|Ich bin sieben.|Ich habe sieben.;Ich heiße Sieben.;Es ist sieben Uhr.
See you!|Bis bald!|Ich sehe dich nicht.;Hallo!;Schau mal!`,
  fragen: `___ is your name? – My name is Lisa.|What|Where;Who;How
___ are you? – I'm fine, thank you.|How|What;Where;When
___ old are you? – I'm nine.|How|What;Who;Where
___ do you live? – I live in Berlin.|Where|What;Who;When
___ is your birthday? – In May.|When|Where;Who;How
___ is that? – That's my sister.|Who|What;Where;How
___ colour is the sky? – It's blue.|What|Who;Where;How
Was heißt „where“?|wo|was;wer;wann
Was heißt „who“?|wer|wo;wie;was
Was heißt „when“?|wann|wer;wo;was
Was heißt „what“?|was|wer;wo;wie
Was heißt „how“?|wie|wo;wann;wer
Was heißt „why“?|warum|wann;was;wo
___ are you sad? – Because my cat is ill.|Why|What;Where;Who`,
  plural: `one dog – two …|dogs|doges;dog;doggs
one cat – three …|cats|cates;cat;catts
one bus – two …|buses|buss;bus;busis
one box – two …|boxes|boxs;box;boxies
one baby – two …|babies|babys;baby;babyes
one child – three …|children|childs;childes;child
one man – two …|men|mans;manes;man
one woman – two …|women|womans;womanes;woman
one mouse – two …|mice|mouses;mousies;mouse
one foot – two …|feet|foots;footes;feet's
one tooth – many …|teeth|tooths;toothes;tooth
one sheep – ten …|sheep|sheeps;sheepes;shoop
one fish – five …|fish|fishs;fishies;fishen
one apple – six …|apples|apple;appless;applen`,
  be: `I ___ ten years old.|am|is;are|I → am
She ___ my friend.|is|am;are|he, she, it → is
We ___ in the garden.|are|is;am|we, you, they → are
They ___ happy.|are|is;am|we, you, they → are
My dog ___ very big.|is|are;am|my dog = it → is
You ___ a good singer.|are|is;am|you → are
Tom and Lisa ___ at school.|are|is;am|zwei Personen = they → are
It ___ cold today.|is|are;am|it → is
I ___ hungry.|am|is;are|I → am
The cats ___ in the box.|are|is;am|mehrere Katzen = they → are
He ___ my brother.|is|are;am|he → is
We ___ not tired.|are|is;am|we → are`,
  have: `I ___ a red bike.|have|has;haves|I, you, we, they → have
She ___ a little sister.|has|have;haves|he, she, it → has
We ___ a big garden.|have|has;is|we → have
My dad ___ a new car.|has|have;are|my dad = he → has
They ___ two dogs.|have|has;is|they → have
Tom ___ blue eyes.|has|have;is|Tom = he → has
You ___ a nice bag.|have|has;are|you → have
The cat ___ a long tail.|has|have;is|the cat = it → has
I ___ got a pet.|have|has;am|I → have got
He ___ got a brother.|has|have;is|he → has got`,
  simple: `He ___ football every day. (play)|plays|play;playing;plaies|he, she, it: -s anhängen!
I ___ milk in the morning. (drink)|drink|drinks;drinking;drinkes|I: kein -s
She ___ to school. (go)|goes|go;gos;going|go → goes
My mum ___ a car. (drive)|drives|drive;driving;drived|she/my mum → -s
We ___ TV in the evening. (watch)|watch|watches;watchs;watching|we: kein -s
Lisa ___ her teeth. (brush)|brushes|brush;brushs;brushing|nach sh: -es
The baby ___ a lot. (cry)|cries|crys;cry;cryes|y → ies
They ___ in a big house. (live)|live|lives;living;lifes|they: kein -s
Tom ___ his homework. (do)|does|do;dos;doing|do → does
It ___ a lot in April. (rain)|rains|rain;raining;rainy|it → -s
You ___ very well. (sing)|sing|sings;singing;singes|you: kein -s
My cat ___ all day. (sleep)|sleeps|sleep;sleeping;sleepes|my cat = it → -s
He ___ not like fish.|does|do;is;has|Verneinung bei he/she/it: does not
I ___ not like spiders.|do|does;am;have|Verneinung bei I/you/we/they: do not`,
  prep: `auf|on|in;under;next to
in|in|on;under;behind
unter|under|on;in;over
neben|next to|behind;under;in front of
hinter|behind|in front of;next to;on
vor (Ort)|in front of|behind;under;on
zwischen|between|behind;under;next to
The ball is ___ the box. (unter)|under|on;in;behind
The cat is ___ the bed. (auf)|on|under;in;behind
The milk is ___ the fridge. (in)|in|on;under;next to
The dog is ___ the tree. (hinter)|behind|in front of;on;in
The bike is ___ the car. (neben)|next to|under;in;on`,
  past: `Yesterday I ___ to school. (go)|went|goed;go;gone|go → went (unregelmäßig)
Last week we ___ football. (play)|played|plaied;play;plays|regelmäßig: -ed
She ___ a cake yesterday. (make)|made|maked;make;makes|make → made
Yesterday I ___ a dog in the park. (see)|saw|seed;see;seen|see → saw
Last night they ___ to music. (listen)|listened|listenned;listen;listens|regelmäßig: -ed
An hour ago he ___ an apple. (eat)|ate|eated;eat;eaten|eat → ate
Last summer we ___ in a hotel. (stay)|stayed|staied;stay;stays|regelmäßig: -ed
Yesterday my dad ___ me a book. (buy)|bought|buyed;buy;buys|buy → bought
I ___ very happy yesterday. (be)|was|were;am;is|I/he/she/it → was
They ___ at home last Sunday. (be)|were|was;are;is|we/you/they → were
Last week she ___ a letter. (write)|wrote|writed;write;written|write → wrote
We ___ a lot of fun yesterday. (have)|had|haved;have;has|have → had
Yesterday the dog ___ away. (run)|ran|runned;run;runs|run → ran
I ___ my homework yesterday. (do)|did|doed;do;done|do → did
He ___ the window two minutes ago. (open)|opened|openned;open;opens|regelmäßig: -ed
Yesterday she ___ to the shop. (come)|came|comed;come;comes|come → came`,
  prog: `Look! The dog ___ . (run)|is running|runs;run;are running|be + -ing
I ___ a book at the moment. (read)|am reading|reading;read;is reading|I → am + -ing
They ___ football now. (play)|are playing|is playing;plays;playing|they → are + -ing
Listen! She ___ . (sing)|is singing|are singing;sings;singing|she → is + -ing
We ___ dinner right now. (eat)|are eating|is eating;eats;eating|we → are + -ing
Look! He ___ in the pool. (swim)|is swimming|is swiming;swims;are swimming|swim → swimming (Doppel-m)
Be quiet! The baby ___ . (sleep)|is sleeping|sleeps;are sleeping;sleeping|the baby = it → is + -ing
Look! It ___ outside. (rain)|is raining|rains;are raining;raining|it → is + -ing
Right now you ___ a nice picture. (paint)|are painting|is painting;paints;painting|you → are + -ing
Mum ___ a cake now. (make)|is making|is makeing;makes;are making|make → making (e fällt weg)`,
  comp: `big – bigger – …|biggest|bigest;more big;most big
small – smaller – …|smallest|smalest;most small;more small
fast – … – fastest|faster|more fast;fastter;fastest
happy – happier – …|happiest|happyest;most happy;happier
good – … – best|better|gooder;more good;goodest
bad – worse – …|worst|baddest;worser;most bad
beautiful – … – most beautiful|more beautiful|beautifuler;beautifullest;most beautiful
An elephant is ___ than a mouse. (big)|bigger|biggest;more big;big
A cheetah is the ___ animal. (fast)|fastest|faster;most fast;fast
My bag is ___ than your bag. (heavy)|heavier|heavyer;more heavy;heaviest
This is the ___ day of my life! (good)|best|better;goodest;most good
Winter is ___ than summer. (cold)|colder|coldest;more cold;cold`,
  will: `Tomorrow it ___ rain.|will|is;was;did|Zukunft: will + Verb
I ___ be eleven next year.|will|am;was;did|will + Verb
Look at the clouds! It ___ rain.|is going to|will be;goes;rains|Man sieht es schon kommen: going to
We ___ visit grandma on Sunday. (Plan)|are going to|is going to;goes to;going
She ___ to the cinema tomorrow. (Plan)|is going to go|go;goes;went
Was heißt „I will help you.“?|Ich werde dir helfen.|Ich habe dir geholfen.;Ich helfe dir nicht.;Hilf mir!
Was heißt „next week“?|nächste Woche|letzte Woche;diese Woche;jeden Tag
Was heißt „tomorrow“?|morgen|gestern;heute;übermorgen
Was heißt „yesterday“?|gestern|morgen;heute;vorgestern`,
  dodoes: `___ you like pizza? – Yes, I do.|Do|Does;Are;Is|I/you/we/they → Do
___ she play the piano? – Yes, she does.|Does|Do;Is;Has|he/she/it → Does
___ they live in London?|Do|Does;Are;Is|they → Do
___ your dog bark a lot?|Does|Do;Is;Are|your dog = it → Does
___ he have a sister?|Does|Do;Has;Is|he → Does
___ we have English today?|Do|Does;Are;Is|we → Do
I ___ like carrots.|don't|doesn't;not;isn't|I → don't
She ___ like spiders.|doesn't|don't;not;isn't|she → doesn't
They ___ play tennis.|don't|doesn't;aren't;not|they → don't
My brother ___ eat fish.|doesn't|don't;isn't;not|my brother = he → doesn't`,
  saetze: `I like ice cream.|Ich mag Eis.|Ich habe Eis.;Ich bin ein Eis.;Ich esse kein Eis.
I can swim.|Ich kann schwimmen.|Ich schwimme nicht.;Ich will schwimmen.;Du kannst schwimmen.
I have got a dog.|Ich habe einen Hund.|Ich bin ein Hund.;Ich mag Hunde.;Mein Hund ist groß.
It's sunny today.|Heute ist es sonnig.|Heute regnet es.;Morgen ist es sonnig.;Die Sonne ist gelb.
Can I have an apple, please?|Kann ich bitte einen Apfel haben?|Ich habe einen Apfel.;Magst du Äpfel?;Wo ist der Apfel?
Where is my bag?|Wo ist meine Tasche?|Was ist in der Tasche?;Das ist meine Tasche.;Wer hat die Tasche?
Open the door, please.|Mach bitte die Tür auf.|Mach bitte die Tür zu.;Die Tür ist offen.;Wo ist die Tür?
Close your books.|Schließt eure Bücher.|Öffnet eure Bücher.;Lest eure Bücher.;Wo sind die Bücher?
Let's play!|Lass uns spielen!|Ich spiele nicht.;Spielst du?;Wir haben gespielt.
I don't like spiders.|Ich mag keine Spinnen.|Ich mag Spinnen.;Ich habe eine Spinne.;Spinnen mögen mich.
What time is it?|Wie spät ist es?|Was ist das?;Wie alt bist du?;Welcher Tag ist heute?
It's three o'clock.|Es ist drei Uhr.|Es ist halb drei.;Es ist Viertel nach drei.;Ich bin drei.
My favourite colour is green.|Meine Lieblingsfarbe ist Grün.|Ich mag kein Grün.;Grün ist hässlich.;Mein Pullover ist grün.
Happy birthday!|Alles Gute zum Geburtstag!|Frohe Weihnachten!;Gute Besserung!;Viel Glück!`
};

/* ---------- Lesen und Verstehen ---------- */
/* Klasse 1: Satz lesen → Bild (Satz|richtig|falsch,falsch,falsch) */
const READ1 = `Der Hund spielt mit dem Ball.|🐶|🐱,🐟,🐦
Die Katze trinkt Milch.|🐱|🐶,🐭,🐰
Im Winter fällt Schnee.|❄️|☀️,🍂,🌷
Mia isst eine Banane.|🍌|🍎,🍕,🥕
Der Fisch schwimmt im Wasser.|🐟|🐦,🐌,🐝
Das Auto ist rot.|🚗|🚲,🚂,✈️
Der Vogel sitzt im Nest.|🐦|🐟,🐶,🐞
Die Sonne scheint hell.|☀️|🌙,⭐,☁️
Opa liest ein Buch.|📖|⚽,🎸,🍰
Wir bauen einen Schneemann.|⛄|🏖️,🎃,🌳
Das Flugzeug fliegt hoch.|✈️|🚗,🚢,🚂
Der Hase frisst eine Möhre.|🥕|🍌,🍕,🍇
Am Himmel ist ein Regenbogen.|🌈|⛄,🔥,🍄
Ich putze meine Zähne.|🦷|👂,👃,🦶
Der Zug fährt in den Bahnhof.|🚂|🚌,🚲,🚀
Die Biene fliegt zur Blume.|🐝|🐜,🐌,🦋
Im Herbst fallen die Blätter.|🍂|❄️,🌷,☀️
Lena hat Geburtstag.|🎂|🎄,🎃,🥚
Der Bär schläft in seiner Höhle.|🐻|🦊,🐰,🦉
Ben zieht seine Jacke an.|🧥|👗,👟,🧢`;
/* Klasse 1: stimmt das? (Satz|ja/nein) */
const READ1TF = `Die Sonne ist gelb.|ja;Ein Hund kann fliegen.|nein;Fische leben im Wasser.|ja;Eine Banane ist blau.|nein;Im Winter ist es oft kalt.|ja;Kühe geben Milch.|ja;Ein Auto hat drei Räder.|nein;Schnee ist warm.|nein;Ein Vogel hat Federn.|ja;Nachts scheint der Mond.|ja;Katzen sagen Muh.|nein;Ein Apfel wächst am Baum.|ja;Eine Woche hat zehn Tage.|nein;Mit den Ohren hören wir.|ja;Ein Elefant ist klein wie eine Maus.|nein;Zitronen sind sauer.|ja;Im Sommer schneit es bei uns.|nein;Ein Baby ist älter als Oma.|nein;Mit dem Fahrrad kann man fahren.|ja;Gras ist grün.|ja`;
/* Klasse 2–6: kleine Texte mit Fragen. Text \n Frage|richtig|falsch;falsch;falsch (mehrere Fragen je Text). Texte durch Leerzeile getrennt. */
const READ = {
  2: `Tim hat einen kleinen Hund. Er heißt Bello. Jeden Morgen gehen sie zusammen in den Park.
Wie heißt der Hund?|Bello|Tim;Bruno;Max
Wohin gehen Tim und Bello?|in den Park|in die Schule;zum Bäcker;ins Kino

Lea hat heute Geburtstag. Sie wird acht Jahre alt. Ihre Freunde bringen Geschenke mit.
Wie alt wird Lea?|acht|sieben;neun;sechs
Was bringen die Freunde mit?|Geschenke|Blumen;Kuchen;Bücher

Es regnet. Paul nimmt seinen roten Regenschirm. Er springt in jede Pfütze.
Wie ist das Wetter?|Es regnet.|Die Sonne scheint.;Es schneit.;Es ist windig.
Welche Farbe hat der Regenschirm?|rot|blau;gelb;grün

Oma backt einen Kuchen. Mia hilft ihr. Sie rühren Mehl, Eier und Zucker zusammen.
Was backt Oma?|einen Kuchen|Brot;Kekse;eine Pizza
Wer hilft Oma?|Mia|Opa;Paul;Mama

Die Katze Minka liegt auf dem Sofa. Sie schläft und schnurrt. Plötzlich hört sie eine Maus.
Wo liegt Minka?|auf dem Sofa|im Bett;im Garten;unter dem Tisch
Was hört Minka?|eine Maus|einen Hund;einen Vogel;die Klingel

Im Zoo sehen die Kinder einen Elefanten. Er ist sehr groß und grau. Mit seinem Rüssel trinkt er Wasser.
Welche Farbe hat der Elefant?|grau|braun;weiß;rot
Womit trinkt der Elefant?|mit dem Rüssel|mit dem Maul;mit den Ohren;mit einem Becher

Max fährt mit dem Fahrrad zur Schule. Er trägt einen Helm. So ist er sicher.
Womit fährt Max zur Schule?|mit dem Fahrrad|mit dem Bus;mit dem Auto;mit dem Roller
Warum trägt Max einen Helm?|damit er sicher ist|weil es regnet;weil er friert;weil er cool aussieht`,
  3: `Am Samstag fährt Familie Berg an den See. Papa packt den Picknickkorb. Lena nimmt ihren Ball mit und Jonas seine Taucherbrille. Am See ist das Wasser ganz klar. Jonas sieht sogar kleine Fische.
Wann fährt die Familie an den See?|am Samstag|am Sonntag;am Montag;am Freitag
Wer packt den Picknickkorb?|Papa|Mama;Lena;Jonas
Was sieht Jonas im Wasser?|kleine Fische|Steine;einen Frosch;eine Ente

Frau Klein ist Bäckerin. Sie steht jeden Morgen um vier Uhr auf. Dann backt sie Brötchen, Brezeln und Brot. Um sieben Uhr kommen die ersten Kunden. Viele kaufen frische Brötchen zum Frühstück.
Was ist Frau Klein von Beruf?|Bäckerin|Lehrerin;Ärztin;Köchin
Wann steht sie auf?|um vier Uhr|um sieben Uhr;um sechs Uhr;um zwölf Uhr
Warum kaufen viele Kunden Brötchen?|zum Frühstück|zum Mittagessen;für die Enten;zum Geburtstag

Der Igel Stachel sucht Futter. Es ist schon Herbst und die Tage werden kalt. Stachel frisst viele Käfer und Schnecken. Er braucht ein dickes Fettpolster. Denn im Winter hält er Winterschlaf unter einem Laubhaufen.
Welche Jahreszeit ist es?|Herbst|Frühling;Sommer;Winter
Was frisst Stachel?|Käfer und Schnecken|Äpfel und Birnen;Mäuse;Gras
Wo schläft der Igel im Winter?|unter einem Laubhaufen|im Haus;in einem Baum;im Wasser

Heute ist Sportfest. Emma läuft beim Wettrennen mit. Sie ist sehr aufgeregt. Am Start fällt sie fast hin, aber dann rennt sie los. Sie wird Zweite und bekommt eine Silbermedaille.
Wie fühlt sich Emma vor dem Rennen?|aufgeregt|müde;traurig;wütend
Welchen Platz macht Emma?|den zweiten|den ersten;den dritten;den letzten
Was bekommt Emma?|eine Silbermedaille|eine Goldmedaille;einen Pokal;nichts

Ben möchte ein Haustier. Mama sagt: „Ein Hund macht viel Arbeit. Man muss jeden Tag mit ihm spazieren gehen.“ Ben verspricht, sich zu kümmern. Am Ende bekommen sie zwei Meerschweinchen aus dem Tierheim.
Was wünscht sich Ben?|ein Haustier|ein Fahrrad;ein Buch;ein Spiel
Warum zögert Mama beim Hund?|Ein Hund macht viel Arbeit.|Hunde sind zu teuer.;Ben hat Angst vor Hunden.;Hunde sind laut.
Woher kommen die Meerschweinchen?|aus dem Tierheim|aus dem Zoo;vom Bauernhof;aus dem Wald`,
  4: `Bienen sind sehr fleißige Tiere. In einem Bienenstock leben im Sommer bis zu 50 000 Bienen. Es gibt nur eine Königin. Sie legt die Eier. Die Arbeiterinnen sammeln Nektar und Pollen von Blüten. Aus dem Nektar machen sie Honig. Beim Sammeln bestäuben die Bienen die Blüten. Nur so können später Äpfel und Kirschen wachsen.
Wie viele Königinnen gibt es in einem Bienenstock?|eine|zwei;zehn;viele
Woraus machen Bienen Honig?|aus Nektar|aus Pollen;aus Wasser;aus Blättern
Warum sind Bienen wichtig für Obst?|Sie bestäuben die Blüten.|Sie fressen Schädlinge.;Sie gießen die Bäume.;Sie machen Obst süß.

Der Rhein ist einer der längsten Flüsse in Deutschland. Er entspringt in den Schweizer Alpen. Dann fließt er durch den Bodensee und weiter nach Norden. Große Städte wie Köln und Düsseldorf liegen am Rhein. In den Niederlanden mündet er in die Nordsee. Auf dem Rhein fahren viele Schiffe mit Waren.
Wo entspringt der Rhein?|in den Schweizer Alpen|im Schwarzwald;an der Nordsee;in Köln
In welches Meer mündet der Rhein?|in die Nordsee|in die Ostsee;ins Mittelmeer;ins Schwarze Meer
Wofür wird der Rhein genutzt?|Schiffe transportieren Waren.|Man fährt dort Ski.;Dort wächst Getreide.;Man baut dort Häuser.

Früher gab es kein elektrisches Licht. Die Menschen benutzten Kerzen und Öllampen. Im Jahr 1879 baute Thomas Edison eine Glühbirne, die lange leuchtete. Heute nutzen wir meist LED-Lampen. Sie brauchen viel weniger Strom als alte Glühbirnen.
Was benutzten die Menschen früher für Licht?|Kerzen und Öllampen|Taschenlampen;LED-Lampen;Laternen mit Strom
Wer baute 1879 eine lange leuchtende Glühbirne?|Thomas Edison|Albert Einstein;Isaac Newton;Carl Benz
Was ist der Vorteil von LED-Lampen?|Sie brauchen weniger Strom.|Sie sind heißer.;Sie leuchten bunter.;Sie sind älter.

Der Maulwurf lebt fast immer unter der Erde. Er gräbt lange Gänge mit seinen großen, schaufelartigen Vorderpfoten. Seine Augen sind sehr klein, denn im Dunkeln braucht er sie kaum. Dafür kann er sehr gut riechen und fühlen. Er frisst vor allem Regenwürmer und Insektenlarven. Die Erdhügel im Garten zeigen, wo ein Maulwurf wohnt.
Womit gräbt der Maulwurf?|mit den Vorderpfoten|mit der Nase;mit den Zähnen;mit dem Schwanz
Warum sind seine Augen so klein?|Er braucht sie im Dunkeln kaum.|Er ist noch jung.;Er schläft viel.;Er hat Angst vor Licht.
Woran erkennt man, dass ein Maulwurf da ist?|an Erdhügeln|an Spuren im Schnee;an Federn;an abgefressenen Blättern`,
  5: `Lisa wollte unbedingt beim Theaterstück der Schule die Hauptrolle spielen. Doch die Lehrerin gab die Rolle an Marie. Lisa bekam nur eine kleine Rolle als Baum. Zuerst war sie enttäuscht und wollte gar nicht mitmachen. Bei den Proben merkte sie aber, dass Marie vor Aufregung oft ihren Text vergaß. Lisa flüsterte ihr aus ihrem Baumkostüm die Sätze zu. Bei der Aufführung klappte alles und Marie bedankte sich am Ende ganz besonders bei Lisa.
Warum war Lisa zuerst enttäuscht?|Sie bekam nicht die Hauptrolle.|Sie durfte gar nicht mitspielen.;Ihr Kostüm war kaputt.;Marie war gemein zu ihr.
Wie half Lisa ihrer Mitschülerin?|Sie flüsterte ihr den Text zu.|Sie spielte ihre Rolle.;Sie übte zu Hause mit ihr.;Sie sagte die Aufführung ab.
Welche Überschrift passt am besten?|Ein Baum hilft mit|Marie ist krank;Das Theater brennt;Lisa spielt die Hauptrolle

Pinguine leben fast nur auf der Südhalbkugel der Erde. Sie können nicht fliegen, sind aber hervorragende Schwimmer. Ihre Flügel benutzen sie wie Flossen. Kaiserpinguine leben in der Antarktis, wo es oft minus 40 Grad kalt ist. Damit sie nicht erfrieren, stehen sie in großen Gruppen eng zusammen und wechseln sich am warmen Platz in der Mitte ab. Das Männchen brütet das Ei auf seinen Füßen aus, während das Weibchen im Meer Futter sucht.
Wofür benutzen Pinguine ihre Flügel?|zum Schwimmen|zum Fliegen;zum Graben;zum Brüten
Wie schützen sich Kaiserpinguine vor der Kälte?|Sie stehen eng in Gruppen zusammen.|Sie bauen Höhlen aus Eis.;Sie fliegen in den Süden.;Sie schlafen im Wasser.
Wer brütet beim Kaiserpinguin das Ei aus?|das Männchen|das Weibchen;beide abwechselnd;niemand
Was bedeutet „hervorragend“ im Text?|sehr gut|sehr schlecht;sehr schnell;sehr selten

Jedes Jahr landen Millionen Tonnen Plastik im Meer. Viele Tiere halten Plastiktüten für Quallen und fressen sie. Kleine Plastikteile, das Mikroplastik, gelangen in Fische und damit auch auf unsere Teller. Jeder kann helfen: mit Stoffbeuteln einkaufen, Müll richtig trennen und am Strand nichts liegen lassen.
Warum fressen manche Tiere Plastiktüten?|Sie halten sie für Quallen.|Plastik schmeckt süß.;Sie haben großen Hunger.;Sie spielen damit.
Was ist Mikroplastik?|kleine Plastikteile|ein kleines Mikroskop;eine Fischart;eine Art Qualle
Welcher Tipp steht im Text?|mit Stoffbeuteln einkaufen|weniger Fisch essen;nicht mehr ans Meer fahren;Plastik verbrennen`,
  6: `Als Jonas die Tür zum Dachboden öffnete, schlug ihm der Geruch von altem Staub entgegen. Zwischen Kisten und vergilbten Zeitungen entdeckte er eine verschlossene Holztruhe. Sein Herz klopfte. Er erinnerte sich an die Geschichten seines Urgroßvaters, der angeblich einmal einen Schatz versteckt hatte. Mit zitternden Händen öffnete er die Truhe – und fand darin nur alte Briefe. Doch beim Lesen merkte er, dass diese Briefe viel wertvoller waren als Gold: Sie erzählten das Leben seines Urgroßvaters.
Wie fühlte sich Jonas, als er die Truhe fand?|aufgeregt|gelangweilt;wütend;müde
Was fand Jonas in der Truhe?|alte Briefe|Gold;Spielzeug;Fotos
Warum waren die Briefe für Jonas wertvoll?|Sie erzählten vom Leben seines Urgroßvaters.|Man konnte sie teuer verkaufen.;Sie waren aus Gold.;Darin stand, wo der Schatz liegt.
Was bedeutet „vergilbt“?|alt und gelblich geworden|frisch gedruckt;gelb angemalt;nass geworden

Die Erde erwärmt sich. Der Hauptgrund ist, dass Menschen Kohle, Erdöl und Erdgas verbrennen. Dabei entsteht Kohlendioxid, ein Gas, das die Wärme in der Lufthülle festhält – ähnlich wie das Glas eines Gewächshauses. Man spricht deshalb vom Treibhauseffekt. Die Folgen sind schmelzende Gletscher, ein steigender Meeresspiegel und häufigere Unwetter. Erneuerbare Energien wie Sonne, Wind und Wasser können helfen, weniger Kohlendioxid auszustoßen.
Was ist laut Text der Hauptgrund für die Erwärmung?|das Verbrennen von Kohle, Öl und Gas|die Sonne wird heißer;zu viele Bäume;Vulkanausbrüche
Womit wird der Treibhauseffekt verglichen?|mit dem Glas eines Gewächshauses|mit einem Kühlschrank;mit einem Regenschirm;mit einer Heizung
Welche Energiequelle ist erneuerbar?|Wind|Erdöl;Kohle;Erdgas
Welche Folge wird im Text genannt?|Der Meeresspiegel steigt.|Es gibt mehr Schnee.;Die Erde dreht sich schneller.;Die Tage werden länger.

Der Wanderfalke ist der schnellste Vogel der Welt. Wenn er sich im Sturzflug auf seine Beute stürzt, erreicht er über 300 Kilometer pro Stunde. Vor etwa 50 Jahren war er in Deutschland fast ausgestorben, weil ein Pflanzengift seine Eier dünn und zerbrechlich machte. Nachdem das Gift verboten wurde und Naturschützer seine Brutplätze schützten, erholte sich der Bestand. Heute brüten Wanderfalken sogar auf Kirchtürmen mitten in Großstädten.
Wie schnell ist der Wanderfalke im Sturzflug?|über 300 km/h|etwa 30 km/h;etwa 100 km/h;über 1000 km/h
Warum war er fast ausgestorben?|Ein Gift machte seine Eier zerbrechlich.|Er wurde gejagt.;Er fand kein Futter.;Es gab zu viele Städte.
Was half dem Wanderfalken?|Das Gift wurde verboten und Brutplätze geschützt.|Man fütterte ihn im Winter.;Man brachte ihn in Zoos.;Man baute Kirchtürme für ihn.
Was ist die Hauptaussage des Textes?|Naturschutz kann bedrohten Tieren helfen.|Falken sind gefährlich.;Städte sind schlecht für Vögel.;Kirchtürme sind sehr hoch.`
};

/* ---------- Sachunterricht und Erdkunde ---------- */
const SEASONS = ["Frühling", "Sommer", "Herbst", "Winter"];
const SEASON_PICS = "⛄|Winter,❄️|Winter,🎄|Winter,🛷|Winter,🌷|Frühling,🐣|Frühling,🌸|Frühling,🐝|Frühling,🏖️|Sommer,🍦|Sommer,🏊|Sommer,🍉|Sommer,🍂|Herbst,🎃|Herbst,🍄|Herbst,🌰|Herbst";
const WEEKDAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const BODY = "👃|Nase,👂|Ohr,👁️|Auge,👄|Mund,✋|Hand,🦶|Fuß,🦵|Bein,💪|Arm,🦷|Zahn,👅|Zunge";
const SINNE = `Womit hörst du?|mit den Ohren|mit den Augen;mit der Nase;mit der Zunge
Womit siehst du?|mit den Augen|mit den Ohren;mit der Haut;mit der Nase
Womit riechst du?|mit der Nase|mit den Ohren;mit den Augen;mit den Händen
Womit schmeckst du?|mit der Zunge|mit der Nase;mit den Ohren;mit den Füßen
Womit fühlst du, ob etwas weich ist?|mit der Haut|mit den Ohren;mit den Augen;mit der Nase
Wie viele Sinne hat der Mensch?|fünf|drei;zehn;zwei
Wie viele Finger hast du an einer Hand?|fünf|vier;sechs;zehn
Wo ist dein Knie?|am Bein|am Arm;am Kopf;am Bauch`;
const BABIES = "🐄|Kuh|Kalb,🐎|Pferd|Fohlen,🐑|Schaf|Lamm,🐕|Hund|Welpe,🐈|Katze|Kätzchen,🐖|Schwein|Ferkel,🐔|Huhn|Küken,🦌|Reh|Kitz,🐐|Ziege|Zicklein,🐻|Bär|Bärenjunges,🐸|Frosch|Kaulquappe,🦋|Schmetterling|Raupe";
const VERKEHR = `Bei welcher Ampelfarbe darfst du gehen?|Grün|Rot;Gelb;Blau
Was bedeutet eine rote Ampel?|stehen bleiben|schnell laufen;gehen;hupen
Wo gehst du am sichersten über die Straße?|an der Ampel oder am Zebrastreifen|zwischen parkenden Autos;in der Kurve;wo es am schnellsten geht
Was trägst du beim Radfahren auf dem Kopf?|einen Helm|eine Mütze;einen Hut;nichts
Bevor du über die Straße gehst, schaust du …|links, rechts, links|nur nach vorne;nach oben;gar nicht
Auf welcher Straßenseite fahren Autos in Deutschland?|rechts|links;in der Mitte;egal
Welche Nummer hat die Feuerwehr?|112|110;123;911
Welche Nummer hat die Polizei?|110|112;911;100
Was macht dich im Dunkeln für Autofahrer sichtbar?|Reflektoren und helle Kleidung|eine dunkle Jacke;eine Sonnenbrille;ein Regenschirm
Was bedeutet ein rundes Schild mit rotem Rand und Querbalken: 🚫?|Verbot|Erlaubnis;Gefahr;Spielplatz
Wo fährst du als Kind (bis 8 Jahre) mit dem Fahrrad?|auf dem Gehweg|auf der Autobahn;auf der Straße in der Mitte;auf den Schienen
Was muss ein Fahrrad zum Bremsen haben?|zwei Bremsen|eine Hupe;einen Korb;einen Ständer`;
const TIERGRUPPEN = ["Säugetier", "Vogel", "Fisch", "Insekt", "Reptil", "Amphibie"];
const TIERE_GR = "🐶|Hund|Säugetier,🐬|Delfin|Säugetier,🐋|Wal|Säugetier,🦇|Fledermaus|Säugetier,🐄|Kuh|Säugetier,🐘|Elefant|Säugetier,🐧|Pinguin|Vogel,🦅|Adler|Vogel,🐓|Huhn|Vogel,🦉|Eule|Vogel,🦈|Hai|Fisch,🐟|Forelle|Fisch,🐠|Clownfisch|Fisch,🐝|Biene|Insekt,🐞|Marienkäfer|Insekt,🦋|Schmetterling|Insekt,🐜|Ameise|Insekt,🐍|Schlange|Reptil,🐢|Schildkröte|Reptil,🐊|Krokodil|Reptil,🦎|Eidechse|Reptil,🐸|Frosch|Amphibie";
const NATUR3 = `Wie viele Beine hat ein Insekt?|6|4;8;10
Wie viele Beine hat eine Spinne?|8|6;4;10|Spinnen sind keine Insekten!
Was trinken Säugetier-Babys?|Milch|Wasser;Saft;Tee
Womit atmen Fische?|mit Kiemen|mit der Lunge;mit der Nase;gar nicht
Welches Tier legt Eier?|Huhn|Kuh;Hund;Katze
Welches Tier hält Winterschlaf?|Igel|Fuchs;Reh;Hase
Mit welchem Teil nimmt eine Pflanze Wasser auf?|mit der Wurzel|mit der Blüte;mit dem Blatt;mit dem Stängel
Was braucht eine Pflanze zum Wachsen?|Wasser, Licht und Erde|nur Dunkelheit;nur Zucker;Milch
Aus der Blüte wird später …|die Frucht|die Wurzel;der Stamm;das Blatt
Woran erkennt man das Alter eines Baumes?|an den Jahresringen|an der Höhe;an den Blättern;an der Rinde
Welcher Baum hat Nadeln?|Tanne|Eiche;Buche;Ahorn
Welche Frucht wächst an der Eiche?|Eichel|Kastanie;Apfel;Zapfen`;
const WASSER = `Eis ist …|fest|flüssig;gasförmig
Wasser aus dem Wasserhahn ist …|flüssig|fest;gasförmig
Wasserdampf ist …|gasförmig|fest;flüssig
Bei wie viel Grad gefriert Wasser?|0 °C|100 °C;10 °C;50 °C
Bei wie viel Grad kocht Wasser?|100 °C|0 °C;50 °C;200 °C
Wenn Wasser verdunstet, wird es zu …|Wasserdampf|Eis;Schnee;Salz
Was passiert, wenn Wasserdampf abkühlt?|Es bilden sich Wolken und Tropfen.|Es wird zu Feuer.;Es verschwindet.;Es wird zu Sand.
Wie heißt der Weg des Wassers von Meer zu Wolke zu Regen?|Wasserkreislauf|Wasserfall;Wasserrad;Wasserweg
Was schwimmt auf dem Wasser?|ein Korken|ein Stein;ein Nagel;ein Schlüssel
Warum soll man Wasser sparen?|Sauberes Wasser ist wertvoll.|Wasser ist giftig.;Wasser macht dick.;Es gibt zu viel Wasser.
Was löst sich in Wasser auf?|Zucker|Sand;Steine;Öl
Woraus besteht eine Wolke?|aus winzigen Wassertröpfchen|aus Watte;aus Rauch;aus Luft allein`;
const GESUND = `Was ist ein gesundes Pausenbrot?|Vollkornbrot mit Gurke|Schokoriegel;Chips;Gummibärchen
Was sollst du am meisten trinken?|Wasser|Limonade;Cola;Kakao
Wie oft am Tag solltest du Zähne putzen?|zweimal|einmal pro Woche;nie;zehnmal
Wie viele Portionen Obst und Gemüse pro Tag sind gut?|fünf|eine;zwanzig;keine
Warum ist Bewegung wichtig?|Sie hält den Körper gesund.|Damit man müde wird.;Sie macht dick.;Sie ist verboten.
Wie viel Schlaf braucht ein Grundschulkind ungefähr?|10 Stunden|4 Stunden;2 Stunden;20 Stunden
Wann solltest du die Hände waschen?|vor dem Essen und nach dem Klo|nur am Sonntag;nie;nur im Sommer
Was gehört in die gelbe Tonne oder den gelben Sack?|Joghurtbecher|Bananenschale;Zeitung;Glasflasche
Wohin gehört eine Bananenschale?|in die Biotonne|in den gelben Sack;in den Glascontainer;in die Papiertonne
Wohin gehört alte Zeitung?|in die Papiertonne|in die Biotonne;in den gelben Sack;in den Restmüll`;
const LAENDER_DE = "Baden-Württemberg|Stuttgart,Bayern|München,Berlin|Berlin,Brandenburg|Potsdam,Bremen|Bremen,Hamburg|Hamburg,Hessen|Wiesbaden,Mecklenburg-Vorpommern|Schwerin,Niedersachsen|Hannover,Nordrhein-Westfalen|Düsseldorf,Rheinland-Pfalz|Mainz,Saarland|Saarbrücken,Sachsen|Dresden,Sachsen-Anhalt|Magdeburg,Schleswig-Holstein|Kiel,Thüringen|Erfurt";
const DEUTSCHLAND = `Wie viele Bundesländer hat Deutschland?|16|10;12;20
Was ist die Hauptstadt von Deutschland?|Berlin|München;Hamburg;Bonn
Wie heißt der höchste Berg Deutschlands?|Zugspitze|Brocken;Feldberg;Watzmann
Welche Meere liegen im Norden Deutschlands?|Nordsee und Ostsee|Mittelmeer;Schwarzes Meer;Atlantik und Pazifik
Durch welche Stadt fließt der Rhein?|Köln|Berlin;München;Dresden
Durch welche Stadt fließt die Elbe?|Hamburg|Köln;Frankfurt;Stuttgart
Durch welche Stadt fließt die Spree?|Berlin|Hamburg;Köln;München
Durch welche Stadt fließt die Isar?|München|Hamburg;Berlin;Bremen
Durch welche Stadt fließt der Main?|Frankfurt|Hannover;Kiel;Dresden
Wie viele Nachbarländer hat Deutschland?|9|5;7;12
Welches Land ist ein Nachbarland von Deutschland?|Polen|Italien;Spanien;Schweden
Welches Land ist KEIN Nachbarland von Deutschland?|Italien|Frankreich;Österreich;Dänemark
Welches ist das größte Bundesland?|Bayern|Bremen;Saarland;Hessen
Welches ist das kleinste Bundesland?|Bremen|Bayern;Niedersachsen;Sachsen
Welche Stadt hat die meisten Einwohner?|Berlin|München;Köln;Hamburg
Wie heißt die größte deutsche Insel?|Rügen|Sylt;Helgoland;Mallorca
Welches Gebirge liegt im Süden Deutschlands?|die Alpen|der Harz;die Pyrenäen;der Ural
Welcher Fluss fließt ins Schwarze Meer?|Donau|Rhein;Elbe;Weser`;
const STROM = `Was zieht ein Magnet an?|eine Büroklammer aus Eisen|einen Holzlöffel;ein Radiergummi;ein Blatt Papier
Welche Stoffe leiten Strom gut?|Metalle|Holz;Plastik;Gummi
Ein Magnet hat einen Nordpol und einen …|Südpol|Ostpol;Westpol;Mittelpol
Was passiert, wenn zwei gleiche Pole zusammenkommen?|Sie stoßen sich ab.|Sie ziehen sich an.;Nichts.;Sie werden heiß.
Was passiert bei Nordpol und Südpol?|Sie ziehen sich an.|Sie stoßen sich ab.;Sie leuchten.;Nichts.
Warum darf man nie etwas in die Steckdose stecken?|Strom ist lebensgefährlich.|Die Steckdose geht kaputt.;Es wird laut.;Das kostet Geld.
Wann leuchtet eine Lampe im Stromkreis?|wenn der Stromkreis geschlossen ist|wenn ein Kabel fehlt;wenn der Schalter aus ist;wenn die Batterie leer ist
Welcher Gegenstand leitet Strom?|ein Schlüssel|ein Gummiband;ein Holzstab;ein Stück Stoff
Was ist ein Isolator?|ein Stoff, der keinen Strom leitet|ein Stoff, der Strom gut leitet;eine Batterie;eine Lampe
Wozu dient eine Kompassnadel?|Sie zeigt nach Norden.|Sie misst Temperatur.;Sie zeigt die Uhrzeit.;Sie misst Strom.
Woher kommt Strom aus erneuerbarer Energie?|von Wind und Sonne|aus Kohle;aus Erdöl;aus Erdgas
Wie kannst du Strom sparen?|Licht ausmachen, wenn man rausgeht|alle Geräte anlassen;Kühlschrank offen lassen;Fenster im Winter offen`;
const KOERPER4 = `Welches Organ pumpt das Blut durch den Körper?|das Herz|die Lunge;der Magen;die Leber
Womit atmen wir?|mit der Lunge|mit dem Herz;mit dem Magen;mit den Nieren
Wo wird das Essen zuerst zerkleinert?|im Mund|im Magen;im Darm;in der Lunge
Welches Organ steuert den ganzen Körper?|das Gehirn|das Herz;die Haut;der Magen
Wie viele Knochen hat ein Erwachsener etwa?|206|26;1000;56
Was ist das größte Organ des Menschen?|die Haut|das Herz;die Lunge;das Gehirn
Wie viele Zähne hat ein Erwachsener (mit Weisheitszähnen)?|32|20;24;40
Wie viele Milchzähne hat ein Kind?|20|10;32;28
Was schützt das Gehirn?|der Schädel|die Rippen;das Becken;die Haare
Was schützen die Rippen?|Herz und Lunge|den Magen allein;das Gehirn;die Füße
Was verbindet Knochen beweglich miteinander?|Gelenke|Muskeln allein;Haare;Adern
Was transportiert das Blut?|Sauerstoff und Nährstoffe|Luft in die Knochen;Essen in den Mund;Gedanken`;
const HIMMEL = `Wo geht die Sonne auf?|im Osten|im Westen;im Norden;im Süden
Wo geht die Sonne unter?|im Westen|im Osten;im Norden;im Süden
Wo steht die Sonne bei uns mittags?|im Süden|im Norden;im Osten;im Westen
Was ist das Gegenteil von Norden?|Süden|Osten;Westen;Nordwesten
Was ist das Gegenteil von Osten?|Westen|Norden;Süden;Südosten
Wohin zeigt die Nadel eines Kompasses?|nach Norden|nach Süden;nach Osten;zur Sonne
Kiel liegt im … von Deutschland.|Norden|Süden;Osten;Westen
München liegt im … von Deutschland.|Süden|Norden;Osten;Westen
Köln liegt im … von Deutschland.|Westen|Osten;Norden;Süden
Dresden liegt im … von Deutschland.|Osten|Westen;Norden;Süden
Zwischen Norden und Osten liegt …|Nordosten|Südwesten;Nordwesten;Südosten
Auf Landkarten ist Norden meistens …|oben|unten;links;rechts`;
const KONTINENTE = ["Europa", "Asien", "Afrika", "Nordamerika", "Südamerika", "Australien", "Antarktis"];
const KONT_Q = `Wie viele Kontinente gibt es?|7|5;6;9
Welcher ist der größte Kontinent?|Asien|Afrika;Europa;Australien
Welcher Kontinent ist fast ganz mit Eis bedeckt?|Antarktis|Europa;Afrika;Asien
Auf welchem Kontinent liegt Deutschland?|Europa|Asien;Afrika;Nordamerika
Welcher Ozean ist der größte?|Pazifik|Atlantik;Indischer Ozean;Nordpolarmeer
Welcher Ozean liegt zwischen Europa und Amerika?|Atlantik|Pazifik;Indischer Ozean;Nordpolarmeer
Welches Meer liegt zwischen Europa und Afrika?|Mittelmeer|Nordsee;Ostsee;Rotes Meer
Wie heißt die große Wüste in Nordafrika?|Sahara|Gobi;Kalahari;Atacama
Wie heißt das große Gebirge in Asien mit dem höchsten Berg?|Himalaya|Alpen;Anden;Rocky Mountains
Wie heißt das lange Gebirge in Südamerika?|Anden|Alpen;Himalaya;Ural
Welcher Kontinent ist zugleich ein einziges Land?|Australien|Afrika;Europa;Antarktis
Wie viel der Erdoberfläche ist ungefähr mit Wasser bedeckt?|etwa zwei Drittel|etwa ein Zehntel;etwa die Hälfte;fast nichts`;
const KONT_TIERE = "🦘|Känguru|Australien,🐨|Koala|Australien,🐼|Panda|Asien,🐅|Tiger|Asien,🦒|Giraffe|Afrika,🦓|Zebra|Afrika,🦛|Nilpferd|Afrika,🐧|Kaiserpinguin|Antarktis,🦙|Lama|Südamerika,🦬|Bison|Nordamerika";
/* Flagge|Land|Hauptstadt|Kontinent (- = auf zwei Kontinenten) */
const LAENDER_EU = "🇩🇪|Deutschland|Berlin|Europa,🇫🇷|Frankreich|Paris|Europa,🇮🇹|Italien|Rom|Europa,🇪🇸|Spanien|Madrid|Europa,🇵🇹|Portugal|Lissabon|Europa,🇬🇧|Großbritannien|London|Europa,🇮🇪|Irland|Dublin|Europa,🇳🇱|Niederlande|Amsterdam|Europa,🇧🇪|Belgien|Brüssel|Europa,🇨🇭|Schweiz|Bern|Europa,🇦🇹|Österreich|Wien|Europa,🇵🇱|Polen|Warschau|Europa,🇨🇿|Tschechien|Prag|Europa,🇩🇰|Dänemark|Kopenhagen|Europa,🇸🇪|Schweden|Stockholm|Europa,🇳🇴|Norwegen|Oslo|Europa,🇫🇮|Finnland|Helsinki|Europa,🇬🇷|Griechenland|Athen|Europa,🇭🇺|Ungarn|Budapest|Europa,🇭🇷|Kroatien|Zagreb|Europa,🇷🇴|Rumänien|Bukarest|Europa,🇧🇬|Bulgarien|Sofia|Europa,🇺🇦|Ukraine|Kiew|Europa,🇸🇰|Slowakei|Bratislava|Europa,🇮🇸|Island|Reykjavik|Europa";
const LAENDER_WELT = "🇺🇸|USA|Washington|Nordamerika,🇨🇦|Kanada|Ottawa|Nordamerika,🇲🇽|Mexiko|Mexiko-Stadt|Nordamerika,🇧🇷|Brasilien|Brasília|Südamerika,🇦🇷|Argentinien|Buenos Aires|Südamerika,🇵🇪|Peru|Lima|Südamerika,🇨🇱|Chile|Santiago|Südamerika,🇨🇳|China|Peking|Asien,🇯🇵|Japan|Tokio|Asien,🇮🇳|Indien|Neu-Delhi|Asien,🇹🇭|Thailand|Bangkok|Asien,🇵🇭|Philippinen|Manila|Asien,🇰🇷|Südkorea|Seoul|Asien,🇮🇩|Indonesien|Jakarta|Asien,🇻🇳|Vietnam|Hanoi|Asien,🇸🇦|Saudi-Arabien|Riad|Asien,🇷🇺|Russland|Moskau|-,🇹🇷|Türkei|Ankara|-,🇦🇺|Australien|Canberra|Australien,🇳🇿|Neuseeland|Wellington|Australien,🇪🇬|Ägypten|Kairo|Afrika,🇿🇦|Südafrika|Pretoria|Afrika,🇰🇪|Kenia|Nairobi|Afrika,🇳🇬|Nigeria|Abuja|Afrika,🇲🇦|Marokko|Rabat|Afrika";
const ERDE = `Wie lange braucht die Erde für eine Drehung um sich selbst?|24 Stunden|eine Woche;ein Jahr;eine Stunde
Wie lange braucht die Erde für eine Runde um die Sonne?|ein Jahr|einen Tag;einen Monat;zehn Jahre
Warum gibt es Tag und Nacht?|Die Erde dreht sich um sich selbst.|Die Sonne geht aus.;Der Mond verdeckt die Sonne.;Die Erde bleibt stehen.
Warum gibt es Jahreszeiten?|Die Erdachse ist schräg geneigt.|Die Sonne wird größer und kleiner.;Der Mond schiebt die Erde.;Die Erde dreht sich schneller.
Der Äquator teilt die Erde in …|Nord- und Südhalbkugel|Ost- und Westhalbkugel;Land und Meer;Tag und Nacht
Wo ist es auf der Erde am wärmsten?|in der Nähe des Äquators|an den Polen;im Hochgebirge;in Deutschland
In welcher Klimazone liegt Deutschland?|in der gemäßigten Zone|in den Tropen;in der Polarzone;in der Wüstenzone
Wenn bei uns Sommer ist, ist in Australien …|Winter|auch Sommer;Frühling;Herbst
Welcher Planet ist der Sonne am nächsten?|Merkur|Mars;Erde;Jupiter
Welcher ist der größte Planet?|Jupiter|Erde;Mars;Venus
Welcher Planet wird „der Rote Planet“ genannt?|Mars|Venus;Saturn;Neptun
Welcher Planet hat besonders große Ringe?|Saturn|Mars;Merkur;Erde
Wie lange braucht der Mond ungefähr für eine Runde um die Erde?|etwa einen Monat|einen Tag;ein Jahr;eine Stunde
Der Nullmeridian (0° Länge) verläuft durch …|Greenwich bei London|Berlin;den Nordpol allein;New York`;
const KARTE = `Was erklärt die Legende einer Karte?|was Zeichen und Farben bedeuten|wer die Karte gemalt hat;wie alt die Karte ist;wo Norden ist
Was bedeutet Blau auf einer Landkarte meistens?|Wasser|Wald;Gebirge;Stadt
Was bedeutet Dunkelbraun auf einer physischen Karte?|Hochgebirge|Meer;Tiefland;Wüste
Was bedeutet Dunkelgrün auf einer physischen Karte?|Tiefland|Hochgebirge;Meer;Eis
Was zeigen Höhenlinien, die eng zusammen liegen?|einen steilen Hang|eine flache Wiese;einen See;eine Straße
Was ist der Maßstab einer Karte?|wie stark die Wirklichkeit verkleinert ist|die Größe des Papiers;die Anzahl der Städte;die Himmelsrichtung
Was ist ein Globus?|ein Modell der Erde als Kugel|eine flache Karte;ein Kompass;ein Fernrohr
Was zeigt eine politische Karte?|Staaten und Grenzen|Berge und Täler;Wetter;Tiere`;
const REKORDE = `Wie heißt der längste Fluss der Welt?|Nil|Rhein;Donau;Themse|Manche messen den Amazonas als länger – meist gilt der Nil.
Wie heißt der höchste Berg der Welt?|Mount Everest|Zugspitze;Mont Blanc;Kilimandscharo
Welches ist das flächenmäßig größte Land der Welt?|Russland|China;USA;Kanada
Wie heißt die größte heiße Wüste der Welt?|Sahara|Gobi;Atacama;Kalahari
Welches Land hat die meisten Einwohner?|Indien|USA;Russland;Brasilien
Welcher ist der kleinste Staat der Welt?|Vatikanstadt|Monaco;Luxemburg;Liechtenstein
Wie heißt der längste Fluss Europas?|Wolga|Rhein;Donau;Elbe
Wie heißt der höchste Berg der Alpen?|Mont Blanc|Zugspitze;Matterhorn;Großglockner
Wie heißt der höchste Berg Afrikas?|Kilimandscharo|Mount Everest;Mont Blanc;Atlas
Wie heißt der größte Regenwald der Erde?|Amazonas-Regenwald|Schwarzwald;Kongo-Regenwald;Bayerischer Wald
Wie heißt die größte Insel der Welt?|Grönland|Australien;Madagaskar;Rügen
Wie viele Menschen leben ungefähr auf der Erde?|etwa 8 Milliarden|etwa 8 Millionen;etwa 800 000;etwa 80 Milliarden`;

/* ---------- Formen und Geometrie ---------- */
const FORM_Q3 = `Wie viele Ecken hat ein Würfel?|8|6;12;4
Wie viele Kanten hat ein Würfel?|12|8;6;10
Wie viele Flächen hat ein Würfel?|6|4;8;12
Welche Form haben die Flächen eines Würfels?|Quadrate|Dreiecke;Kreise;Rechtecke, die nicht quadratisch sind
Wie viele Flächen hat ein Quader?|6|4;8;12
Wie viele Ecken hat ein Quader?|8|6;12;4
Wie viele Flächen hat ein Zylinder?|3|1;2;4
Was ergeben die Augen auf zwei gegenüberliegenden Seiten eines Spielwürfels zusammen?|7|6;8;12
Welcher Körper kann rollen?|Kugel|Würfel;Quader;Pyramide
Welcher Körper hat eine Spitze?|Kegel|Kugel;Zylinder;Würfel
Wie viele Spiegelachsen hat ein Quadrat?|4|2;1;0
Wie viele Spiegelachsen hat ein Rechteck (kein Quadrat)?|2|4;1;0
Wie viele Spiegelachsen hat ein gleichseitiges Dreieck?|3|1;2;0
Wie viele Spiegelachsen hat ein Kreis?|unendlich viele|4;2;1
Wie heißt ein Winkel mit genau 90 Grad?|rechter Winkel|spitzer Winkel;stumpfer Winkel;gestreckter Winkel`;
const FORM_Q6 = `Wie heißt ein Dreieck mit drei gleich langen Seiten?|gleichseitig|gleichschenklig;rechtwinklig;stumpfwinklig
Wie heißt ein Dreieck mit zwei gleich langen Seiten?|gleichschenklig|gleichseitig;spitzwinklig;rechtwinklig
Wie heißt ein Dreieck mit einem rechten Winkel?|rechtwinklig|spitzwinklig;stumpfwinklig;gleichseitig
Wie groß ist die Winkelsumme im Dreieck?|180°|90°;360°;270°
Wie groß ist die Winkelsumme im Viereck?|360°|180°;90°;400°
Wie heißt die Strecke vom Mittelpunkt zum Rand eines Kreises?|Radius|Durchmesser;Umfang;Sehne
Der Durchmesser ist so lang wie …|zwei Radien|ein Radius;drei Radien;der Umfang
Ungefähr welchen Wert hat die Kreiszahl π?|3,14|2,71;1,41;9,81
Ein Viereck mit vier rechten Winkeln und vier gleich langen Seiten ist ein …|Quadrat|Rechteck;Trapez;Raute
Ein Viereck mit zwei Paaren paralleler Seiten heißt …|Parallelogramm|Trapez;Drachenviereck;Dreieck
Wie viele Grad hat ein Vollwinkel?|360°|180°;90°;100°
Zwei Geraden, die sich nie schneiden, sind …|parallel|senkrecht;schief;gekreuzt`;
const ODD = `Apfel, Birne, Banane, Karotte|Karotte|Apfel;Birne;Banane|Karotte ist Gemüse, der Rest ist Obst.
Hund, Katze, Hamster, Tulpe|Tulpe|Hund;Katze;Hamster|Tulpe ist eine Blume, der Rest sind Tiere.
Montag, Dienstag, Januar, Freitag|Januar|Montag;Dienstag;Freitag|Januar ist ein Monat.
rot, blau, grün, rund|rund|rot;blau;grün|rund ist eine Form, keine Farbe.
Auto, Bus, Zug, Baum|Baum|Auto;Bus;Zug
Gabel, Messer, Löffel, Kissen|Kissen|Gabel;Messer;Löffel
laufen, springen, schwimmen, schön|schön|laufen;springen;schwimmen|schön ist ein Adjektiv, der Rest sind Verben.
Adler, Spatz, Amsel, Forelle|Forelle|Adler;Spatz;Amsel|Die Forelle ist ein Fisch.
Rhein, Elbe, Donau, Zugspitze|Zugspitze|Rhein;Elbe;Donau|Die Zugspitze ist ein Berg.
Geige, Gitarre, Trommel, Hammer|Hammer|Geige;Gitarre;Trommel
Frühling, Sommer, Herbst, Abend|Abend|Frühling;Sommer;Herbst
Arzt, Lehrerin, Bäcker, Schule|Schule|Arzt;Lehrerin;Bäcker|Die anderen sind Berufe.
Paris, Rom, Madrid, Italien|Italien|Paris;Rom;Madrid|Italien ist ein Land, der Rest sind Städte.
glücklich, fröhlich, lustig, traurig|traurig|glücklich;fröhlich;lustig
Dreieck, Kreis, Quadrat, Würfel|Würfel|Dreieck;Kreis;Quadrat|Der Würfel ist ein Körper, die anderen sind flache Formen.
flüstern, rufen, schreien, rennen|rennen|flüstern;rufen;schreien`;
const SPRICH = `Da steppt der Bär.|Dort ist viel los.|Dort tanzt ein Bär.;Dort ist es gefährlich.;Dort ist es langweilig.
Ich drücke dir die Daumen.|Ich wünsche dir Glück.|Ich tue dir weh.;Ich halte deine Hand.;Ich zähle bis zehn.
Das ist nicht mein Bier.|Das geht mich nichts an.|Ich trinke kein Bier.;Das gehört mir nicht.;Das schmeckt mir nicht.
Er hat Tomaten auf den Augen.|Er übersieht etwas.|Er isst gern Tomaten.;Er hat rote Augen.;Er ist müde.
Sie hat zwei linke Hände.|Sie ist ungeschickt.|Sie ist Linkshänderin.;Sie hat starke Hände.;Sie malt gut.
Jetzt haben wir den Salat!|Jetzt haben wir ein Problem.|Jetzt gibt es Essen.;Jetzt sind wir fertig.;Jetzt haben wir gewonnen.
Ich verstehe nur Bahnhof.|Ich verstehe gar nichts.|Ich warte auf den Zug.;Ich mag Züge.;Ich verstehe alles.
Er macht aus einer Mücke einen Elefanten.|Er übertreibt.|Er kann zaubern.;Er mag Tiere.;Er hat Angst.
Das ist ein Kinderspiel.|Das ist ganz leicht.|Das ist nur für Kinder.;Das ist verboten.;Das ist sehr schwer.
Sie ist mit dem linken Fuß aufgestanden.|Sie hat schlechte Laune.|Sie hat sich verletzt.;Sie ist früh aufgestanden.;Sie hat gute Laune.
Er hat die Nase voll.|Er hat keine Lust mehr.|Er hat Schnupfen.;Er hat eine große Nase.;Er riecht etwas Leckeres.
Das kommt mir spanisch vor.|Das ist mir seltsam.|Das ist auf Spanisch.;Das kenne ich gut.;Das schmeckt lecker.
Wir sitzen alle in einem Boot.|Wir haben dasselbe Problem.|Wir machen eine Bootsfahrt.;Wir sind auf dem See.;Wir streiten uns.
Ich habe einen Frosch im Hals.|Ich bin heiser.|Ich habe einen Frosch verschluckt.;Ich habe Hunger.;Ich muss niesen.`;
