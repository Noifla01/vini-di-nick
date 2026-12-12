/* =====================================================================
   SCHEDE DETTAGLIATE DEI VINI – I Vini di Nick · COPIA DI RISERVA
   ---------------------------------------------------------------------
   Testi della finestra di dettaglio di ogni vino (chiave = id di js/vini.js).
   I dati veri stanno nel database: si modificano dal pannello admin.html.
   Questo file serve solo come riserva e per la migrazione iniziale.

   Informazioni raccolte online (schede dei produttori e delle enoteche)
   a dicembre 2026. Dove le fonti non erano concordi il dato è stato
   lasciato vuoto o descritto in modo generico: annata, gradazione e
   affinamento possono cambiare da un'annata all'altra.

   Campi:  denominazione · gradazione · affinamento · temperatura · scheda
   Nella "scheda" una riga vuota (\n\n) separa i paragrafi.
   ===================================================================== */

const SCHEDE = {

  /* ----------------------------- ROSSI ----------------------------- */

  "centurione-0-375l": {
    denominazione: "Romagna DOC Sangiovese Superiore",
    gradazione: "13,5% vol",
    affinamento: "",
    temperatura: "16–18 °C",
    scheda: "Il Centurione è il Sangiovese “di casa” della cantina Ferrucci di Castel Bolognese, sulle prime colline romagnole tra Imola e Faenza: un rosso pensato per raccontare il Sangiovese di Romagna nella sua versione più schietta.\n\nQuesta è la mezza bottiglia da 0,375 litri, ideale per chi pranza da solo o in due e vuole comunque un rosso di territorio. Nel bicchiere ha colore rubino vivo, profumi di ciliegia e piccoli frutti rossi con un tocco speziato; al sorso è di medio corpo, fresco e con tannino ben presente ma non aggressivo.",
  },

  "prugneto-sangiovese-superiore-doc": {
    denominazione: "Romagna DOC Sangiovese Superiore",
    gradazione: "13,5% vol",
    affinamento: "Prevalentemente in acciaio, con una parte in legno",
    temperatura: "16–18 °C",
    scheda: "Prugneto è il Sangiovese simbolo di Poderi dal Nespoli, cantina della famiglia Ravaioli a Civitella di Romagna, nella valle del Bidente. Prende il nome dal primo vigneto acquistato dalla famiglia negli anni Sessanta: una vigna su suoli argillosi, esposta a est, a circa 180 metri di altitudine.\n\nÈ un Sangiovese Superiore morbido e fruttato: colore rubino intenso, profumi di prugna, ciliegia e viola, sorso rotondo con tannini levigati e una bella freschezza che invoglia al bicchiere successivo. Un rosso versatile, da tutto pasto.",
  },

  "centurione-sangiovese-superiore-doc": {
    denominazione: "Romagna DOC Sangiovese Superiore",
    gradazione: "13,5% vol",
    affinamento: "",
    temperatura: "16–18 °C",
    scheda: "Il Centurione della cantina Ferrucci nasce dalle colline di Castel Bolognese, nella fascia pedecollinare romagnola dove il Sangiovese trova suoli argillosi e buone escursioni di temperatura.\n\nRubino intenso, al naso porta ciliegia matura, amarena e una leggera speziatura. In bocca è pieno ed equilibrato, con una buona acidità e un finale lungo e piacevolmente tannico: il classico Sangiovese di Romagna da accompagnare alla cucina di casa.",
  },

  "sassignolo-sangiovese-riserva": {
    denominazione: "Romagna DOC Sangiovese Riserva",
    gradazione: "",
    affinamento: "",
    temperatura: "16–18 °C",
    scheda: "Tenuta Santa Lucia si trova a Mercato Saraceno, nell’alta valle del Savio (FC), e coltiva le sue vigne in regime biologico. Il Sassignolo è la sua Riserva di Sangiovese, prodotta in quantità limitata.\n\nHa colore rubino profondo che tende al granato con l’evoluzione. Al naso frutti rossi maturi, prugna e note speziate date dal legno; in bocca è strutturato ma morbido, con tannini fini e un finale lungo. Un rosso importante, che regge bene qualche anno di bottiglia.",
  },

  "rond-sangiovese-superiore": {
    denominazione: "Romagna DOC Sangiovese Superiore",
    gradazione: "",
    affinamento: "",
    temperatura: "16–18 °C",
    scheda: "Il Rondò è il Sangiovese Superiore della cantina De Stefanelli, prodotto con uve da agricoltura biologica in Romagna.\n\nÈ un Sangiovese giovane e diretto: colore rubino brillante, profumo fresco di amarena e ciliegia con un accenno floreale di viola, sorso armonico e scorrevole con tannini morbidi. Perfetto da tutto pasto.",
  },

  "domus-caia-sangiovese-riserva-doc": {
    denominazione: "Romagna DOC Sangiovese Riserva",
    gradazione: "",
    affinamento: "Circa 12 mesi in tonneaux da 500 litri, poi circa 18 mesi in bottiglia",
    temperatura: "18–20 °C",
    scheda: "Domus Caia è la Riserva di punta della cantina Ferrucci: 100% Sangiovese dalle colline di Serra di Castel Bolognese. Una parte delle uve viene lasciata appassire in cassetta prima della pigiatura, come si fa per i grandi rossi da uve appassite: ne nasce un vino più concentrato e profondo.\n\nMatura circa un anno in tonneaux da 500 litri e poi riposa a lungo in bottiglia prima di uscire. Nel bicchiere è rubino scuro con riflessi granati; i profumi ricordano la confettura di ciliegie, la prugna secca, il cacao e le spezie dolci. Al palato è caldo, avvolgente e di grande struttura, con tannini maturi e un finale lunghissimo. Da provare con carni rosse, cacciagione e formaggi stagionati.",
  },

  "red-blues-cabernet-franc-riserva-igt": {
    denominazione: "IGT Emilia-Romagna, Riserva",
    gradazione: "",
    affinamento: "",
    temperatura: "16–18 °C",
    scheda: "Red Blues è il Cabernet Franc in purezza della cantina romagnola De Stefanelli, proposto nella versione Riserva.\n\nIl Cabernet Franc è un vitigno elegante, meno potente del Cabernet Sauvignon ma più profumato: qui si riconoscono le tipiche note erbacee fini, il peperone, il pepe nero e i frutti di bosco. In bocca è elegante e teso, con tannino setoso e un finale speziato.",
  },

  "burson-selezione-2020": {
    denominazione: "Ravenna IGT – Bursôn Etichetta Nera",
    gradazione: "",
    affinamento: "Circa il 70% delle uve appassisce per 60 giorni; 24 mesi in tonneaux di rovere francese, poi affinamento in bottiglia",
    temperatura: "18 °C",
    scheda: "Il Bursôn è il rosso simbolo della Bassa Romagna: nasce dall’uva Longanesi, un vitigno autoctono riscoperto nelle campagne di Bagnacavallo e tutelato dal Consorzio Il Bagnacavallo. La cantina Randi, tra Fusignano e Alfonsine, è tra i produttori storici di questo vino.\n\nLa Selezione (Etichetta Nera) è la versione più importante: gran parte delle uve viene appassita per circa due mesi e il vino matura due anni in tonneaux di rovere francese. Il risultato è un rosso potente e speziato, di colore molto scuro, con profumi di frutta nera matura, prugna secca, cacao e tabacco; il tannino è deciso, il finale lungo e caldo. Ottimo con carni alla brace, selvaggina e formaggi stagionati.",
  },

  "nero-di-lambrusco-emilia-igt": {
    denominazione: "Emilia IGT – Lambrusco",
    gradazione: "",
    affinamento: "",
    temperatura: "12–14 °C",
    scheda: "Cantine Ceci, fondata nel 1938 a Torrile, nel Parmense, è una delle famiglie storiche del Lambrusco ed è famosa per le sue etichette dal design originale.\n\nIl Nero di Lambrusco è un rosso frizzante dal colore quasi impenetrabile e dalla spuma violacea. Al naso frutti di bosco scuri, mora e violetta; al palato è morbido, avvolgente e fruttato, con una bollicina vivace che pulisce la bocca. Il compagno naturale di salumi, primi al ragù e piatti della tradizione emiliana.",
  },

  "dolfo-merlot-riserva": {
    denominazione: "Merlot Riserva",
    gradazione: "13,5% vol",
    affinamento: "Vinificazione in acciaio, affinamento prolungato in barrique",
    temperatura: "16–18 °C",
    scheda: "Dolfo è una cantina di famiglia di Ceglo, nella zona del Collio sloveno (Goriška Brda), con vigneti a cavallo tra Slovenia e Italia: lo stesso territorio collinare, fatto di marne e arenarie, del Collio friulano.\n\nIl Merlot Riserva nasce da una vendemmia selezionata e da un lungo affinamento in barrique. È un rosso di grande carattere: colore rubino profondo, profumi di prugna matura, frutti neri, cacao e vaniglia; in bocca è pieno e morbido, con tannini vellutati e un finale lungo.",
  },

  "refosco-dal-peduncolo-rosso": {
    denominazione: "Friuli Colli Orientali DOC",
    gradazione: "",
    affinamento: "Fermentazione in acciaio, breve affinamento in bottiglia",
    temperatura: "16–18 °C",
    scheda: "Il Refosco dal Peduncolo Rosso è uno dei rossi autoctoni più tipici del Friuli: deve il nome al picciolo del grappolo che a maturazione diventa rosso. Bastianich lo coltiva nei Colli Orientali, nella zona di Cividale, su suoli di marna e arenaria (la “ponca”).\n\nÈ un rosso fresco e diretto, vinificato in acciaio per conservare il frutto: rubino scuro, profumi di mora selvatica, frutti rossi maturi, liquirizia e un tocco di tabacco. In bocca è teso, con tannini decisi e una piacevole vena acida.",
  },

  "ronchedone": {
    denominazione: "Vino Rosso",
    gradazione: "14% vol",
    affinamento: "Passaggio in barrique",
    temperatura: "18–20 °C",
    scheda: "Ronchedone è il rosso di Ca’ dei Frati, la storica cantina della famiglia Dal Cero a Sirmione, sul Lago di Garda, più conosciuta per i suoi Lugana. Nasce dalle colline moreniche di Desenzano, nella parte meridionale del lago.\n\nÈ un uvaggio di Marzemino, Sangiovese e Cabernet Sauvignon che matura in barrique. Al naso confettura di frutti rossi, marasca, mirtillo e note balsamiche; in bocca è morbido, di medio corpo, con un finale fruttato e speziato. Si abbina a primi saporiti, carni rosse e formaggi stagionati.",
  },

  "valpolicella-ripasso-classico-superiore": {
    denominazione: "Valpolicella Ripasso Classico Superiore DOC",
    gradazione: "14% vol",
    affinamento: "Rifermentato sulle vinacce dell’Amarone, poi affinamento in botte",
    temperatura: "18 °C",
    scheda: "Bolla è uno dei nomi storici del vino veronese. Il suo Ripasso nasce da Corvina, Corvinone e Rondinella coltivate nella Valpolicella Classica.\n\nLa tecnica del “ripasso” consiste nel far rifermentare il Valpolicella sulle vinacce ancora ricche dell’Amarone: il vino guadagna colore, struttura, morbidezza e profumi. Nel bicchiere troverete ciliegia sotto spirito, prugna, spezie dolci e un tocco di cacao; il sorso è avvolgente e caldo, con tannini morbidi.",
  },

  "chianti-classico": {
    denominazione: "Chianti Classico DOCG",
    gradazione: "",
    affinamento: "",
    temperatura: "16–18 °C",
    scheda: "Tenuta di Lilliano si trova a Castellina in Chianti, nel cuore del Chianti Classico, ed è di proprietà della stessa famiglia da generazioni: una villa ottocentesca, la cantina d’invecchiamento scavata sotto di essa e vigneti tra le colline senesi.\n\nIl suo Chianti Classico è a base di Sangiovese, con una piccola parte di altri vitigni. È il Chianti come dovrebbe essere: rubino brillante, profumi di ciliegia, viola e un tocco di sottobosco; al palato fresco, sapido, con tannino vivace e un finale pulito. Versatile a tavola, dai primi al ragù alle carni alla griglia.",
  },

  "brunello-di-montalcino": {
    denominazione: "Brunello di Montalcino DOCG",
    gradazione: "14,5% vol",
    affinamento: "Almeno 30 mesi in botti di rovere, poi affinamento in bottiglia",
    temperatura: "16–18 °C",
    scheda: "Pinino è una piccola cantina di Montalcino. Il Brunello è prodotto con solo Sangiovese Grosso, come vuole il disciplinare.\n\nLe uve fermentano in acciaio con una lunga macerazione sulle bucce (circa tre settimane); il vino matura poi almeno trenta mesi in botti di rovere e riposa ancora in bottiglia prima di essere messo in vendita. Il colore è granato, i profumi sono complessi: ciliegia matura, viola appassita, cuoio, tabacco e spezie. In bocca è austero e potente, con tannini fitti ma finissimi e un finale lunghissimo. Un vino da carni rosse, selvaggina e grandi occasioni.",
  },

  "incanto-montepulciano-d-abruzzo": {
    denominazione: "Montepulciano d’Abruzzo DOC",
    gradazione: "14% vol",
    affinamento: "In vasche d’acciaio, poi in bottiglia",
    temperatura: "16–18 °C",
    scheda: "Marramiero è una cantina di Rosciano, sulle colline del Pescarese, nella zona delle Terre dei Vestini. Incanto è il loro Montepulciano d’Abruzzo d’ingresso, 100% Montepulciano.\n\nAffinato solo in acciaio per esaltare il frutto, ha un colore rubino intenso con riflessi violacei. Al naso prugna, frutti di bosco e liquirizia; in bocca è caldo e polposo, con tannini presenti e una buona persistenza. Ottimo con arrosti, primi al ragù e formaggi.",
  },

  "inferi-montepulciano-d-abruzzo-riserva": {
    denominazione: "Montepulciano d’Abruzzo DOC Riserva – Terre dei Vestini",
    gradazione: "14% vol",
    affinamento: "Lungo affinamento in barrique e botti di rovere, poi in bottiglia",
    temperatura: "18 °C",
    scheda: "Inferi è il vino più celebre di Marramiero e uno dei Montepulciano d’Abruzzo più premiati: 100% Montepulciano dalle colline di Rosciano, sottozona Terre dei Vestini.\n\nMatura a lungo in legno, tra barrique e botti di rovere, e poi in bottiglia. Il colore è rubino impenetrabile; il naso è ricco e complesso, con frutti neri maturi, prugna, vaniglia, tabacco e cacao. In bocca è pieno, morbido e vellutato, con tannini maturi e un finale lungo e caldo. Si abbina a carni rosse, brasati, arrosticini e formaggi stagionati.",
  },

  "magnum-inferi-riserva-1-5-lt": {
    denominazione: "Montepulciano d’Abruzzo DOC Riserva – Terre dei Vestini",
    gradazione: "14% vol",
    affinamento: "Lungo affinamento in barrique e botti di rovere, poi in bottiglia",
    temperatura: "18 °C",
    scheda: "La Riserva Inferi di Marramiero in formato Magnum da 1,5 litri: lo stesso grande Montepulciano d’Abruzzo, in una bottiglia pensata per la tavola in compagnia.\n\nIl formato grande non è solo scenografico: il vino evolve più lentamente e in modo più armonico. Nel bicchiere frutti neri maturi, prugna, vaniglia e tabacco, con un sorso morbido e vellutato e un finale lunghissimo.",
  },

  "inferi-riserva-jeroboam-3-lt": {
    denominazione: "Montepulciano d’Abruzzo DOC Riserva – Terre dei Vestini",
    gradazione: "14% vol",
    affinamento: "Lungo affinamento in barrique e botti di rovere, poi in bottiglia",
    temperatura: "18 °C",
    scheda: "La Riserva Inferi di Marramiero nel formato Jeroboam da 3 litri (pari a quattro bottiglie), servita nella sua cassa di legno originale: una bottiglia da festa, per tavolate e occasioni speciali.\n\nNei grandi formati il vino matura lentamente e conserva più a lungo freschezza e complessità. Troverete un Montepulciano profondo, con frutti neri, prugna, spezie dolci e tabacco, tannini morbidi e un finale lunghissimo.",
  },

  "amarone-pietro-dal-cero": {
    denominazione: "Amarone della Valpolicella DOCG",
    gradazione: "",
    affinamento: "Uve appassite; lungo affinamento in barrique, poi in acciaio e in bottiglia",
    temperatura: "18 °C",
    scheda: "Pietro dal Cero è l’Amarone della famiglia Dal Cero (Ca’ dei Frati), dedicato al fondatore della cantina: un ritorno alle origini veronesi della famiglia. Nasce da Corvina, Corvinone, Rondinella e Croatina.\n\nCome ogni Amarone, le uve vengono lasciate appassire per alcuni mesi prima della pigiatura: si concentrano zuccheri, colore e profumi. Il vino matura poi a lungo in barrique e riposa in bottiglia prima di uscire. È un rosso di straordinaria potenza ed eleganza: amarena, ciliegia sotto spirito, cioccolato fondente, spezie e tabacco, con un sorso caldo, avvolgente e lunghissimo. Da meditazione, o con brasati, selvaggina e formaggi molto stagionati.",
  },

  "turriga-igt": {
    denominazione: "Isola dei Nuraghi IGT",
    gradazione: "14,5% vol",
    affinamento: "18–24 mesi in barrique nuove di rovere francese, poi lungo affinamento in bottiglia",
    temperatura: "18 °C",
    scheda: "Turriga è il vino-simbolo di Argiolas e uno dei grandi rossi italiani. Nasce dalla tenuta omonima a Selegas, nell’entroterra del Sud Sardegna, ed è un blend di Cannonau (in gran parte) con piccole quote di Carignano, Bovale Sardo e Malvasia Nera, raccolti a mano.\n\nLe uve macerano a lungo sulle bucce; il vino matura poi in barrique nuove di rovere francese e riposa ancora in bottiglia. Il risultato è un rosso concentrato e mediterraneo: frutti neri maturi, mirto, macchia mediterranea, spezie, cuoio e cacao; in bocca è pieno, potente e vellutato, con un finale lunghissimo. Un vino da grandi carni, selvaggina e formaggi stagionati.",
  },

  "burson-etichetta-blu": {
    denominazione: "Ravenna IGT – Bursôn Etichetta Blu",
    gradazione: "12,5% vol",
    affinamento: "",
    temperatura: "16 °C",
    scheda: "Il Bursôn Etichetta Blu è la versione giovane e fruttata del rosso autoctono della Bassa Romagna, prodotto con uva Longanesi dalla cantina Randi di Fusignano, a due passi da Alfonsine. È una delle selezioni “I Vini di Nick”.\n\nA differenza dell’Etichetta Nera non nasce da uve appassite: punta tutto sulla freschezza. Colore rubino violaceo, profumi di frutti rossi e di bosco, sorso morbido e conviviale con un tannino leggero. Il rosso perfetto per accompagnare la cucina romagnola di tutti i giorni.",
  },

  /* --------------------------- BOLLICINE --------------------------- */

  "valbon-prosecco-doc-treviso-brut": {
    denominazione: "Prosecco DOC Treviso Brut",
    gradazione: "11,5% vol",
    affinamento: "Spumantizzazione in autoclave (metodo Martinotti-Charmat)",
    temperatura: "6–8 °C",
    scheda: "Follador è una delle famiglie storiche del Prosecco: il loro nome è legato alla produzione di bollicine nella zona già dalla fine del Settecento. Valbon è il loro Prosecco DOC Treviso, 100% Glera.\n\nLa seconda fermentazione avviene in autoclave, per conservare i profumi freschi dell’uva. Nel bicchiere è giallo paglierino con perlage fine; al naso mela verde, pera e fiori di campo; in bocca è secco, fresco e leggero. Perfetto come aperitivo, con antipasti e piatti di pesce.",
  },

  "itinera-prima-classe-prosecco-doc-brut": {
    denominazione: "Prosecco DOC Brut",
    temperatura: "6–8 °C",
    scheda: "Prima Classe è la linea di Itinera pensata come un viaggio tra le tradizioni del vino italiano, con etichette di territori diversi. Questo è il suo Prosecco DOC nella versione Brut, da uve Glera.\n\nNel bicchiere è giallo paglierino con bollicine vivaci; al naso mela, pera e fiori bianchi; in bocca è asciutto e fresco, con un sorso leggero che pulisce il palato. È il Prosecco che serviamo al calice: ideale come aperitivo, con stuzzichini, crostini e fritture.",
  },

  "prosecco-doc-treviso-brut-magnum-1-5lt": {
    denominazione: "Prosecco DOC Treviso Brut",
    gradazione: "11,5% vol",
    affinamento: "Spumantizzazione in autoclave (metodo Martinotti-Charmat)",
    temperatura: "6–8 °C",
    scheda: "Il Prosecco DOC Treviso Brut di Follador in formato Magnum da 1,5 litri: la bottiglia ideale per un brindisi in compagnia.\n\n100% Glera, spumantizzato in autoclave: fresco e festoso, con profumi di mela verde, pera e fiori bianchi, perlage fine e un sorso secco e scorrevole.",
  },

  "santa-lucia-metodo-classico-extra-brut": {
    denominazione: "Spumante Metodo Classico Blanc de Noirs Extra Brut",
    gradazione: "",
    affinamento: "Rifermentazione in bottiglia e affinamento sui lieviti",
    temperatura: "8–10 °C",
    scheda: "Una bollicina romagnola firmata Tenuta Santa Lucia, la cantina biologica di Mercato Saraceno, nell’alta valle del Savio. È un Blanc de Noirs: un vino bianco ottenuto da uve a bacca nera, il Pinot Nero, pressate con delicatezza perché la buccia non colori il mosto.\n\nÈ un Metodo Classico: la seconda fermentazione avviene in bottiglia e il vino riposa a lungo sui propri lieviti, che gli donano profumi di crosta di pane e lievito. Il dosaggio Extra Brut lo rende molto secco, teso e minerale. Ottimo dall’aperitivo fino a crudi, fritti e piatti di pesce.",
  },

  "marramiero-metodo-classico-brut": {
    denominazione: "Vino Spumante Brut",
    gradazione: "12,5% vol",
    affinamento: "",
    temperatura: "6–8 °C",
    scheda: "Lo Spumante Brut di Marramiero, la cantina abruzzese di Rosciano famosa per i suoi Montepulciano. Nasce da Chardonnay e Pinot Nero.\n\nHa una spuma soffice e profumi di frutta bianca, fiori e una leggera nota di lievito. In bocca è fresca, equilibrata e persistente: ideale come aperitivo o con antipasti e piatti di pesce.",
  },

  "trento-doc-pas-dos": {
    denominazione: "Trento DOC Dosaggio Zero Riserva",
    gradazione: "12,5% vol",
    affinamento: "Metodo Classico, lungo affinamento sui lieviti",
    temperatura: "6–8 °C",
    scheda: "Letrari è una cantina di famiglia di Rovereto, tra i pionieri del Trentodoc, il metodo classico di montagna del Trentino. Questo Dosaggio Zero Riserva è millesimato e nasce da Chardonnay e Pinot Nero raccolti a mano.\n\nRiposa a lungo sui lieviti e non riceve alcuna aggiunta di zucchero dopo la sboccatura: è un Trentodoc rigoroso, fresco e verticale. Al naso lievito, crosta di pane e frutta secca; in bocca è secco, sapido, con un perlage fine e una lunga scia minerale. Perfetto con crudi di mare, pesce e crostacei.",
  },

  "franciacorta-pas-dos-riserva-docg": {
    denominazione: "Franciacorta DOCG Pas Dosé Riserva",
    gradazione: "",
    affinamento: "Metodo Classico; per la Riserva il disciplinare prevede almeno 60 mesi sui lieviti",
    temperatura: "8–10 °C",
    scheda: "Le Cantorie è una cantina di Gussago, nella parte orientale della Franciacorta, alle porte di Brescia. La Riserva Pas Dosé nasce da Chardonnay e Pinot Nero.\n\n“Pas Dosé” significa che dopo la sboccatura non si aggiunge zucchero: il vino si mostra così com’è. La lunghissima sosta sui lieviti, obbligatoria per la Riserva, gli dona complessità e un perlage finissimo: profumi di pane tostato, nocciola, agrumi canditi e frutta matura, sorso secco, cremoso e profondo.",
  },

  "franciacorta-cuv-e-prestige-docg": {
    denominazione: "Franciacorta DOCG Extra Brut",
    gradazione: "12,5% vol",
    affinamento: "Metodo Classico, almeno 2 anni sui lieviti",
    temperatura: "8–10 °C",
    scheda: "La Cuvée Prestige è il Franciacorta più conosciuto di Ca’ del Bosco, la maison di Erbusco fondata da Maurizio Zanella. Ogni “Edizione” è un assemblaggio di decine di vini base da vigneti diversi, con una prevalenza di Chardonnay e piccole quote di Pinot Nero e Pinot Bianco.\n\nRiposa almeno due anni sui lieviti prima della sboccatura. È il simbolo dello stile Ca’ del Bosco: elegante, equilibrato e fresco, con profumi di frutta bianca, agrumi, fiori e una leggera nota di crosta di pane. Il perlage è fine e cremoso. Perfetto dall’aperitivo a tutto pasto.",
  },

  "franciacorta-pas-dos-vintage-docg": {
    denominazione: "Franciacorta DOCG Vintage Collection Dosage Zéro",
    gradazione: "12,5% vol",
    affinamento: "Metodo Classico millesimato, lunga sosta sui lieviti, nessun dosaggio",
    temperatura: "8–10 °C",
    scheda: "Il Dosage Zéro della Vintage Collection è il Franciacorta millesimato di Ca’ del Bosco: nasce dalle uve di una sola annata, Chardonnay in prevalenza con Pinot Nero e Pinot Bianco.\n\nDopo una lunga sosta sui lieviti non riceve alcuno zucchero (“dosaggio zero”): è l’espressione più pura e diretta del territorio franciacortino. Al naso agrumi, frutta bianca, fiori e note di lievito; in bocca è teso, sapido, cremoso, con un bel contrasto tra corpo e acidità e un finale lungo. Splendido con crudi di mare e piatti di pesce.",
  },

  "champagne-brut-carte-d-or": {
    denominazione: "Champagne AOC Brut",
    gradazione: "",
    affinamento: "Metodo Classico, con vini di riserva nell’assemblaggio",
    temperatura: "8–10 °C",
    scheda: "Drappier è una maison di famiglia di Urville, nella Côte des Bar, la zona più meridionale della Champagne, celebre per il Pinot Noir. La Carte d’Or è il loro Champagne classico, con una forte prevalenza di Pinot Noir completata da Chardonnay e Meunier, e una parte di vini di riserva.\n\nIl Pinot Noir gli dona struttura e una bella vinosità: al naso pesca bianca, mela gialla, frutta secca e spezie dolci, in bocca è pieno, fresco e armonioso, con un dosaggio contenuto. Uno Champagne da tutto pasto.",
  },

  "champagne-brut-majeur": {
    denominazione: "Champagne AOC Brut",
    gradazione: "12% vol",
    affinamento: "Metodo Classico, circa 3 anni sui lieviti; dosaggio 6 g/l",
    temperatura: "10 °C",
    scheda: "Ayala è una storica maison di Aÿ, fondata nel 1860. Il Brut Majeur è il suo Champagne simbolo: un assemblaggio di circa settanta cru, a prevalenza Chardonnay con Pinot Noir e Meunier, vinificati in piccole vasche d’acciaio separate.\n\nRiposa in media tre anni sui lieviti e ha un dosaggio basso. Lo stile della casa è tutto freschezza e precisione: agrumi, fiori bianchi, frutta a polpa bianca e una leggera nota di brioche; in bocca è fresco, minerale, con un perlage elegantissimo.",
  },

  "annamaria-clementi-riserva": {
    denominazione: "Franciacorta DOCG Riserva Dosage Zéro",
    gradazione: "13% vol",
    affinamento: "Fermentazione in piccole botti di rovere; in media circa 8 anni sui lieviti",
    temperatura: "10–12 °C",
    scheda: "Annamaria Clementi è la Riserva più prestigiosa di Ca’ del Bosco, dedicata alla madre del fondatore Maurizio Zanella. Nasce solo nelle grandi annate, da una selezione di Chardonnay (in prevalenza), Pinot Bianco e Pinot Nero provenienti da vigneti storici di Erbusco, Adro e dintorni.\n\nIl vino base fermenta in piccole botti di rovere; poi riposa in media circa otto anni sui lieviti prima della sboccatura, che Ca’ del Bosco effettua senza ossigeno con un proprio sistema brevettato. Non riceve dosaggio. Il risultato è un Franciacorta di straordinaria profondità: frutta matura, agrumi canditi, nocciola tostata, burro e spezie, con un perlage finissimo e un finale interminabile. Un vino da grande occasione.",
  },

  /* ---------------------------- BIANCHI ---------------------------- */

  "lugana-doc-0-375l": {
    denominazione: "Lugana DOC",
    gradazione: "13% vol",
    affinamento: "Acciaio, circa 6 mesi sui lieviti fini, poi in bottiglia",
    temperatura: "10–12 °C",
    scheda: "Il Lugana “I Frati” di Ca’ dei Frati in mezza bottiglia da 0,375 litri, comoda per uno o due commensali. È prodotto a Sirmione, sulla sponda sud del Lago di Garda, con uva Turbiana (Trebbiano di Lugana).\n\nVinificato in acciaio e lasciato sui lieviti fini per alcuni mesi: è fresco, floreale e agrumato, con una bella sapidità che lo rende perfetto con il pesce di lago e di mare.",
  },

  "albana-docg": {
    denominazione: "Romagna Albana DOCG Secco",
    gradazione: "",
    affinamento: "",
    temperatura: "10–12 °C",
    scheda: "L’Albana è il grande bianco della Romagna e fu il primo vino bianco italiano a ottenere la DOCG, nel 1987. Questa versione secca è firmata dalla cantina De Stefanelli.\n\nÈ un bianco di corpo, insolito per struttura: colore giallo dorato, profumi di albicocca, pesca gialla e fiori di campo, sorso pieno con una leggera trama tannica e un finale minerale. Sta bene con primi saporiti, carni bianche e formaggi.",
  },

  "albarara-albana-secco": {
    denominazione: "Romagna Albana DOCG Secco",
    gradazione: "14% vol",
    affinamento: "Lieviti indigeni; circa 12 mesi in acciaio sui lieviti, poi circa 12 mesi in bottiglia",
    temperatura: "10–12 °C",
    scheda: "Albarara è l’Albana secca di Tenuta Santa Lucia, cantina biologica di Mercato Saraceno (FC). Le uve, 100% Albana, sono raccolte a mano e fermentano con i lieviti indigeni.\n\nIl vino resta circa un anno in acciaio sui propri lieviti e poi riposa altrettanto in bottiglia: ne nasce un’Albana profonda e sapida, con profumi di fiori gialli, erbe di campo, frutta gialla matura e miele, sorso secco, pieno e minerale. Un bianco di carattere, ottimo anche con carni bianche e formaggi.",
  },

  "arneis-langhe": {
    denominazione: "Langhe DOC Arneis",
    gradazione: "",
    affinamento: "In acciaio",
    temperatura: "8–10 °C",
    scheda: "Damilano è una delle cantine più antiche di Barolo: l’attività della famiglia risale al 1890. Accanto ai grandi rossi produce l’Arneis, il bianco autoctono del Piemonte, recuperato negli ultimi decenni sulle colline del Roero e delle Langhe.\n\nÈ un bianco fresco e profumato, vinificato in acciaio: profumi di pera, mela, scorza di limone, melone bianco e fiori bianchi, con un accenno di erbe aromatiche; in bocca è morbido, fresco e piacevolmente sapido. Ottimo con antipasti, verdure e pesce.",
  },

  "lugana-doc-i-frati": {
    denominazione: "Lugana DOC",
    gradazione: "13% vol",
    affinamento: "Acciaio, circa 6 mesi sui lieviti fini, poi circa 2 mesi in bottiglia",
    temperatura: "10–12 °C",
    scheda: "“I Frati” è il Lugana più conosciuto di Ca’ dei Frati, la cantina della famiglia Dal Cero a Sirmione, sulla sponda sud del Lago di Garda. È prodotto con uva Turbiana, il vitigno autoctono del Lugana.\n\nDopo una pressatura soffice fermenta in acciaio a temperatura controllata e resta circa sei mesi sui lieviti fini. Il risultato è il Lugana per eccellenza: profumi di fiori bianchi, pesca, mela e mandorla, sorso sapido e minerale, fresco e di buona struttura. Perfetto con pesce di lago, risotti e crostacei.",
  },

  "gew-rztraminer-s-dtirol": {
    denominazione: "Alto Adige / Südtirol DOC Gewürztraminer",
    gradazione: "14% vol",
    affinamento: "Fermentazione in acciaio e affinamento sui lieviti",
    temperatura: "10–12 °C",
    scheda: "Pfitscher è una cantina di famiglia altoatesina. Il suo Gewürztraminer nasce dal vigneto Rutter, a Egna, intorno ai 300 metri di altitudine, nella Bassa Atesina: la zona dove questo vitigno aromatico trova la sua patria.\n\nFermenta in acciaio a temperatura controllata e affina sui propri lieviti. Il Gewürztraminer è riconoscibile al primo sorso: profumi intensi di rosa, litchi, frutto della passione, scorza d’arancia e spezie orientali; in bocca è pieno e morbido, con un finale aromatico lunghissimo. Ottimo con la cucina speziata, crostacei e formaggi erborinati.",
  },

  "gew-rztraminer-s-dtirol-2": {
    denominazione: "Alto Adige / Südtirol DOC Gewürztraminer",
    gradazione: "",
    affinamento: "",
    temperatura: "10–12 °C",
    scheda: "Kössler è un marchio storico dell’Alto Adige, dal 2005 parte della Cantina San Paolo (Kellerei St. Pauls), nella zona dell’Oltradige, vicino a Bolzano, che continua a produrre i vini con l’etichetta Kössler.\n\nIl Gewürztraminer è il bianco aromatico per eccellenza dell’Alto Adige: colore giallo paglierino carico, profumi intensi di rosa, litchi, frutta esotica e spezie dolci. In bocca è morbido e di buon corpo, con un finale aromatico e persistente, rinfrescato dall’acidità tipica dei vini di montagna. Ottimo con la cucina speziata, crostacei e formaggi saporiti.",
  },

  "soave-classico": {
    denominazione: "Soave Classico DOC",
    gradazione: "12,5% vol",
    affinamento: "In acciaio",
    temperatura: "8–10 °C",
    scheda: "Ca’ Rugate è una cantina di famiglia di Montecchia di Crosara, nella zona del Soave Classico, dove le colline vulcaniche di basalto danno ai bianchi una spiccata mineralità. Il vitigno protagonista è la Garganega.\n\nÈ il Soave tradizionale: profumi di camomilla, fiori bianchi, mela e mandorla bianca, sorso fresco, sapido e di grande bevibilità. Ottimo come aperitivo, con antipasti, risotti e pesce.",
  },

  "pinot-grigio-colli-orientali": {
    denominazione: "Friuli Colli Orientali DOC",
    gradazione: "13% vol",
    affinamento: "In acciaio",
    temperatura: "10–12 °C",
    scheda: "Il Pinot Grigio di Bastianich nasce dai vigneti dei Colli Orientali del Friuli, nella zona di Cividale, su terreni di marna e arenaria (la “ponca”) mitigati dalle brezze del mare e delle Alpi.\n\nVinificato in acciaio, è un Pinot Grigio di corpo, ben diverso da quelli leggeri e neutri: profumi di mela, pera matura e fiori bianchi, sorso pieno, morbido e minerale. Ideale con antipasti, primi di pesce e carni bianche.",
  },

  "ribolla-gialla": {
    denominazione: "Friuli Colli Orientali DOC",
    gradazione: "12,5% vol",
    affinamento: "Acciaio, alcuni mesi sui lieviti",
    temperatura: "10–12 °C",
    scheda: "La Ribolla Gialla è uno dei vitigni autoctoni più antichi del Friuli. Bastianich la coltiva sui Colli Orientali, nella zona di Cividale.\n\nFermenta in acciaio a temperatura controllata e resta qualche mese sui lieviti. È un bianco fresco e vibrante: profumi di fiori bianchi, agrumi e mela verde, sorso teso, con una spiccata acidità e una sottile mineralità. Perfetto per l’aperitivo e con piatti di pesce leggeri.",
  },

  "rambela-famoso-frizzante": {
    denominazione: "Vino Bianco Frizzante – uva Famoso",
    gradazione: "",
    affinamento: "",
    temperatura: "6–8 °C",
    scheda: "Il Famoso, chiamato in dialetto “Rambela”, è un vitigno bianco aromatico autoctono della Bassa Romagna, salvato dall’estinzione e oggi tutelato dalla Regione Emilia-Romagna. La cantina Randi di Fusignano lo coltiva sui terreni sabbioso-argillosi della pianura ravennate.\n\nQuesta versione frizzante, con bollicine fini, è una delle selezioni “I Vini di Nick”: profumi floreali e fruttati molto spiccati, sorso fresco, leggero e piacevole. Perfetto come aperitivo e con fritti, piadina e salumi.",
  },

  "scambio-igt-bianco": {
    denominazione: "IGT – Vino Bianco",
    gradazione: "",
    affinamento: "",
    temperatura: "8–10 °C",
    scheda: "Scambio è un bianco della cantina Randi, azienda agricola di famiglia tra Fusignano e Alfonsine, nel cuore della Bassa Romagna, con circa 63 ettari di terreni. Nasce da Chardonnay e Sauvignon ed è una delle etichette della cantina di casa.\n\nUn blend fresco e profumato: lo Chardonnay porta morbidezza e note di frutta bianca, il Sauvignon freschezza e profumi verdi e agrumati. Ideale per l’aperitivo e i piatti di pesce.",
  },

  /* ---------------------------- ROSATI ----------------------------- */

  "follia-rosato-igt": {
    denominazione: "IGT – Vino Rosato",
    gradazione: "",
    affinamento: "",
    temperatura: "8–10 °C",
    scheda: "Follia è il rosato della cantina Randi di Fusignano, prodotto con l’uva Longanesi, la stessa del Bursôn, il rosso autoctono della Bassa Romagna.\n\nVinificata in rosato, l’uva Longanesi dà un vino fresco e fruttato, con profumi di fragolina di bosco, ciliegia e melograno e un sorso vivace e scorrevole. Perfetto per l’aperitivo, con salumi, pizza e piatti estivi.",
  },

  "rosa-dei-frati": {
    denominazione: "Riviera del Garda DOC Chiaretto",
    gradazione: "12,5% vol",
    affinamento: "In acciaio",
    temperatura: "10–12 °C",
    scheda: "Rosa dei Frati è il Chiaretto di Ca’ dei Frati, la cantina della famiglia Dal Cero a Sirmione. Il Chiaretto è il rosato tradizionale delle sponde del Garda: qui nasce da Groppello, Marzemino, Sangiovese e Barbera.\n\nVinificato in acciaio, ha un colore rosa tenue ed elegante. Al naso biancospino, mela verde, ciliegia selvatica e mandorla; in bocca è secco, fresco e di buona struttura. Ottimo con antipasti, pesce di lago e piatti estivi.",
  },
};
