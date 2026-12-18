# Guida al pannello di amministrazione

Il pannello si trova all'indirizzo **https://dottoressazocaro.com/admin** (durante i test, all'indirizzo di anteprima comunicato dallo sviluppatore).

## 1. Accesso e ruoli

| Ruolo | Cosa può fare |
|---|---|
| **Amministratore** | Tutto: contenuti, impostazioni, utenti, redirect e **richieste di contatto** |
| **Redattore contenuti** | Trattamenti, articoli, pagine, immagini, domande frequenti. Non vede le richieste di contatto né gli utenti. |

- Il primo account creato diventa automaticamente amministratore. Gli altri account li crea un amministratore da **Amministrazione → Utenti**.
- Dopo 5 tentativi di accesso errati l'account si blocca per 15 minuti. La sessione dura 8 ore.
- Usate password lunghe e diverse per ogni persona. Non condividete gli account.

## 2. Come è organizzato il pannello

- **Trattamenti**: *Trattamenti* e *Categorie di trattamento*
- **Contenuti**: *Articoli*, *Pagine*, *Domande frequenti*, *Media*, *Homepage*
- **Amministrazione**: *Richieste di contatto*, *Utenti*
- **Impostazioni**: *Redirect*, *Profilo del medico*, *Impostazioni sito*

## 3. Bozze, anteprima e pubblicazione

Ogni trattamento, articolo, pagina, categoria e la homepage ha una **bozza** e una **versione pubblicata**.

- **Salva bozza**: salva le modifiche senza mostrarle sul sito. I trattamenti salvano anche automaticamente mentre scrivete.
- **Anteprima**: apre la pagina con le modifiche non ancora pubblicate. In alto compare una barra marrone "Anteprima"; per uscire cliccate *Esci dall'anteprima*.
- **Pubblica**: rende visibile la versione sul sito entro pochi secondi.
- **Versioni**: ogni documento conserva lo storico delle modifiche e permette di ripristinare una versione precedente.

### Revisione clinica (obbligatoria)

Trattamenti e articoli **non possono essere pubblicati** finché il campo **Revisione clinica** non è impostato su **Approvato dal medico**. Lo stato *Da revisionare* permette solo di salvare bozze.

Tutti i testi importati dal vecchio sito partono come *Da revisionare*. Il file `docs/import-report.md` elenca, per ogni pagina, le frasi da ricontrollare. Prima di approvare, verificate in particolare:

- promesse o **garanzie di risultato**, "risultato definitivo/permanente", "risultati immediati";
- affermazioni di assenza di dolore o di rischi;
- **prezzi** (vanno pubblicati solo se aggiornati e approvati);
- riferimenti a foto **"prima e dopo"** (servono il consenso scritto del paziente e una verifica normativa);
- linguaggio enfatico ("il migliore", "rivoluzionario", "miracoloso").

Nel campo *Note interne di revisione* potete annotare cosa è stato verificato. Le note non compaiono sul sito.

## 4. Trattamenti

1. **Trattamenti → Crea nuovo**.
2. Compilate **Nome del trattamento** e **Categoria**. L'**URL** (slug) viene generato dal nome: per esempio "Filler labbra" diventa `/filler-labbra/`.
3. Scheda **Contenuto**: *Descrizione breve* (usata nelle anteprime e nei risultati di ricerca), *Immagine principale*, *Descrizione principale*, *Sezioni* (blocchi con titolo, per esempio "Come si svolge", "Controindicazioni"), *Immagini aggiuntive*.
4. Scheda **FAQ e correlati**: domande frequenti (generano anche i dati strutturati per Google) e trattamenti correlati.
5. Sezione **SEO**: titolo e descrizione per Google (vedi §9).
6. Impostate la **Revisione clinica** e pubblicate.

> ⚠️ **Non cambiate l'URL di una pagina già pubblicata.** Se è indispensabile, chiedete a un amministratore di creare un **Redirect** dal vecchio al nuovo indirizzo (§8), altrimenti Google e i link esistenti porteranno a una pagina inesistente.

*In evidenza in homepage* mostra il trattamento nella sezione dei trattamenti in evidenza.

## 5. Articoli del blog

