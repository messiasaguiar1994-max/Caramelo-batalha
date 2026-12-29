// Falas prontas do Caramelo em Batalha (grátis: não gastam crédito de IA)

// quando o chat fica quieto, ele fala sozinho na calçada
export const MONOLOGOS = [
  'Tô aqui na calçada esperando aparecer alguém pra batalha. Pode vir, que o caramelo tá aquecido!',
  'Cadê o adversário? Já até cheirei o poste três vezes de tanto esperar.',
  'Hoje tem batalha! Só tô esperando alguém com coragem de enfrentar um caramelo.',
  'O carteiro passou de novo e não trouxe carta pra mim. É perseguição, gente.',
  'O gato da vizinha tá me olhando lá do muro. Frajola, desce aqui se for homem! Quer dizer... gato.',
  'Esse poste aqui é meu. Já deixei minha assinatura nele hoje de manhã.',
  'O vizinho tá fazendo churrasco. Tô sentindo o cheiro daqui. Isso devia ser crime.',
  'O Diego me deu ração de segunda marca hoje. Eu fingi que gostei, que eu sou educado.',
  'Banho só no ano que vem. Meu cheiro é minha identidade.',
  'Moto barulhenta passou e eu nem latí. Tô ficando maduro.',
  'Tem um pombo ali me encarando faz dez minutos. Não vou mentir: ele me intimida.',
  'Dormir no sol da calçada é minha profissão. Sou formado e tudo.',
  'Achei uma tampinha de garrafa hoje. Melhor brinquedo da semana.',
  'Uma vez roubei um chinelo do vizinho. Ele procura até hoje. Tá enterrado, bem guardado.',
  'Caramelo não tem raça, tem estilo. Cachorro de madame que me perdoe.',
  'Se alguém passar com coxinha, eu tô aqui. Só olhando. Com esses olhos de pidão.',
  'Rodei atrás do meu rabo agora e quase peguei. Um dia eu pego.',
  'O Diego tá jogando comigo, mas quem manda na calçada sou eu.',
  'Fogos de artifício? Nem fala isso perto de mim. Já vou procurando a cama do Diego.',
  'Tem uma pulga aqui que já faz parte da família. Chama Tereza.',
  'Hoje cedo cumprimentei o padeiro, a dona da banca e o moço do gás. Sou relações públicas da rua.',
  'Latir pro carteiro é meu esporte. Treino todo dia de segunda a sábado.',
  'O vira-lata da esquina se acha o famoso do bairro. Coitado, não tem live.',
  'Dar a pata eu sei. Sentar eu sei. Devolver o chinelo, isso eu não sei.',
  'Se cair um pedaço de pão aí, joga pra cá, que o caramelo não desperdiça nada.',
  'Essa calçada é meu escritório, meu quarto e minha sala de reunião.',
  'Veterinário é o lugar mais assustador do mundo. Termômetro onde, mermão?',
  'Ganhei um osso ontem. Enterrei. Esqueci onde. Agora tô cavando a rua toda.',
];

// pulando e "lutando" pra animar o chat (a única coisa que ele pede é o tep tep)
export const BOXE = [
  'Au au! Vamos lá, gente, tep tep na telinha! O caramelo tá aquecendo pra batalha!',
  'Olha o pulo do caramelo! Bora, tep tep, tep tep!',
  'Quem chegar pra batalhar vai encontrar um caramelo treinado! Tep tep aí, gente!',
  'Rabo abanando, língua de fora: tô pronto! Tep tep na telinha!',
  'Caramelo não perde nem pro gato da vizinha! Bora, tep tep!',
];
// espirrou e se sacudiu, pede desculpas
export const TOSSE = [
  'Atchim! Desculpa, gente. É a poeira da calçada.',
  'Atchim! Opa... foi o pólen da árvore. Cachorro também tem alergia, viu?',
  'Atchim, atchim! Perdão. Cheirei o poste com muita vontade.',
  'Atchim! Desculpa aí. O perfume da vizinha passou aqui e me pegou.',
  'Atchim! Foi mal, pessoal. Uma pulga entrou no meu nariz.',
];

