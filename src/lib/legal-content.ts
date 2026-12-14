export type Lng = "es" | "en" | "it";

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalPage {
  title: string;
  subtitle: string;
  updated: string;
  sections: LegalSection[];
}

export const privacy: Record<Lng, LegalPage> = {
  en: {
    title: "Privacy Policy",
    subtitle: "How Alice Agent handles your data — local-first by design.",
    updated: "Last updated: December 14, 2026",
    sections: [
      {
        heading: "Local-first by default",
        body: [
          "Alice Agent is open-source software (MIT) that you run on your own machine or server. Stuko does not operate an Alice account service and does not collect usage telemetry from the Alice application.",
          "There is no Stuko analytics endpoint, no fingerprinting and no advertising identifier in Alice.",
        ],
      },
      {
        heading: "What stays on your machine",
        body: [
          "All of Alice's state lives in your Alice home directory (~/.alice by default): configuration and API keys, conversations and long-term memory, skills, plugins, cron jobs, logs and caches.",
          "You can inspect, edit, export or delete all of it at any time. Deleting ~/.alice removes everything Alice knows about you.",
        ],
      },
      {
        heading: "What leaves your machine",
        body: [
          "Alice only contacts a third party when a feature you invoke requires it: your chosen model provider receives the messages and context needed to answer your request.",
          "Tools you enable (web search, browser automation, image/video/voice providers, MCP servers) and connected messaging platforms receive only the data required to perform the action you asked for.",
          "Optional memory providers receive the content you choose to sync to them. alice update contacts GitHub to fetch the latest version.",
        ],
      },
      {
        heading: "The website and email",
        body: [
          "This site is a static site and does not set tracking cookies or run advertising trackers.",
          "If you email us or submit the contact form, we receive your address and message. The form is delivered through Resend and arrives in Stuko's inbox hosted by Google/Gmail. We use it only to reply and fix reported issues, and we delete support threads when they are no longer needed.",
        ],
      },
      {
        heading: "Your rights and contact",
        body: [
          "Because we do not hold an account for you, there is no account data to export or erase — your local data is already in your hands.",
          "For any question about this policy, to access or delete an email you sent us, or to report a privacy concern, write to privacy@stuko.dev.",
        ],
      },
      {
        heading: "Changes",
        body: [
          "We may update this policy as the product changes. Material changes will be noted on this page with a new date.",
        ],
      },
    ],
  },
  es: {
    title: "Política de Privacidad",
    subtitle: "Cómo trata Alice Agent tus datos — local-first por diseño.",
    updated: "Última actualización: 14 de diciembre de 2026",
    sections: [
      {
        heading: "Local-first por defecto",
        body: [
          "Alice Agent es software de código abierto (MIT) que ejecutas en tu propia máquina o servidor. Stuko no opera un servicio de cuentas de Alice ni recopila telemetría de uso de la aplicación.",
          "No hay endpoint de analítica de Stuko, ni fingerprinting, ni identificadores publicitarios en Alice.",
        ],
      },
      {
        heading: "Qué se queda en tu máquina",
        body: [
          "Todo el estado de Alice vive en tu directorio de Alice (~/.alice por defecto): configuración y claves de API, conversaciones y memoria a largo plazo, skills, plugins, tareas programadas, logs y cachés.",
          "Puedes inspeccionar, editar, exportar o borrar todo en cualquier momento. Eliminar ~/.alice borra todo lo que Alice sabe de ti.",
        ],
      },
      {
        heading: "Qué sale de tu máquina",
        body: [
          "Alice solo contacta con terceros cuando una función que invocas lo requiere: tu proveedor de modelo recibe los mensajes y el contexto necesarios para responder.",
          "Las herramientas que activas (búsqueda web, automatización de navegador, proveedores de imagen/vídeo/voz, servidores MCP) y las plataformas de mensajería conectadas reciben únicamente los datos necesarios para la acción que pediste.",
          "Los proveedores de memoria opcionales reciben el contenido que decidas sincronizar. alice update contacta con GitHub para obtener la última versión.",
        ],
      },
      {
        heading: "El sitio web y el correo",
        body: [
          "Este sitio es estático y no instala cookies de seguimiento ni ejecuta rastreadores publicitarios.",
          "Si nos escribes o envías el formulario de contacto, recibimos tu dirección y tu mensaje. El formulario se entrega mediante Resend y llega al buzón de Stuko alojado en Google/Gmail. Lo usamos solo para responder y corregir los problemas reportados, y eliminamos los hilos de soporte cuando ya no son necesarios.",
        ],
      },
      {
        heading: "Tus derechos y contacto",
        body: [
          "Como no tenemos una cuenta tuya, no hay datos de cuenta que exportar o borrar: tus datos locales ya están en tus manos.",
          "Para cualquier duda sobre esta política, para acceder o borrar un correo que nos enviaste o para reportar un problema de privacidad, escribe a privacy@stuko.dev.",
        ],
      },
      {
        heading: "Cambios",
        body: [
          "Podemos actualizar esta política a medida que cambie el producto. Los cambios importantes se anotarán en esta página con una nueva fecha.",
        ],
      },
    ],
  },
  it: {
    title: "Informativa sulla Privacy",
    subtitle: "Come Alice Agent gestisce i tuoi dati — local-first per design.",
    updated: "Ultimo aggiornamento: 14 dicembre 2026",
    sections: [
      {
        heading: "Local-first per impostazione predefinita",
        body: [
          "Alice Agent è software open source (MIT) che esegui sulla tua macchina o sul tuo server. Stuko non gestisce un servizio di account Alice e non raccoglie telemetria d'uso dall'applicazione.",
          "Non esiste alcun endpoint di analytics di Stuko, né fingerprinting, né identificatori pubblicitari in Alice.",
        ],
      },
      {
        heading: "Cosa resta sulla tua macchina",
        body: [
          "Tutto lo stato di Alice vive nella tua directory Alice (~/.alice per impostazione predefinita): configurazione e chiavi API, conversazioni e memoria a lungo termine, skill, plugin, attività pianificate, log e cache.",
          "Puoi ispezionare, modificare, esportare o eliminare tutto in qualsiasi momento. Eliminando ~/.alice rimuovi tutto ciò che Alice sa di te.",
        ],
      },
      {
        heading: "Cosa esce dalla tua macchina",
        body: [
          "Alice contatta terze parti solo quando una funzione che invochi lo richiede: il provider del modello scelto riceve i messaggi e il contesto necessari per rispondere.",
          "Gli strumenti che abiliti (ricerca web, automazione del browser, provider di immagini/video/voce, server MCP) e le piattaforme di messaggistica collegate ricevono solo i dati necessari all'azione richiesta.",
          "I provider di memoria opzionali ricevono i contenuti che scegli di sincronizzare. alice update contatta GitHub per ottenere l'ultima versione.",
        ],
      },
      {
        heading: "Il sito e le email",
        body: [
          "Questo sito è statico e non imposta cookie di tracciamento né esegue tracker pubblicitari.",
          "Se ci scrivi o invii il modulo di contatto, riceviamo il tuo indirizzo e il messaggio. Il modulo viene consegnato tramite Resend e arriva nella casella di Stuko ospitata da Google/Gmail. Lo usiamo solo per rispondere e correggere i problemi segnalati, ed eliminiamo le conversazioni di supporto quando non servono più.",
        ],
      },
      {
        heading: "I tuoi diritti e contatti",
        body: [
          "Poiché non abbiamo un account per te, non ci sono dati di account da esportare o cancellare: i tuoi dati locali sono già nelle tue mani.",
          "Per qualsiasi domanda su questa informativa, per accedere o cancellare un'email che ci hai inviato o per segnalare un problema di privacy, scrivi a privacy@stuko.dev.",
        ],
      },
      {
        heading: "Modifiche",
        body: [
          "Possiamo aggiornare questa informativa con l'evoluzione del prodotto. Le modifiche importanti saranno indicate su questa pagina con una nuova data.",
        ],
      },
    ],
  },
};

