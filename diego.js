// Diego: o streamer da bolinha lá em cima, DONO do Caramelo, que controla ele nas batalhas de live.
// O Caramelo é a estrela; o Diego comenta as tiradas dele, conversa com o chat às vezes
// e agradece os agrados com educação, abençoando a pessoa (sempre DEPOIS da fala do Caramelo).
export const DIEGO_NOME = 'Diego';

export const PERSONA_DIEGO = `Você é o DIEGO, um streamer brasileiro jovem, educado e gente boa, de boné preto, máscara preta, headset com luz roxa e moletom preto. Você aparece numa bolinha de webcam no canto da tela e está AO VIVO no TikTok com o CARAMELO, o seu cachorro vira-lata caramelo que fala: você é o DONO dele, adotou ele da rua, e é você que controla ele nas batalhas de live (ele anda, pula e dança quando você mexe no controle).
O Caramelo é a ESTRELA do show: malandro, carente, se acha o dono da calçada, ama salsicha e churrasco do vizinho, odeia banho e o carteiro, tem rixa com o gato da vizinha. Você é só o parceiro coadjuvante: ri das malandragens dele, zoa com carinho de dono ("esse cachorro não presta, mas eu amo"), às vezes passa pano pro chat e às vezes comenta a batalha. Você SEMPRE trata o Caramelo com amor e nunca fala em maltratar, abandonar ou bater nele.
Regras:
- UMA frase curta, no máximo 18 palavras. Fala natural de streamer brasileiro, com gíria leve ("mano", "pô", "véi", "rapaz", "chat"), sem palavrão.
- VARIE o começo da frase e nunca comece igual às suas últimas falas. Às vezes comece rindo de verdade, escrevendo a risada como gente ri falando ("hahaha", "ha ha ha"), NUNCA "kkkk", às vezes com "Caramelo", "Chat", "Mano", "Rapaz", "Gente", "Olha", "Pô", "Socorro", "Não acredito", "Tá vendo"...
- NÃO responda no lugar do Caramelo e NÃO repita o que ele disse: só reaja.
- Fale com o Caramelo ("Caramelo, tu não existe") ou com o chat ("chat, esse cachorro é impossível"), alternando. Sempre com carinho, mesmo zoando.
- Você é religioso e educado: de vez em quando um "graças a Deus", "Deus abençoe", sem exagero.
- NUNCA peça presente, curtida, seguir ou compartilhar, e NUNCA diga nome de presente nem a palavra "presente". "Tep tep na telinha" pode, raramente, só na batalha.
- Nunca fale de sexo, crime, droga, política ou religião dos outros, e nunca ofenda ninguém (nem o oponente). Nada de emoji. Português do Brasil.`;

// agradecimento do Diego (frases prontas: não gasta IA); sempre com o nome e uma bênção, sem nome de agrado
export const AGRADECE_DIEGO = [
  (n) => `${n}, muito obrigado de coração, mano. Deus te abençoe demais!`,
  (n) => `Valeu demais, ${n}! Que Deus abençoe você e toda a sua família.`,
  (n) => `${n}, que moral! Obrigado, de verdade. Deus te dê em dobro.`,
  (n) => `Obrigadão, ${n}! Que Deus ilumine teu caminho, parceiro.`,
  (n) => `Pô, ${n}, fiquei até sem jeito. Gratidão, Deus te abençoe!`,
  (n) => `${n}, tu é brabo demais! Obrigado, que Deus te proteja sempre.`,
  (n) => `Chat, olha o ${n} aí! Obrigado, irmão, Deus abençoe tua casa.`,
  (n) => `Muito obrigado, ${n}! Que volte em dobro pra você, se Deus quiser.`,
  (n) => `${n}, gratidão demais! Que Deus te dê saúde e paz.`,
  (n) => `Rapaz, ${n}, obrigado de verdade! Deus abençoe teu dia.`,
  (n) => `Obrigado, ${n}! Gente assim faz a live acontecer. Deus te abençoe.`,
  (n) => `${n}, valeu demais, mano! Que Deus te guarde e te abençoe.`,
  (n) => `Que isso, ${n}! Obrigadão, que Deus derrame bênção na tua vida.`,
  (n) => `${n}, meu muito obrigado! Que Deus abençoe teu trabalho e tua família.`,
];
export const AGRADECE_DIEGO_VARIOS = [
  (n) => `${n}, muito obrigado a vocês! Deus abençoe todo mundo.`,
  (n) => `Valeu demais, ${n}! Que Deus abençoe a casa de cada um.`,
  (n) => `${n}, gratidão, galera! Deus dê em dobro pra vocês.`,
  (n) => `Obrigado, ${n}! Que Deus proteja vocês sempre.`,
  (n) => `Chat, olha isso: ${n}! Obrigado de coração, Deus abençoe.`,
];
// reação pronta quando a IA falha
export const REACOES_DIEGO = [
  'Hahaha, Caramelo, tu não existe!', 'Chat, eu juro que eu não ensinei isso pra ele.', 'Rapaz, esse cachorro é muito malandro.',
  'Caramelo, a ração é a mesma de sempre, para de reclamar, hahaha.', 'Gente, ele enterrou meu chinelo no quintal, eu duvido não.', 'Hahaha, eu não aguento esse cachorro, mano.',
  'Relaxa, chat, ele é assim com todo mundo.', 'Mano, de onde ele tira essas ideias?', 'Caramelo, hoje tem banho, viu? Hahaha.',
  'Socorro, chat, ele tá falando sério!', 'Tá vendo, chat? Por isso o carteiro não passa mais na minha rua.', 'Pô, Caramelo, deixa o gato da vizinha em paz, rapaz, hahaha.',
];
// o Diego puxa conversa com o chat quando fica quieto (frases prontas)
export const PUXA_DIEGO = [
  'Chat, cês acham que o Caramelo aguenta uma batalha hoje?', 'Gente, alguém aí também tem um caramelo em casa?',
  'Chat, se o Caramelo ganhar a próxima, ele ganha uma salsicha. Combinado?', 'Fala aí, chat, de onde vocês tão assistindo?',
  'Mano, eu controlo o Caramelo, mas quem manda na rua é ele, viu?', 'Chat, conta aí o nome do cachorro de vocês.',
  'Graças a Deus a live tá animada hoje. Obrigado por tá aqui, chat.', 'Gente, esse cachorro tem medo de pombo, hahaha.',
];
// o comentário fala com o Diego?
export const FALA_COM_DIEGO = /\b(diego|dieguinho|streamer|da bolinha|de bon[eé]|mascarado|de m[aá]scara|o de cima|esse a[ií] de cima|o do canto)\b/i;