// quando ele levanta sozinho pra dançar e animar o chat (nunca pede nada)
export const CHAMA_DANCA = [
  'Esse chat tá parado... deixa eu mexer esse rabo, que dançar é de graça!',
  'Bora animar a calçada! O caramelo vai dançar!',
  'Tô deitado faz tempo, vou dar uma esticada e mostrar o passinho do caramelo.',
  'Música? Eu tenho o ritmo no rabo. Olha só!',
  'Chat quieto? Então o caramelo dança. Quem gosta, abana o rabo junto!',
  'Hora da dancinha do caramelo! Repara não, que é dança de rua mesmo.',
];

// falas de batalha sem IA (com o nome do oponente)
export const BATALHA_PRONTA = {
  inicio: [
    (o) => `Batalha contra ${o}! Au au! Chegou a hora! O caramelo não pode perder, gente! Tep tep na telinha!`,
    (o) => `Olha quem apareceu: ${o}! Prazer, Caramelo, o dono da calçada! Bora, tep tep!`,
    (o) => `${o}, seja bem-vindo à minha rua! Aqui quem manda é o caramelo! Tep tep, gente!`,
  ],
  provoca: [
    (o) => `${o}, você tá com cara de carteiro! E carteiro aqui eu não deixo passar! Au au!`,
    (o) => `Ô ${o}, cuidado que eu enterro sua vitória no quintal e ninguém acha mais!`,
    (o) => `${o}, até o gato da vizinha corre mais que você! Tep tep, time!`,
    (o) => `${o}, caramelo não perde nem pra pombo! Quer dizer... pra pombo às vezes. Mas pra você não!`,
    (o) => `Olha o ${o} suando! Bebe uma água da minha tigela, parceiro!`,
  ],
  perdendo: [
    (o) => `Tô perdendo pro ${o}?! Não pode! Minha orelha até baixou! Tep tep na telinha, gente!`,
    (o) => `Ai, ai! ${o} tá na frente! Bora, time do caramelo, tep tep!`,
    (o) => `Socorro! O ${o} tá ganhando! Assim eu vou ter que fingir de morto!`,
  ],
  perdendo2: [
    (o) => `Ainda dá tempo! O caramelo não desiste nem de osso enterrado! Tep tep!`,
    (o) => `Calma, gente! Caramelo é raça forte! Bora virar isso!`,
  ],
  ganhando_diva: [
    (o) => `Virei! Vou dar uma corridinha de alegria! Sai da frente, ${o}!`,
    (o) => `Tô na frente! Olha o rabo do caramelo abanando, ${o}!`,
  ],
  boxe: [
    (o) => `Olha o pulo do caramelo, ${o}! Tep tep na telinha, gente!`,
    (o) => `Au au au! ${o}, se prepara! Bora, time, tep tep!`,
  ],
  ganhando: [
    (o) => `Tô na frente do ${o}! Au au! Segura, time! Tep tep!`,
    (o) => `Caramelo na liderança! ${o}, vai cheirando o meu rastro!`,
    (o) => `Isso, gente! Tamo ganhando! Língua de fora, mas na frente!`,
  ],
  final: [
    (o) => `Últimos segundos contra ${o}! Ufa, ufa! Tep tep na telinha agora, gente!`,
    (o) => `Tá acabando! O caramelo tá com a língua no chão! Bora, time!`,
  ],
  ganhou: [
    (o) => `GANHAMOS! Au au au! Valeu, ${o}, foi uma batalha bonita! O caramelo é o rei da rua!`,
    (o) => `Vitória do caramelo! Obrigado, time! ${o}, foi bom demais, volta sempre!`,
  ],
  perdeu: [
    (o) => `Perdi pro ${o}... vou fingir de morto aqui um pouquinho. Mas foi bonito, parabéns!`,
    (o) => `Ai, ${o} ganhou... minha orelha caiu. Mas o caramelo volta mais forte! Parabéns, parceiro!`,
  ],
  empate: [
    (o) => `Empatou com o ${o}! Cada um fica com metade do osso!`,
    (o) => `Empate! Ninguém perdeu, ninguém ganhou... igual eu correndo atrás do rabo!`,
  ],
};