Come i trattamenti: **Titolo**, **Data di pubblicazione**, **Autore**, **Estratto**, **Immagine in evidenza**, **Contenuto**, *Trattamenti correlati* (mostrati in fondo all'articolo e collegati dalla pagina del trattamento). Serve anche qui la revisione clinica.

## 6. Pagine

- **Modello**: *Standard*, *Documento legale* oppure uno dei modelli speciali (Contatti, Elenco trattamenti, Blog), già assegnati alle rispettive pagine. Non cambiateli.
- **Documenti legali** (privacy, cookie, note legali, accessibilità): finché **Revisionato da consulente legale** non è spuntato, la pagina mostra un avviso di bozza. I testi attuali sono **bozze con segnaposto tra parentesi quadre** e vanno scritti o approvati dal consulente privacy/legale.

## 7. Immagini (Media)

- Il **Testo alternativo (alt)** è obbligatorio: descrive l'immagine a chi non può vederla (per esempio "Studio medico con lettino e lampada"). Non scrivete "immagine di…" e non inserite parole chiave a caso.
- **Fonte / licenza**: indicate da dove viene l'immagine e con quale diritto la usate.
- Spuntate **Immagine generata con IA** per le immagini artificiali. Non usate mai immagini IA che rappresentino la dottoressa o dei pazienti.
- Non caricate foto di pazienti senza il loro **consenso scritto**.
- Caricate file JPG o PNG di almeno 2000 px di lato. Il sito crea automaticamente le versioni ridotte e ottimizzate.

## 8. Homepage, profilo, impostazioni, redirect

- **Homepage**: testi del primo blocco (titolo, sottotitolo, pulsanti), introduzione, approccio, punti di fiducia, categorie e trattamenti in evidenza, FAQ.
- **Profilo del medico**: biografia, titoli (con l'opzione *in corso* per i percorsi non conclusi), esperienza. Spuntate *Informazioni verificate dal medico* solo dopo il controllo.
- **Impostazioni sito**: dati dello studio, contatti e orari (usati in tutto il sito e nei dati per Google), social, menu di navigazione, footer, SEO predefinita, e la scheda **Richieste** (email che riceve le notifiche e giorni di conservazione).
- **Redirect** (solo amministratori): per spostare una pagina, inserite il vecchio percorso (per esempio `/vecchia-pagina/`, con le barre all'inizio e alla fine) e la nuova destinazione.

## 9. SEO di base

- **Titolo SEO**: circa 50–60 caratteri, con il trattamento e "Torino" quando ha senso (per esempio "Filler labbra a Torino | Dott.ssa Gaia Zocaro").
- **Descrizione**: 120–155 caratteri che spiegano in modo onesto cosa trova il lettore.
- Un solo titolo principale per pagina: il nome del trattamento o articolo. Nel testo usate i livelli "Titolo 2" e "Titolo 3", senza saltare livelli.
- Inserite collegamenti interni tra trattamenti e articoli correlati (strumento *link* → documento interno).
- L'opzione **noIndex** esclude una pagina da Google: usatela solo per pagine di servizio.

## 10. Richieste di contatto (solo amministratori)

- Ogni messaggio inviato dal modulo del sito compare in **Amministrazione → Richieste di contatto**. Se è configurato l'invio email, arriva anche una notifica all'indirizzo impostato.
- Aggiornate lo **Stato** (*Nuova*, *In gestione*, *Evasa*) e usate le *Note interne* per il seguito.
- Rispondete dal vostro programma di posta all'indirizzo indicato dal paziente.
- Il modulo invita a **non inserire dati sanitari**. Se un messaggio ne contiene, gestitelo con la stessa riservatezza della documentazione clinica e cancellatelo dal pannello quando non serve più.
- Le richieste più vecchie del periodo di conservazione (impostazioni → *Richieste*) vengono cancellate automaticamente ogni notte.

## 11. Comunicazione sanitaria: promemoria

Queste indicazioni sono un promemoria e non sostituiscono la consulenza dell'Ordine o di un legale. Contenuti informativi, prudenti e verificabili; nessuna promessa di risultato; rischi ed effetti collaterali descritti con onestà; nessuna testimonianza o recensione inventata; immagini di pazienti solo con consenso scritto.
