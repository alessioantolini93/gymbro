# Gymbro v0.9 — Essenzialità · candidata

Base stabile: v0.8.1 (f79e17d83fc9dae807ec1634ed2e4e6544b9d377). Il ramo candidate-v0.9 è destinato alla revisione, non alla distribuzione tramite main.

## Modifiche
- Inizio: azione principale, conteggi per disciplina, indicatore Cloud compatto e avvisi; avanzamento calcolato sulle serie previste, extra separati.
- Schede: righe compatte, dettaglio e azioni secondarie; Libreria Esercizi/Protocolli; importazione JSON unificata; protocolli come modelli, editor espandibile e valori comuni per serie uguali.
- Allenamento: esercizi espandibili, campi per modalità, tara effettiva, timer indipendenti, recuperi nulli coerenti, circuiti compatti, RIR diretto, extra dallo storico e conferma finale.
- Diario: cronologia mensile, riepiloghi espandibili e serie non svolte distinte; esportazione in alto, editor retroattivo, due percorsi, anteprima incrementale.
- Progressi: Costanza/Muscoli/Esercizi, frequenza sovrapposta, percentuali, ricerca, record e condizioni della serie; volume kg × rep.
- Impostazioni: configurazioni raccolte per categoria, inventario separato dal calcolatore, Cloud e recupero esplicito, anteprima del backup e copia locale di emergenza.
- Titanium: palette originale, logo e icone PWA conservati, SVG in navigazione, componenti comuni, area mobile a griglia e correzioni iOS mantenute.

## Compatibilità e sicurezza
Stessa chiave gymbro.v01, schemi JSON invariati. Nessuna migrazione distruttiva; statistiche derivate dal Diario. Nessuna modifica al backend o alle politiche Supabase. Il ripristino manuale usa una copia di emergenza locale prima della sostituzione; non sostituisce un backup esterno. Le revisioni Cloud rimangono recuperabili. I timer non sono trasferiti durante i ripristini. Test con dati sintetici.

## Test e collaudo
Eseguire da un clone Git completo:
```sh
for f in tests/regression-v*.cjs; do node "$f" || exit 1; done
```
Node >=18; la suite v042 necessita della storia Git v0.4.1. I test simulano DOM, storage e Cloud; non sostituiscono il collaudo nel browser e su iPhone. Le vecchie asserzioni relative a controlli deliberatamente rimossi o spostati sono state aggiornate; le verifiche di comportamento e dati sono mantenute.

Per provare la candidata, usare un'origine separata dalla produzione (es. localhost:8089) con dati sintetici o una copia di lavoro privata, senza collegare l'account Cloud di produzione. Non distribuire la candidata sotto la stessa origine/scope della PWA stabile. Da un clone: `git switch candidate-v0.9`, poi `python3 -m http.server 8089` e aprire http://localhost:8089/. Il collaudo su iPhone richiede un ambiente separato con HTTPS per service worker e wake lock. Non eliminare la PWA operativa.

Checklist: navigazione/ritorno, tastiera e margini iOS, timer, recupero dopo reload/offline, tutte e quattro le modalità, circuiti, RIR, import/export e correzioni, backup e conflitti, grafici. La pubblicazione su main richiede approvazione separata.

## Verbale di verifica della candidata

Sorgente verificato: commit c2f27b0592fadcf9296f965299e74b1ed35acea2 (questo verbale non modifica il codice).
- v042: 23/23, incluse quattro modalità e timer indipendenti.
- v043: suite navigazione, filtri, ritorno, gesto laterale, bozze: PASS.
- v044: suite circuiti/protocolli, suite editor, suite backup/ripristino: PASS (3/3).
- v050: 12/12.
- v051: 16/16.
- v060: 12/12.
- v070: 12/12.
- v080/v081: 14/14, incluso rollback dell'archiviazione.
- v090: 15/15.
Totale: 104 test enumerati + quattro suite aggregate, nessun errore. Esecuzione del sorgente JS in ambiente simulato con DOM/storage/Cloud fittizi; digest simulato nelle suite Cloud. Controllo sintattico JS e service worker positivo. Non sono stati eseguiti i test su un browser reale o su iPhone, né richieste al Supabase operativo. Il container non riusciva a risolvere github.com per clonare il repository.

Confronto testuale positivo: 26 funzioni centrali (Cloud, combinazioni Armeria, volume, statistiche, normalizzazione, salvataggio retroattivo e import incrementale) identiche a v0.8.1. KEY invariata. Main e stable-v0.8.1 entrambi su f79e17d83fc9dae807ec1634ed2e4e6544b9d377. La candidata resta da collaudare su iPhone prima del merge. La conferma finale usa la finestra nativa con riepilogo testuale, non un nuovo dialog personalizzato; l'editor Protocolli rimane dedicato, mentre tutte le modifiche della scheda sono concentrate nel suo editor. La pulizia CSS è mirata, senza riscrittura integrale delle correzioni iOS.
