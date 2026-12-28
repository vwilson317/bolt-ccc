import type { SupportedLanguage } from '../i18n/landing';

interface FreeTicketCopy {
  seoTitle: string;
  seoDescription: string;
  title: string;
  intro: string;
  eventInfo: string;
  winners: string;
  closed: { title: string; body: string };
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
    seoTitle: 'Sorteio de ingressos: Réveillon de Solteiros em Ipanema | Carioca Coastal Club',
    seoDescription: 'Siga, compartilhe o flyer no story e convide uma pessoa para o grupo para participar do sorteio. Resultado na quarta, 30/12, às 17h55.',
    title: 'Sorteio de ingressos',
    intro: 'Complete os 4 passos e concorra a um ingresso grátis para o Réveillon Encontro de Solteiros. Enquanto durarem os ingressos.',
    eventInfo: '31 de dezembro, a partir das 9h · Posto 9, Ipanema',
    winners: 'Resultado: quarta, 30 de dezembro, às 17h55',
    closed: { title: 'Inscrições encerradas', body: 'Quem ganhou recebe uma mensagem no WhatsApp. Não ganhou? Você ainda pode comprar seu ingresso.' },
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
      title: 'Convide amigos para o grupo',
      body: 'Cada pessoa que entrar no grupo do WhatsApp pelo seu convite vale uma chance no sorteio. Convide pelo menos uma.',
      button: 'Enviar convite',
      message: 'Vem pro Réveillon Encontro de Solteiros comigo! 31 de dezembro, 9h, no Posto 9, em Ipanema. Entra no grupo: GROUP',
    },
    claim: {
      title: 'Confirme sua participação',
      body: 'Preencha os dados e mande a mensagem pelo WhatsApp.',
      instagram: 'Seu @ no Instagram',
      friend: 'Nomes de quem entrou no grupo',
      button: 'Participar pelo WhatsApp',
      attach: 'Depois de enviar a mensagem, mande também o print do story na conversa.',
      message: 'Oi! Quero participar do sorteio de ingressos do Réveillon Encontro de Solteiros.\n\nMeu Instagram: USER\nQuem eu convidei: FRIEND\n\nVou mandar o print do story aqui 👇',
    },
    rulesTitle: 'Importante',
    rules: [
      'Participe até quarta, 30 de dezembro, às 17h55 (horário do Rio).',
      'É preciso completar os 4 passos. Cada pessoa que você trouxer para o grupo vale uma chance.',
      'Cada pessoa pode ganhar só um ingresso.',
      'Deixe o story no ar até o resultado.',
      'O sorteio é aleatório, entre quem completou os 4 passos.',
      'Quem ganhar recebe a confirmação pelo WhatsApp.',
      'Esta promoção não é patrocinada, administrada nem associada ao Instagram.',
    ],
    buy: 'Prefere comprar? Garanta sua vaga aqui',
  },
  en: {
    seoTitle: "Ticket raffle: New Year's Eve Singles Meetup in Ipanema | Carioca Coastal Club",
    seoDescription: 'Follow us, share the flyer in your story and invite one person to the group to enter. Winners announced Wednesday, December 30 at 5:55 PM.',
    title: 'Ticket raffle',
    intro: "Complete the 4 steps for a chance to win a free ticket to the New Year's Eve Singles Meetup. While supplies last.",
    eventInfo: 'December 31, from 9 AM · Posto 9, Ipanema',
    winners: 'Winners announced: Wednesday, December 30 at 5:55 PM',
    closed: { title: 'Entries are closed', body: "Winners get a message on WhatsApp. Didn't win? You can still buy a ticket." },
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
      title: 'Invite friends to the group',
      body: 'Each person who joins the WhatsApp group from your invite gives you one entry. Invite at least one.',
      button: 'Send invite',
      message: "Come to the New Year's Eve Singles Meetup with me! December 31, 9 AM, Posto 9, Ipanema. Join the group: GROUP",
    },
    claim: {
      title: 'Confirm your entry',
      body: 'Fill in the details and send us the message on WhatsApp.',
      instagram: 'Your Instagram handle',
      friend: 'Names of the people who joined',
      button: 'Enter on WhatsApp',
      attach: 'After sending the message, send your story screenshot in the same chat.',
      message: "Hi! I'd like to enter the ticket raffle for the New Year's Eve Singles Meetup.\n\nMy Instagram: USER\nPeople I invited: FRIEND\n\nI'll send my story screenshot here 👇",
    },
    rulesTitle: 'Good to know',
    rules: [
      'Enter by Wednesday, December 30 at 5:55 PM (Rio time).',
      'You need to complete all 4 steps. Each person you bring to the group counts as one entry.',
      'Each person can win only one ticket.',
      'Keep the story up until the winners are announced.',
      'Winners are drawn at random from everyone who completed the 4 steps.',
      'Winners get their confirmation on WhatsApp.',
      'This promotion is not sponsored, administered by or associated with Instagram.',
    ],
    buy: 'Prefer to buy? Get your ticket here',
  },
  es: {
    seoTitle: 'Sorteo de entradas: Encuentro de Solteros en Ipanema | Carioca Coastal Club',
    seoDescription: 'Síguenos, comparte el flyer en tu historia e invita a una persona al grupo para participar. Resultado el miércoles 30 de diciembre a las 17:55.',
    title: 'Sorteo de entradas',
    intro: 'Completa los 4 pasos y participa por una entrada gratis para el Encuentro de Solteros de Fin de Año. Hasta agotar entradas.',
    eventInfo: '31 de diciembre, desde las 9 h · Posto 9, Ipanema',
    winners: 'Resultado: miércoles 30 de diciembre a las 17:55',
    closed: { title: 'Inscripciones cerradas', body: 'Quienes ganaron reciben un mensaje por WhatsApp. ¿No ganaste? Todavía puedes comprar tu entrada.' },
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
      title: 'Invita a amigos al grupo',
      body: 'Cada persona que se una al grupo de WhatsApp con tu invitación te da una oportunidad en el sorteo. Invita al menos a una.',
      button: 'Enviar invitación',
      message: '¡Ven conmigo al Encuentro de Solteros de Fin de Año! 31 de diciembre, 9 h, Posto 9, Ipanema. Únete al grupo: GROUP',
    },
    claim: {
      title: 'Confirma tu participación',
      body: 'Completa los datos y envíanos el mensaje por WhatsApp.',
      instagram: 'Tu usuario de Instagram',
      friend: 'Nombres de quienes se unieron al grupo',
      button: 'Participar por WhatsApp',
      attach: 'Después de enviar el mensaje, manda también la captura de tu historia en el chat.',
      message: '¡Hola! Quiero participar en el sorteo de entradas para el Encuentro de Solteros de Fin de Año.\n\nMi Instagram: USER\nA quién invité: FRIEND\n\nEnvío aquí la captura de mi historia 👇',
    },
    rulesTitle: 'Importante',
    rules: [
      'Participa hasta el miércoles 30 de diciembre a las 17:55 (hora de Río).',
      'Hay que completar los 4 pasos. Cada persona que traigas al grupo vale una oportunidad.',
      'Cada persona puede ganar solo una entrada.',
      'Deja la historia publicada hasta el resultado.',
      'El sorteo es al azar, entre quienes completaron los 4 pasos.',
      'Quienes ganen reciben la confirmación por WhatsApp.',
      'Esta promoción no está patrocinada, administrada ni asociada a Instagram.',
    ],
    buy: '¿Prefieres comprarla? Reserva tu lugar aquí',
  },
  fr: {
    seoTitle: 'Tirage au sort de billets : rencontre de célibataires à Ipanema | Carioca Coastal Club',
    seoDescription: 'Suivez-nous, partagez le flyer en story et invitez une personne dans le groupe pour participer. Résultat le mercredi 30 décembre à 17 h 55.',
    title: 'Tirage au sort de billets',
    intro: 'Suivez les 4 étapes et tentez de gagner un billet gratuit pour la rencontre de célibataires du Nouvel An. Dans la limite des billets disponibles.',
    eventInfo: '31 décembre, à partir de 9 h · Posto 9, Ipanema',
    winners: 'Résultat : mercredi 30 décembre à 17 h 55',
    closed: { title: 'Les participations sont closes', body: 'Les gagnants reçoivent un message sur WhatsApp. Pas gagné ? Vous pouvez encore acheter un billet.' },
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
      title: 'Invitez des amis dans le groupe',
      body: 'Chaque personne qui rejoint le groupe WhatsApp grâce à vous vous donne une chance au tirage. Invitez-en au moins une.',
      button: 'Envoyer l’invitation',
      message: 'Viens avec moi à la rencontre de célibataires du Nouvel An ! 31 décembre, 9 h, Posto 9, Ipanema. Rejoins le groupe : GROUP',
    },
    claim: {
      title: 'Confirmez votre participation',
      body: 'Remplissez les informations et envoyez-nous le message sur WhatsApp.',
      instagram: 'Votre nom d’utilisateur Instagram',
      friend: 'Noms des personnes qui ont rejoint le groupe',
      button: 'Participer sur WhatsApp',
      attach: 'Après le message, envoyez aussi la capture de votre story dans la conversation.',
      message: 'Bonjour ! Je voudrais participer au tirage au sort de billets pour la rencontre de célibataires du Nouvel An.\n\nMon Instagram : USER\nPersonnes invitées : FRIEND\n\nJ’envoie la capture de ma story ici 👇',
    },
    rulesTitle: 'À savoir',
    rules: [
      'Participez jusqu’au mercredi 30 décembre à 17 h 55 (heure de Rio).',
      'Les 4 étapes sont obligatoires. Chaque personne que vous amenez dans le groupe compte pour une chance.',
      'Chaque personne ne peut gagner qu’un seul billet.',
      'Laissez la story en ligne jusqu’au résultat.',
      'Le tirage est aléatoire, parmi les personnes qui ont suivi les 4 étapes.',
      'Les gagnants reçoivent leur confirmation sur WhatsApp.',
      'Cette promotion n’est ni sponsorisée, ni gérée par Instagram, ni associée à Instagram.',
    ],
    buy: 'Vous préférez acheter ? Réservez votre place ici',
  },
};