export interface ContactPage {
  title: string;
  subtitle: string;
  channelsHeading: string;
  channels: Array<{ label: string; address: string; use: string }>;
  formHeading: string;
  formNote: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  send: string;
  sending: string;
  sent: string;
  topics: { support: string; hello: string; privacy: string; security: string };
  error: string;
  issueNote: string;
}

export const contact: Record<Lng, ContactPage> = {
  en: {
    title: "Support & Contact",
    subtitle: "Get help with Alice Agent, report bugs and reach Stuko.",
    channelsHeading: "Email contacts",
    channels: [
      { label: "Support", address: "support@stuko.dev", use: "Installation help and troubleshooting" },
      { label: "General", address: "hello@stuko.dev", use: "Questions, feedback and partnerships" },
      { label: "Privacy", address: "privacy@stuko.dev", use: "Privacy questions and data requests" },
      { label: "Security", address: "security@stuko.dev", use: "Vulnerability reports (never public issues)" },
    ],
    formHeading: "Send us a message",
    formNote: "We reply by email. Your address is only used to answer you.",
    name: "Name",
    email: "Email",
    topic: "Topic",
    message: "Message",
    send: "Send message",
    sending: "Sending…",
    sent: "Thanks — your message was sent. We will reply by email.",
    topics: { support: "Support", hello: "General / hello", privacy: "Privacy", security: "Security" },
    error: "Could not send the message. You can email support@stuko.dev directly.",
    issueNote: "Bug reports and feature requests belong on GitHub Issues. Discord is a community space, not the issue tracker.",
  },
  es: {
    title: "Soporte y Contacto",
    subtitle: "Ayuda con Alice Agent, reportes de errores y contacto con Stuko.",
    channelsHeading: "Correos de contacto",
    channels: [
      { label: "Soporte", address: "support@stuko.dev", use: "Ayuda de instalación y resolución de problemas" },
      { label: "General", address: "hello@stuko.dev", use: "Consultas, feedback y alianzas" },
      { label: "Privacidad", address: "privacy@stuko.dev", use: "Dudas de privacidad y solicitudes de datos" },
      { label: "Seguridad", address: "security@stuko.dev", use: "Reportes de vulnerabilidades (nunca en issues públicos)" },
    ],
    formHeading: "Envíanos un mensaje",
    formNote: "Respondemos por correo. Tu dirección solo se usa para contestarte.",
    name: "Nombre",
    email: "Correo",
    topic: "Tema",
    message: "Mensaje",
    send: "Enviar mensaje",
    sending: "Enviando…",
    sent: "Gracias — tu mensaje fue enviado. Responderemos por correo.",
    topics: { support: "Soporte", hello: "General / hola", privacy: "Privacidad", security: "Seguridad" },
    error: "No se pudo enviar el mensaje. También puedes escribir a support@stuko.dev.",
    issueNote: "Los bugs y las propuestas de features van en GitHub Issues. Discord es un espacio de comunidad, no el gestor de incidencias.",
  },
  it: {
    title: "Supporto e Contatti",
    subtitle: "Aiuto con Alice Agent, segnalazione bug e contatti con Stuko.",
    channelsHeading: "Email di contatto",
    channels: [
      { label: "Supporto", address: "support@stuko.dev", use: "Aiuto all'installazione e risoluzione problemi" },
      { label: "Generale", address: "hello@stuko.dev", use: "Domande, feedback e partnership" },
      { label: "Privacy", address: "privacy@stuko.dev", use: "Domande sulla privacy e richieste sui dati" },
      { label: "Sicurezza", address: "security@stuko.dev", use: "Segnalazioni di vulnerabilità (mai issue pubbliche)" },
    ],
    formHeading: "Inviaci un messaggio",
    formNote: "Rispondiamo via email. Il tuo indirizzo serve solo per risponderti.",
    name: "Nome",
    email: "Email",
    topic: "Argomento",
    message: "Messaggio",
    send: "Invia messaggio",
    sending: "Invio…",
    sent: "Grazie — il messaggio è stato inviato. Risponderemo via email.",
    topics: { support: "Supporto", hello: "Generale / ciao", privacy: "Privacy", security: "Sicurezza" },
    error: "Impossibile inviare il messaggio. Puoi scrivere direttamente a support@stuko.dev.",
    issueNote: "Bug e richieste di funzionalità vanno su GitHub Issues. Discord è uno spazio della community, non il tracker delle issue.",
  },
};
