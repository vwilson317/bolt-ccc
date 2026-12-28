import type { SupportedLanguage } from '../i18n/landing';

interface FreeTicketCopy {
  seoTitle: string;
  seoDescription: string;
  title: string;
  intro: string;
  eventInfo: string;
  follow: { title: string; body: string; button: string };
  story: { title: string; body: string; imageAlt: string; share: string; saveHint: string; copy: string; copied: string };
  invite: { title: string; body: string; button: string; message: string };
  claim: { title: string; body: string; instagram: string; friend: string; button: string; attach: string; message: string };
  rulesTitle: string;
  rules: string[];
  buy: string;
}

/** HANDLE, FRIEND, GROUP and USER are filled in by the page. */
export const FREE_TICKET_COPY: Record<SupportedLanguage, FreeTicketCopy> = {
  pt: {
    seoTitle: 'Ingresso grátis: Réveillon de Solteiros em Ipanema | Carioca Coastal Club',
    seoDescription: 'Siga, compartilhe o flyer no story e convide uma pessoa para o grupo. Veja como ganhar seu ingresso grátis.',
    title: 'Ganhe um ingresso grátis',
    intro: 'Complete os 4 passos e ganhe um ingresso grátis para o Réveillon Encontro de Solteiros.',
    eventInfo: '31 de dezembro, a partir das 9h · Posto 9, Ipanema',
    follow: { title: 'Siga a gente no Instagram', body: 'Siga HANDLE.', button: 'Abrir Instagram' },
    story: {
      title: 'Poste o flyer no seu story',
      body: 'Marque HANDLE usando a figurinha de menção e tire um print do story.',
      imageAlt: 'Flyer do Réveillon Encontro de Solteiros para postar no story',
      share: 'Compartilhar flyer',
      saveHint: 'Segure a imagem para salvar.',
      copy: 'Copiar HANDLE',
      copied: 'Copiado!',
    },
    invite: {
      title: 'Convide uma pessoa para o grupo',
      body: 'Ela precisa entrar no nosso grupo do WhatsApp pelo link.',
      button: 'Enviar convite',
      message: 'Vem pro Réveillon Encontro de Solteiros comigo! 31 de dezembro, 9h, no Posto 9, em Ipanema. Entra no grupo: GROUP',
    },
    claim: {
      title: 'Peça seu ingresso',
      body: 'Preencha os dados e mande a mensagem pelo WhatsApp.',
      instagram: 'Seu @ no Instagram',
      friend: 'Nome de quem entrou no grupo',
      button: 'Pedir ingresso no WhatsApp',
      attach: 'Depois de enviar a mensagem, mande também o print do story na conversa.',
      message: 'Oi! Quero meu ingresso grátis para o Réveillon Encontro de Solteiros.\n\nMeu Instagram: USER\nPessoa que convidei: FRIEND\n\nVou mandar o print do story aqui 👇',
    },
    rulesTitle: 'Importante',
    rules: [
      'O ingresso só vale depois que a gente confirmar pelo WhatsApp.',
      'Vale um ingresso grátis por pessoa.',
      'Deixe o story no ar até a gente confirmar.',
      'Esta promoção não é patrocinada, administrada nem associada ao Instagram.',
    ],
    buy: 'Prefere comprar? Garanta sua vaga aqui',
  },
  en: {
    seoTitle: "Get a free ticket: New Year's Eve Singles Meetup in Ipanema | Carioca Coastal Club",
    seoDescription: 'Follow us, share the flyer in your story and invite one person to the group. See how to get your free ticket.',
    title: 'Get a free ticket',
    intro: "Complete the 4 steps and get a free ticket to the New Year's Eve Singles Meetup.",
    eventInfo: 'December 31, from 9 AM · Posto 9, Ipanema',
    follow: { title: 'Follow us on Instagram', body: 'Follow HANDLE.', button: 'Open Instagram' },
    story: {
      title: 'Post the flyer in your story',
      body: 'Tag HANDLE with the mention sticker and take a screenshot of your story.',
      imageAlt: "New Year's Eve Singles Meetup flyer to post in your story",
      share: 'Share flyer',
      saveHint: 'Press and hold the image to save it.',
      copy: 'Copy HANDLE',
      copied: 'Copied!',
    },
    invite: {
      title: 'Invite one person to the group',
      body: 'They need to join our WhatsApp group with the link.',
      button: 'Send invite',
      message: "Come to the New Year's Eve Singles Meetup with me! December 31, 9 AM, Posto 9, Ipanema. Join the group: GROUP",
    },
    claim: {
      title: 'Claim your ticket',
      body: 'Fill in the details and send us the message on WhatsApp.',
      instagram: 'Your Instagram handle',
      friend: 'Name of the person who joined',
      button: 'Claim on WhatsApp',
      attach: 'After sending the message, send your story screenshot in the same chat.',
      message: "Hi! I'd like my free ticket to the New Year's Eve Singles Meetup.\n\nMy Instagram: USER\nPerson I invited: FRIEND\n\nI'll send my story screenshot here 👇",
    },
    rulesTitle: 'Good to know',
    rules: [
      'Your ticket is only valid once we confirm it on WhatsApp.',
      'One free ticket per person.',
      'Keep the story up until we confirm.',
      'This promotion is not sponsored, administered by or associated with Instagram.',
    ],
    buy: 'Prefer to buy? Get your ticket here',
  },
  es: {
    seoTitle: 'Consigue tu entrada gratis: Encuentro de Solteros en Ipanema | Carioca Coastal Club',
    seoDescription: 'Síguenos, comparte el flyer en tu historia e invita a una persona al grupo. Mira cómo conseguir tu entrada gratis.',
    title: 'Consigue tu entrada gratis',
    intro: 'Completa los 4 pasos y consigue una entrada gratis para el Encuentro de Solteros de Fin de Año.',
    eventInfo: '31 de diciembre, desde las 9 h · Posto 9, Ipanema',
    follow: { title: 'Síguenos en Instagram', body: 'Sigue a HANDLE.', button: 'Abrir Instagram' },
    story: {
      title: 'Publica el flyer en tu historia',
      body: 'Etiqueta a HANDLE con el sticker de mención y haz una captura de tu historia.',
      imageAlt: 'Flyer del Encuentro de Solteros de Fin de Año para publicar en tu historia',
      share: 'Compartir flyer',
      saveHint: 'Mantén presionada la imagen para guardarla.',
      copy: 'Copiar HANDLE',
      copied: '¡Copiado!',
    },
    invite: {
      title: 'Invita a una persona al grupo',
      body: 'Tiene que unirse a nuestro grupo de WhatsApp con el enlace.',
      button: 'Enviar invitación',
      message: '¡Ven conmigo al Encuentro de Solteros de Fin de Año! 31 de diciembre, 9 h, Posto 9, Ipanema. Únete al grupo: GROUP',
    },
    claim: {
      title: 'Pide tu entrada',
      body: 'Completa los datos y envíanos el mensaje por WhatsApp.',
      instagram: 'Tu usuario de Instagram',
      friend: 'Nombre de quien se unió al grupo',
      button: 'Pedir entrada por WhatsApp',
      attach: 'Después de enviar el mensaje, manda también la captura de tu historia en el chat.',
      message: '¡Hola! Quiero mi entrada gratis para el Encuentro de Solteros de Fin de Año.\n\nMi Instagram: USER\nPersona que invité: FRIEND\n\nEnvío aquí la captura de mi historia 👇',
    },
    rulesTitle: 'Importante',
    rules: [
      'La entrada solo es válida cuando la confirmemos por WhatsApp.',
      'Una entrada gratis por persona.',
      'Deja la historia publicada hasta que confirmemos.',
      'Esta promoción no está patrocinada, administrada ni asociada a Instagram.',
    ],
    buy: '¿Prefieres comprarla? Reserva tu lugar aquí',
  },
  fr: {
    seoTitle: 'Obtenez un billet gratuit : rencontre de célibataires à Ipanema | Carioca Coastal Club',
    seoDescription: 'Suivez-nous, partagez le flyer en story et invitez une personne dans le groupe. Découvrez comment obtenir votre billet gratuit.',
    title: 'Obtenez un billet gratuit',
    intro: 'Suivez les 4 étapes et obtenez un billet gratuit pour la rencontre de célibataires du Nouvel An.',
    eventInfo: '31 décembre, à partir de 9 h · Posto 9, Ipanema',
    follow: { title: 'Suivez-nous sur Instagram', body: 'Suivez HANDLE.', button: 'Ouvrir Instagram' },
    story: {
      title: 'Publiez le flyer en story',
      body: 'Identifiez HANDLE avec le sticker de mention et faites une capture de votre story.',
      imageAlt: 'Flyer de la rencontre de célibataires du Nouvel An à publier en story',
      share: 'Partager le flyer',
      saveHint: 'Appuyez longuement sur l’image pour l’enregistrer.',
      copy: 'Copier HANDLE',
      copied: 'Copié !',
    },
    invite: {
      title: 'Invitez une personne dans le groupe',
      body: 'Elle doit rejoindre notre groupe WhatsApp avec le lien.',
      button: 'Envoyer l’invitation',
      message: 'Viens avec moi à la rencontre de célibataires du Nouvel An ! 31 décembre, 9 h, Posto 9, Ipanema. Rejoins le groupe : GROUP',
    },
    claim: {
      title: 'Demandez votre billet',
      body: 'Remplissez les informations et envoyez-nous le message sur WhatsApp.',
      instagram: 'Votre nom d’utilisateur Instagram',
      friend: 'Nom de la personne qui a rejoint le groupe',
      button: 'Demander mon billet sur WhatsApp',
      attach: 'Après le message, envoyez aussi la capture de votre story dans la conversation.',
      message: 'Bonjour ! Je voudrais mon billet gratuit pour la rencontre de célibataires du Nouvel An.\n\nMon Instagram : USER\nPersonne invitée : FRIEND\n\nJ’envoie la capture de ma story ici 👇',
    },
    rulesTitle: 'À savoir',
    rules: [
      'Votre billet n’est valable qu’après notre confirmation sur WhatsApp.',
      'Un billet gratuit par personne.',
      'Laissez la story en ligne jusqu’à notre confirmation.',
      'Cette promotion n’est ni sponsorisée, ni gérée par Instagram, ni associée à Instagram.',
    ],
    buy: 'Vous préférez acheter ? Réservez votre place ici',
  },
};