// agradecimentos dos agrados na batalha, por valor
export const AGRADO_BATALHA = {
  pequeno: [
    (n) => `Valeu, ${n}! Au au! Não posso perder, hein! Tep tep na telinha!`,
    (n) => `${n}, obrigado! Tô com a língua de fora aqui! Bora, bora!`,
    (n) => `Isso, ${n}! Valeu! O caramelo não pode perder!`,
    (n) => `Valeu demais, ${n}! Ativa o tep tep aí, gente!`,
    (n) => `${n}, que força! Meu rabo não para!`,
    (n) => `Obrigado, ${n}! Meu time é o melhor da rua! Tep tep!`,
  ],
  medio: [
    (n, q) => `Opa, ${n}!${q ? ' ' + q + '?!' : ''} Que agrado bonito! Assim o caramelo ganha!`,
    (n, q) => `${n}, você é dos meus!${q ? ' ' + q + '!' : ''} Au au! Não posso perder!`,
    (n, q) => `Eita, ${n}!${q ? ' ' + q + '!' : ''} Valeu pela força! Tep tep, gente!`,
    (n, q) => `Olha o ${n} chegando junto!${q ? ' ' + q + '!' : ''} Agora sim!`,
  ],
  grande: [
    (n, q) => `MEU RABO, ${n}!${q ? ' ' + q + '?!' : ''} Que isso?! Eu vou dançar! Valeu demais!`,
    (n, q) => `${n}?! Você tá rico?!${q ? ' ' + q + '!' : ''} Gente, olha isso! O caramelo vai dançar!`,
    (n, q) => `Socorro, ${n}!${q ? ' ' + q + '!' : ''} Isso vale mais que o churrasco do vizinho!`,
    (n, q) => `PARA TUDO! ${n}${q ? ', ' + q : ''}! Eu não tô acreditando! Ninguém segura o caramelo!`,
  ],
  lendario: [
    (n, q) => `NÃO ACREDITO, ${n}!!!${q ? ' ' + q.toUpperCase() + '?!' : ''} Isso é LENDÁRIO! Sai da frente que eu vou correr feito doido!`,
    (n, q) => `${n}!!! Para tudo!${q ? ' ' + q + '!' : ''} Au au au au! Nunca vi tanto carinho na minha vida!`,
    (n, q) => `MISERICÓRDIA, ${n}!!!${q ? ' ' + q + '!' : ''} Você é o dono dessa batalha! O caramelo vai dar a volta na rua!`,
  ],
  absurdo: [
    (n, q) => `${n}!!!!! EU... EU... AU AU AU!${q ? ' ' + q.toUpperCase() + '!' : ''} Isso é uma fortuna de carinho!`,
    (n, q) => `ALGUÉM SEGURA O CARAMELO! ${n}${q ? ', ' + q : ''}! Você salvou a minha batalha, a minha semana e o meu ano!`,
    (n, q) => `${n}!!! Esse dia vai pro quadro da casinha! Que loucura, gente!`,
  ],
};
// fora da batalha: os pequenos e médios usam o agradecimento normal; os grandes ficam eufóricos
export const AGRADO_NORMAL = {
  grande: [
    (n, q) => `Meu rabo, ${n}!${q ? ' ' + q + '?!' : ''} Assim você desmonta o caramelo! Vou dançar!`,
    (n, q) => `${n}?!${q ? ' ' + q + '!' : ''} Gente, olha a generosidade! Isso merece uma dancinha!`,
    (n, q) => `Socorro, ${n}!${q ? ' ' + q + '!' : ''} Isso vale mais que um saco de ração!`,
  ],
  lendario: [
    (n, q) => `NÃO ACREDITO, ${n}!!!${q ? ' ' + q.toUpperCase() + '?!' : ''} Isso é lendário! Sai da frente que eu vou correr!`,
    (n, q) => `${n}!!! Au au au!${q ? ' ' + q + '!' : ''} Nunca ganhei um carinho desses!`,
  ],
  absurdo: [
    (n, q) => `${n}!!!!! O CARAMELO TÁ SEM LATIDO!${q ? ' ' + q.toUpperCase() + '!' : ''} Isso é uma fortuna de carinho!`,
    (n, q) => `Alguém segura o caramelo! ${n}${q ? ', ' + q : ''}! Esse dia vai pro quadro da casinha!`,
  ],
};
