/**
 * Seeds the CMS with the practice's VERIFIED public information (taken from the
 * current website, see docs/AUDIT.md §4), the site structure and draft legal pages.
 *
 * It never creates treatments or articles: those come from the WordPress import
 * (scripts/import-wordpress.ts) and must be approved by the doctor.
 *
 * Idempotent: existing documents (matched by slug) are left untouched unless
 * --force is passed.
 *
 *   npm run seed            # create missing content
 *   npm run seed -- --force # overwrite seeded globals/pages/categories
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { doc, h, p, ul } from './lib/lexical'

const force = process.argv.includes('--force')
const ctx = { disableRevalidate: true }

const categories = [
  {
    name: 'Trattamenti iniettabili',
    slug: 'trattamenti-iniettabili',
    order: 1,
    shortDescription:
      'Filler, trattamenti muscolo-facciali e biostimolazione per armonizzare i lineamenti e migliorare la qualità della pelle.',
    meta: {
      title: 'Trattamenti Iniettabili | Medicina Estetica Dott.ssa Zocaro',
      description:
        'Trattamenti iniettabili a Torino: filler, tossina botulinica e biostimolazione per armonizzare i lineamenti. Visita medica e piano personalizzato.',
    },
  },
  {
    name: 'Trattamenti viso',
    slug: 'trattamenti-viso-di-medicina-estetica',
    order: 2,
    shortDescription:
      'Una panoramica dei trattamenti di medicina estetica dedicati al viso: filler, tossina botulinica e contouring.',
    meta: {
      title: 'Trattamenti viso di medicina estetica | Dott.ssa Zocaro',
      description:
        'Trattamenti viso di medicina estetica a Torino: filler, tossina botulinica e contouring, preceduti da una valutazione medica personalizzata.',
    },
  },
  {
    name: 'Peeling e biorivitalizzazione',
    slug: 'peeling-biorivitalizzazione',
    order: 3,
    shortDescription:
      'Peeling, biorivitalizzazione e skinbooster per la luminosità, l’idratazione e l’elasticità della pelle.',
    meta: {
      title: 'Peeling Biorivitalizzazione Torino | Medicina Estetica Dott.ssa Zocaro',
      description:
        'Peeling e biorivitalizzazione a Torino per luminosità ed elasticità della pelle. Trattamenti medici personalizzati per viso e corpo.',
    },
  },
  {
    name: 'Trattamenti laser',
    slug: 'trattamenti-laser',
    order: 4,
    shortDescription:
      'Laser medicale per macchie, rughe, cicatrici, epilazione e rimozione dei tatuaggi.',
    meta: {
      title: 'Trattamenti Laser Torino | Medicina Estetica dott.ssa Zocaro',
      description:
        'Trattamenti laser viso e corpo a Torino con tecnologie medicali per macchie, cicatrici, rughe, epilazione e rimozione tatuaggi.',
    },
  },
  {
    name: 'Mesoterapia',
    slug: 'mesoterapia',
    order: 5,
    shortDescription:
      'Microiniezioni mirate per viso e corpo, indicate per pelle, microcircolo, cellulite e capelli.',
    meta: {
      title: 'Mesoterapia Torino | Medicina Estetica Dott.ssa Zocaro',
      description:
        'Mesoterapia a Torino per pelle, cellulite, microcircolo e capelli. Trattamento medico personalizzato per viso e corpo.',
    },
  },
  {
    name: 'Carbossiterapia',
    slug: 'carbossiterapia',
    order: 6,
    shortDescription:
      'Trattamento con anidride carbonica medicale per microcircolazione, tono della pelle, cellulite e lassità.',
    meta: {
      title: 'Carbossiterapia Torino | Medicina Estetica Dott.ssa Zocaro',
      description:
        'Carbossiterapia a Torino per microcircolazione, tono della pelle, cellulite e lassità cutanea. Visita medica e trattamento personalizzato.',
    },
  },
  {
    name: 'Trattamenti PRP',
    slug: 'trattamenti-prp',
    order: 7,
    shortDescription:
      'Plasma ricco di piastrine: tecnica rigenerativa per il viso e per il cuoio capelluto.',
    meta: {
      title: 'Trattamenti PRP Torino | Medicina Estetica Dott.ssa Zocaro',
      description:
        'Trattamenti PRP a Torino: tecnica rigenerativa con plasma ricco di piastrine per viso e capelli, con risultati progressivi e variabili da persona a persona.',
    },
  },
  {
    name: 'Terapia del dolore',
    slug: 'terapia-del-dolore',
    order: 8,
    urlPlacement: 'root' as const,
    shortDescription:
      'Percorsi per dolore cervicale, lombare, articolare o neuropatico: radiofrequenza, infiltrazioni, blocchi selettivi e ossigeno-ozono terapia.',
    meta: {
      title: 'Terapia del dolore a Torino | Dott.ssa Gaia Zocaro',
      description:
        'Terapia del dolore a Torino per cervicalgia, lombalgia, sciatalgia e dolori articolari o neuropatici, con la Dott.ssa Gaia Zocaro, specialista in Anestesia.',
    },
  },
  {
    name: 'Criolipolisi',
    slug: 'criolipolisi',
    order: 9,
    urlPlacement: 'root' as const,
    shortDescription:
      'Raffreddamento controllato per ridurre in modo non chirurgico il grasso localizzato, con risultati progressivi.',
    meta: {
      title: 'Criolipolisi viso corpo Torino | Dott.ssa Zocaro',
      description:
        'Criolipolisi a Torino per ridurre il grasso localizzato in modo non chirurgico. Visita medica e percorso personalizzato. Prenota una consulenza.',
    },
  },
]

const contactFaqs = [
  {
    question: 'Serve la visita per ricevere un preventivo?',
    answer:
      'Sì. Ogni trattamento richiede una valutazione medica per verificare indicazioni, sicurezza e reali possibilità di risultato. Nessun preventivo serio può essere dato senza visita.',
    order: 1,
  },
  {
    question: 'È possibile prenotare direttamente un trattamento?',
    answer:
      'In genere è necessaria una valutazione preliminare, ma in alcuni casi è possibile programmare direttamente la procedura.',
    order: 2,
  },
  {
    question: 'Quanto dura una visita di medicina estetica?',
    answer: 'Circa 20–30 minuti, a seconda del trattamento e delle necessità del paziente.',
    order: 3,
  },
  {
    question: 'Posso inviare foto su WhatsApp?',
    answer:
      'Sì, sono utili per un primo orientamento, ma la valutazione finale avviene solo in studio.',
    order: 4,
  },
  {
    question: 'Lo studio tratta anche la terapia del dolore?',
    answer:
      'Sì, si eseguono valutazioni e trattamenti per lombalgie, contratture, nevralgie e disturbi muscoloscheletrici.',
    order: 5,
  },
  {
    question: 'Ci sono tempi di attesa per una risposta?',
    answer:
      'Lo studio risponde di norma entro poche ore durante la giornata lavorativa. Le richieste arrivate in serata o nel weekend potrebbero ricevere risposta il giorno lavorativo successivo.',
    order: 6,
  },
  {
    question: 'Posso annullare o spostare l’appuntamento?',
    answer: 'Sì, basta avvisare con almeno 24 ore di anticipo.',
    order: 7,
  },
]

const DRAFT_NOTICE =
  'BOZZA TECNICA — da completare e far revisionare da un consulente legale/privacy prima della pubblicazione definitiva. I campi tra [parentesi quadre] devono essere compilati dal titolare.'

const legalPages = [
  {
    title: 'Privacy e Policy (UE)',
    slug: 'privacy-e-policy-ue',
    intro:
      'Informativa sul trattamento dei dati personali degli utenti del sito, ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679.',
    content: doc(
      p(`**${DRAFT_NOTICE}**`),
      h('h2', 'Titolare del trattamento'),
      p(
        '[Nome e cognome / denominazione del titolare], [indirizzo], P. IVA 12164050010, email: info@dottoressazocaro.com.',
      ),
      p(
        '[Indicare se è stato nominato un Responsabile della Protezione dei Dati (DPO) e i relativi contatti.]',
      ),
      h('h2', 'Dati trattati tramite il modulo di contatto'),
      p(
        'Il modulo raccoglie: nome, email, telefono (facoltativo), argomento della richiesta e messaggio. I dati sono usati esclusivamente per rispondere alla richiesta.',
      ),
      p(
        'Si invita a non inserire nel modulo informazioni sulla salute o dati sanitari: verranno raccolti, se necessari, solo durante la visita medica.',
      ),
      p(
        'Base giuridica: [da confermare con il consulente — es. misure precontrattuali su richiesta dell’interessato, art. 6.1.b GDPR].',
      ),
      h('h2', 'Conservazione'),
      p(
        'Le richieste di contatto vengono conservate per [numero] giorni e poi cancellate automaticamente. [Confermare il periodo.]',
      ),
      h('h2', 'Destinatari e fornitori'),
      ul([
        'Hosting del sito: Vercel Inc. [verificare sede, garanzie per trasferimenti extra-UE e DPA]',
        'Database: [fornitore PostgreSQL scelto, regione dei dati]',
        'Invio email di notifica: [Resend, se attivato]',
        'Statistiche (solo previo consenso): [Google Analytics 4, se attivato]',
      ]),
      h('h2', 'Diritti dell’interessato'),
      p(
        '[Elencare i diritti previsti dagli artt. 15–22 GDPR, le modalità di esercizio e il diritto di reclamo al Garante per la protezione dei dati personali.]',
      ),
    ),
  },
  {
    title: 'Cookie Policy (UE)',
    slug: 'cookie-policy-ue',
    intro: 'Informazioni sui cookie e sulle tecnologie simili utilizzate da questo sito.',
    content: doc(
      p(`**${DRAFT_NOTICE}**`),
      h('h2', 'Cookie tecnici (sempre attivi)'),
      ul([
        '**zocaro_consent** — memorizza le tue scelte sui cookie. Durata: 6 mesi. Prima parte.',
        '**payload-token** — solo per il personale autorizzato che accede al pannello di amministrazione. Prima parte.',
      ]),
      h('h2', 'Cookie statistici (solo con consenso)'),
      p(
        '[Se attivato: Google Analytics 4 tramite Google Tag Manager — elencare nomi dei cookie (_ga, _ga_*), durata, finalità, fornitore e link all’informativa di Google.] Senza il tuo consenso questi strumenti non vengono caricati.',
      ),
      h('h2', 'Cookie di marketing (solo con consenso)'),
      p(
        '[Attualmente non utilizzati. Da aggiornare se verranno attivate campagne Google Ads o simili.]',
      ),
      h('h2', 'Come modificare o revocare il consenso'),
      p(
        'Puoi modificare o revocare il consenso in qualsiasi momento tramite il link “Preferenze cookie” presente in fondo a ogni pagina.',
      ),
    ),
  },
  {
    title: 'Note legali',
    slug: 'note-legali',
    intro: 'Informazioni sul titolare del sito.',
    content: doc(
      p(`**${DRAFT_NOTICE}**`),
      p('Titolare del sito: [nome e cognome / denominazione].'),
      p('Sede: Corso Galileo Ferraris 16, 10121 Torino.'),
      p('P. IVA: 12164050010.'),
      p(
        'Iscrizione all’Ordine: [Ordine dei Medici Chirurghi e Odontoiatri della Provincia di Torino, n. iscrizione].',
      ),
      p(
        'Le informazioni pubblicate su questo sito hanno carattere informativo e non sostituiscono la visita medica.',
      ),
    ),
  },
  {
    title: 'Accessibilità',
    slug: 'accessibilita',
    intro: 'Il nostro impegno per un sito utilizzabile da tutti.',
    content: doc(
      p(`**${DRAFT_NOTICE}**`),
      p(
        'Questo sito è stato progettato con l’obiettivo di rispettare le Linee guida per l’accessibilità dei contenuti Web (WCAG) 2.2 livello AA: struttura semantica, navigazione da tastiera, contrasto adeguato, testi alternativi per le immagini e rispetto della preferenza di riduzione del movimento.',
      ),
      p(
        'Se incontri difficoltà nell’accesso a contenuti o funzionalità, scrivici a info@dottoressazocaro.com o chiama lo studio: ti aiuteremo a ottenere le informazioni di cui hai bisogno.',
      ),
      p('[Data dell’ultima verifica: da compilare.]'),
    ),
  },
]

async function main() {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  /* ---------------- Site settings ---------------- */
  const existingSettings = await payload.findGlobal({ slug: 'site-settings' })
  if (force || !existingSettings?.practiceName) {
    await payload.updateGlobal({
      slug: 'site-settings',
      context: ctx,
      data: {
        practiceName: 'Studio medico Dott.ssa Gaia Zocaro',
        doctorName: 'Dott.ssa Gaia Zocaro',
        professionalTitle: 'Medico Chirurgo Specialista in Anestesia e Rianimazione',
        vatNumber: '12164050010',
        phone: '+393383304716',
        phoneDisplay: '+39 338 330 4716',
        whatsapp: '+393383304716',
        email: 'info@dottoressazocaro.com',
        address: {
          street: 'Corso Galileo Ferraris 16',
          postalCode: '10121',
          city: 'Torino',
          province: 'TO',
          region: 'Piemonte',
          country: 'IT',
        },
        availabilityNote: 'Si riceve su appuntamento',
        socialLinks: [
          { platform: 'instagram', url: 'https://www.instagram.com/dott.ssa_gaia_zocaro/' },
          { platform: 'facebook', url: 'https://www.facebook.com/profile.php?id=61584090719580' },
          { platform: 'youtube', url: 'https://www.youtube.com/channel/UCiGlZAsAH0lMVSn6-htyx5Q' },
        ],
        navigation: [
          { label: 'Chi sono', href: '/medico-estetico-torino/' },
          {
            label: 'Trattamenti',
            href: '/trattamenti-medicina-estetica-torino/',
            showTreatmentsMenu: true,
          },
          { label: 'Terapia del dolore', href: '/terapia-del-dolore/' },
          { label: 'Criolipolisi', href: '/criolipolisi/' },
          { label: 'Blog', href: '/blog-di-medicina-estetica/' },
          { label: 'Contatti', href: '/contatti-medico-estetico-torino/' },
        ],
        primaryCta: { label: 'Prenota una visita', href: '/contatti-medico-estetico-torino/' },
        legalLinks: [
          { label: 'Privacy', href: '/privacy-e-policy-ue/' },
          { label: 'Cookie policy', href: '/cookie-policy-ue/' },
          { label: 'Note legali', href: '/note-legali/' },
          { label: 'Accessibilità', href: '/accessibilita/' },
        ],
        medicalDisclaimer:
          'Le informazioni di questa pagina hanno scopo divulgativo e non sostituiscono la visita medica. Indicazioni, controindicazioni e risultati variano da persona a persona e vengono valutati durante la visita.',
        titleSuffix: 'Dott.ssa Gaia Zocaro',
        defaultDescription:
          'Studio medico a Torino: medicina estetica, trattamenti iniettabili, laser, biorivitalizzazione, criolipolisi e terapia del dolore con la Dott.ssa Gaia Zocaro.',
        serviceArea: 'Torino',
        enquiryRetentionDays: 365,
      },
    })
    log('site settings')
  }

  /* ---------------- Doctor profile ---------------- */
  const existingDoctor = await payload.findGlobal({ slug: 'doctor-profile' })
  if (force || !existingDoctor?.name) {
    await payload.updateGlobal({
      slug: 'doctor-profile',
      context: ctx,
      data: {
        _status: 'published',
        name: 'Dott.ssa Gaia Zocaro',
        headline: 'Dott.ssa Gaia Zocaro, medico estetico a Torino',
        role: 'Medico Chirurgo Specialista in Anestesia e Rianimazione',
        summary:
          'Unisco competenze in Medicina Estetica, Anestesia e Terapia del Dolore per offrire un approccio clinico e scientificamente fondato a ogni trattamento, basato su una valutazione accurata e su aspettative realistiche.',
        quote: {
          text: 'La medicina è l’arte di imitare le caute operazioni della natura.',
          author: 'Voltaire',
        },
        bio: doc(
          p(
            'Sono laureata in Medicina e Chirurgia e specializzata in Anestesia e Rianimazione, un percorso che mi ha permesso di sviluppare solide capacità nella valutazione clinica, nella gestione del paziente e nella sicurezza procedurale.',
          ),
          p(
            'L’esperienza ospedaliera, attualmente svolta presso l’Ospedale Maria Vittoria di Torino, rappresenta la base del mio metodo di lavoro: precisione, controllo del rischio, attenzione ai dettagli e ascolto delle esigenze del paziente.',
          ),
          p(
            'Sto ampliando la mia formazione con il Master di Medicina Estetica Agorà, con particolare attenzione alle tecniche iniettive, rigenerative e non invasive orientate al miglioramento della qualità cutanea e all’armonizzazione dei lineamenti, nel rispetto dell’anatomia individuale.',
          ),
          p(
            'Il mio obiettivo è guidare ogni paziente in un percorso personalizzato, basato su una valutazione clinica accurata, indicazioni terapeutiche appropriate e aspettative realistiche. Trasparenza, sicurezza e attenzione alla persona sono i pilastri della mia pratica professionale.',
          ),
        ),
        approachHeading: 'Un approccio medico, non cosmetico',
        approachPoints: [
          {
            title: 'Colloquio e anamnesi',
            text: 'Do grande importanza al colloquio clinico e alla raccolta dettagliata dell’anamnesi, fondamentali per definire l’idoneità ai trattamenti e il protocollo più adatto.',
          },
          {
            title: 'Criteri medici',
            text: 'Ogni decisione terapeutica si basa su criteri medici, linee guida e analisi delle reali necessità del paziente.',
          },
          {
            title: 'Trasparenza e anatomia',
            text: 'Trasparenza, sicurezza e rispetto dell’anatomia sono i pilastri del mio metodo di lavoro.',
          },
        ],
        firstVisit: doc(
          p(
            'La prima visita rappresenta una fase essenziale del percorso. Durante la consulenza vengono valutati in modo sistematico:',
          ),
          ul([
            'qualità e caratteristiche della pelle;',
            'eventuali condizioni cliniche rilevanti;',
            'obiettivi realistici e risultati ottenibili;',
            'indicazioni e controindicazioni dei trattamenti.',
          ]),
          p(
            'Al termine dell’incontro viene formulato un piano terapeutico personalizzato, completo di eventuali alternative, tempistiche, precauzioni e costi, in modo chiaro e comprensibile.',
          ),
        ),
        credentials: [
          {
            title: 'Laurea Magistrale in Medicina e Chirurgia',
            institution: 'Università degli Studi di Torino',
            period: '2013 – 2019',
            detail: 'Voto finale 110/110 e lode',
          },
          {
            title: 'Specializzazione in Anestesia, Rianimazione, Terapia intensiva e del Dolore',
            institution: 'Università degli Studi del Piemonte Orientale, Novara',
            period: '2019 – 2024',
            detail: 'Voto finale 70/70 e lode',
          },
          {
            title: 'Istruttrice Corsi di Rianimazione Pediatrica',
            institution: 'Bologna',
            period: 'Maggio 2025',
          },
          {
            title: 'Master di Medicina Estetica Agorà',
            institution: 'Scuola di Medicina Estetica, Milano',
            period: '2025 – in corso',
            inProgress: true,
          },
        ],
        experience: [
          {
            role: 'Medico anestesista',
            organisation: 'Ospedale Maria Vittoria, Torino',
            period: 'Attuale',
          },
        ],
        verifiedByDoctor: false,
        meta: {
          title: 'Medico Estetico Torino | Dott.ssa Gaia Zocaro',
          description:
            'Dott.ssa Gaia Zocaro, medico estetico a Torino specializzata in Anestesia e Rianimazione. Formazione, approccio clinico e prima visita.',
        },
      },
    })
    log('doctor profile')
  }

  /* ---------------- Categories ---------------- */
  const categoryIds: Record<string, number> = {}
  for (const c of categories) {
    const found = await payload.find({
      collection: 'treatment-categories',
      where: { slug: { equals: c.slug } },
      limit: 1,
      draft: true,
    })
    const data = {
      ...c,
      urlPlacement: c.urlPlacement ?? ('nested' as const),
      showInNavigation: true,
      _status: 'published' as const,
    }
    if (found.docs[0]) {
      categoryIds[c.slug] = found.docs[0].id
      if (force)
        await payload.update({
          collection: 'treatment-categories',
          id: found.docs[0].id,
          data,
          context: ctx,
        })
    } else {
      const created = await payload.create({
        collection: 'treatment-categories',
        data,
        context: ctx,
      })
      categoryIds[c.slug] = created.id
    }
  }
  log(`${categories.length} categories`)

  /* ---------------- FAQs ---------------- */
  const faqIds: number[] = []
  for (const f of contactFaqs) {
    const found = await payload.find({
      collection: 'faqs',
      where: { question: { equals: f.question } },
      limit: 1,
    })
    const id =
      found.docs[0]?.id ??
      (
        await payload.create({
          collection: 'faqs',
          data: { ...f, topic: 'contatti' },
          context: ctx,
        })
      ).id
    faqIds.push(id)
  }
  log(`${contactFaqs.length} FAQs`)

  /* ---------------- Homepage ---------------- */
  const existingHome = await payload.findGlobal({ slug: 'homepage' })
  if (force || !existingHome?.hero?.heading) {
    await payload.updateGlobal({
      slug: 'homepage',
      context: ctx,
      data: {
        _status: 'published',
        hero: {
          eyebrow: 'Studio medico a Torino',
          heading: 'Medicina estetica e terapia del dolore a Torino',
          subheading:
            'Dott.ssa Gaia Zocaro, medico chirurgo specialista in Anestesia e Rianimazione. Trattamenti per il viso e per il corpo e percorsi di terapia del dolore, a partire da una valutazione clinica accurata.',
          primaryCta: { label: 'Richiedi una visita', href: '/contatti-medico-estetico-torino/' },
          secondaryCta: {
            label: 'Scopri i trattamenti',
            href: '/trattamenti-medicina-estetica-torino/',
          },
          highlights: [
            { text: 'Valutazione clinica prima di ogni trattamento' },
            { text: 'Percorsi personalizzati per viso e corpo' },
            { text: 'Studio in Corso Galileo Ferraris, a Torino' },
          ],
        },
        intro: {
          eyebrow: 'La filosofia',
          heading: 'Un approccio medico, personalizzato e attento all’armonia naturale del volto',
          body: 'Lo studio propone un percorso medico-estetico costruito sulle esigenze individuali del paziente. Ogni trattamento parte da una valutazione clinica accurata, fondamentale per definire soluzioni volte a migliorare la qualità della pelle, armonizzare i lineamenti e trattare gli inestetismi di viso e corpo.\n\nL’approccio integra competenze specialistiche, esperienza in anestesia e rianimazione e una particolare attenzione all’armonia del volto, nel rispetto dei tratti distintivi di ciascuno.',
        },
        approach: {
          eyebrow: 'Il percorso',
          heading: 'Dalla prima visita al trattamento',
          steps: [
            {
              title: 'Ascolto e anamnesi',
              text: 'Colloquio clinico e raccolta dell’anamnesi per valutare l’idoneità ai trattamenti.',
            },
            {
              title: 'Valutazione',
              text: 'Analisi di pelle, tessuti ed eventuali condizioni cliniche, con obiettivi realistici.',
            },
            {
              title: 'Piano personalizzato',
              text: 'Un piano chiaro con eventuali alternative, tempistiche, precauzioni e costi.',
            },
            {
              title: 'Trattamento',
              text: 'Eseguito secondo protocolli medici, con attenzione a igiene, gestione del dolore e prevenzione delle complicanze.',
            },
          ],
        },
        trust: {
          heading: 'Perché scegliere lo studio',
          items: [
            {
              title: 'Formazione specialistica',
              text: 'Specializzazione in Anestesia, Rianimazione, Terapia intensiva e del Dolore e formazione in medicina estetica.',
            },
            {
              title: 'Esperienza ospedaliera',
              text: 'Attività clinica presso l’Ospedale Maria Vittoria di Torino, alla base di un metodo fondato su precisione e controllo del rischio.',
            },
            {
              title: 'Trasparenza',
              text: 'Indicazioni, controindicazioni, alternative e costi spiegati in modo chiaro prima di iniziare.',
            },
            {
              title: 'Risposta personale',
              text: 'La Dott.ssa Zocaro risponde personalmente alle richieste ricevute via telefono, WhatsApp o modulo di contatto.',
            },
          ],
        },
        featuredCategories: [],
        featuredTreatments: [],
        faqs: [faqIds[0], faqIds[2], faqIds[4]].filter(Boolean),
        meta: {
          title: 'Medico Estetico Terapia del Dolore | Dott.ssa Gaia Zocaro',
          description:
            'Studio medico a Torino: medicina estetica, trattamenti iniettabili, laser, biorivitalizzazione, criolipolisi e terapia del dolore con la Dott.ssa Gaia Zocaro.',
        },
      },
    })
    log('homepage')
  }

  /* ---------------- Pages ---------------- */
  const pages = [
    {
      title: 'Contatti',
      slug: 'contatti-medico-estetico-torino',
      template: 'contact' as const,
      eyebrow: 'Prenotazioni e informazioni',
      intro:
        'Per informazioni, consulenze e prenotazioni puoi contattare lo studio tramite telefono, WhatsApp o il modulo qui sotto. La Dott.ssa Zocaro risponde personalmente a tutte le richieste.',
      showContactCta: false,
      meta: {
        title: 'Contatti Medico Estetico Torino | Dott.ssa Gaia Zocaro',
        description:
          'Prenota una visita o richiedi informazioni sui trattamenti di Medicina Estetica e Terapia del Dolore a Torino. Telefono, WhatsApp e modulo di contatto.',
      },
    },
    {
      title: 'Trattamenti di medicina estetica a Torino',
      slug: 'trattamenti-medicina-estetica-torino',
      template: 'treatments-index' as const,
      eyebrow: 'Trattamenti',
      intro:
        'Trattamenti medico-estetici per il viso e per il corpo, terapia del dolore e criolipolisi. Ogni percorso inizia con una visita medica per valutarne indicazioni e controindicazioni.',
      meta: {
        title: 'Medicina Estetica a Torino | Studio Medico Dott.ssa Zocaro',
        description:
          'Trattamenti di medicina estetica non invasiva per viso e corpo a Torino, con approccio clinico e visita medica preliminare della Dott.ssa Zocaro.',
      },
    },
    {
      title: 'Blog di medicina estetica',
      slug: 'blog-di-medicina-estetica',
      template: 'blog-index' as const,
      eyebrow: 'Approfondimenti',
      intro:
        'Articoli e approfondimenti della Dott.ssa Gaia Zocaro su medicina estetica, laser, filler, criolipolisi e terapia del dolore.',
      meta: {
        title: 'Blog di Medicina estetica | Dott.ssa Gaia Zocaro',
        description:
          'Blog di medicina estetica, laser, filler, criolipolisi e terapia del dolore della Dott.ssa Gaia Zocaro. Articoli e approfondimenti medici.',
      },
    },
    ...legalPages.map((l) => ({
      ...l,
      template: 'legal' as const,
      legalReviewed: false,
      showContactCta: false,
    })),
  ]
  for (const pg of pages) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: pg.slug } },
      limit: 1,
      draft: true,
    })
    const data = { ...pg, _status: 'published' as const }
    if (!found.docs[0]) await payload.create({ collection: 'pages', data, context: ctx })
    else if (force)
      await payload.update({ collection: 'pages', id: found.docs[0].id, data, context: ctx })
  }
  log(`${pages.length} pages`)

  log('done')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
