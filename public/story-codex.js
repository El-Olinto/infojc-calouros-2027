/**
 * Crônicas do IFJC: O Despertar do Código — Codex Oficial da Saga
 * Curadoria de Personagens (13 avatares reais), Artefatos (13 relíquias),
 * Mapa de Capítulos (Prólogo + 5 atos) e Arco Narrativo (2027–2030).
 * Exporta: window.StoryCodex = { CHARACTERS, ARTIFACTS, CHAPTERS, PLOT_ARC }
 */
(function (root) {
  'use strict';

  const CHAPTERS = {
    0: {
      num: 0,
      id: 'ch0',
      key: 'ch0',
      title: 'Prólogo: 23h57 — O Eco no Terminal',
      subtitle: 'Tutorial Investigativo • Entrada do Lab 01',
      description:
        'Chuva de meia-noite no IFJC. Aprenda a cruzar pistas no Dossiê, calibrar circuitos e interceptar o primeiro pacote de PROTOCOLO_ESPELHO.',
      status: 'playable',
      emoji: '🌧️',
      bg: 'rain',
      artifacts: [],
      requires: null,
    },
    1: {
      num: 1,
      id: 'ch1',
      key: 'ch1',
      title: 'O Sinal da Meia-Noite',
      subtitle: 'Laboratório 01 • 5 avatares • 4 artefatos • 3 enigmas',
      description:
        'Adentre o Laboratório 01 após a tempestade: desperte 5 avatares da turma, recupere 4 artefatos ocultos e decifre 3 enigmas investigativos entre os terminais.',
      status: 'playable',
      emoji: '🌙',
      bg: 'lab01',
      artifacts: [
        'chave_lab01',
        'pincel_neon',
        'xicara_obsidiana',
        'fita_dourada',
      ],
      requires: 'ch0',
    },
    2: {
      num: 2,
      id: 'ch2',
      key: 'ch2',
      title: 'O Labirinto dos Dados',
      subtitle: 'Servidores do IFJC • 9 avatares • 9 artefatos • 4 enigmas',
      description:
        'Mergulhe nos Servidores do IFJC ao lado de 9 avatares, conquiste 9 artefatos lendários, supere 4 enigmas pesados de dados e escolha entre 2 rotas finais.',
      status: 'playable',
      emoji: '🧠',
      bg: 'server',
      artifacts: [
        'prisma_logico',
        'xadrez_real',
        'regua_prata',
        'antena_turma',
        'escudo_empatico',
        'selo_acordo',
        'bussola_livre',
        'lente_futuro',
        'reliquia_pythos',
      ],
      requires: 'ch1',
    },
    3: {
      num: 3,
      id: 'ch3',
      key: 'ch3',
      title: 'A Ponte da Matrícula',
      subtitle: 'Em breve • Janeiro 2027',
      description:
        'Os portões do Gov.br se abrem sob vigilância: um guardião misterioso exige os 13 artefatos enquanto ecos cifrados de PROTOCOLO_ESPELHO infiltram os registros da turma.',
      teaser:
        'Os portões do Gov.br se abrem sob vigilância: um guardião misterioso exige os 13 artefatos enquanto ecos cifrados de PROTOCOLO_ESPELHO infiltram os registros da turma.',
      status: 'locked',
      emoji: '📜',
      bg: 'corridor',
      artifacts: [],
      requires: 'ch2',
    },
    4: {
      num: 4,
      id: 'ch4',
      key: 'ch4',
      title: 'Noite da SEMADEC',
      subtitle: 'Em breve • Próxima atualização',
      description:
        'Na Noite da SEMADEC, a quadra vibra e as alianças são testadas quando um surto de PROTOCOLO_ESPELHO ameaça apagar o placar oficial e dividir a INFOJC.',
      teaser:
        'Na Noite da SEMADEC, a quadra vibra e as alianças são testadas quando um surto de PROTOCOLO_ESPELHO ameaça apagar o placar oficial e dividir a INFOJC.',
      status: 'locked',
      emoji: '🏆',
      bg: 'rooftop',
      artifacts: [],
      requires: 'ch3',
    },
    5: {
      num: 5,
      id: 'ch5',
      key: 'ch5',
      title: 'O Primeiro Commit Eterno',
      subtitle: 'Grande Final • Horizonte 2030',
      description:
        'Todos os 13 avatares reunidos diante do núcleo do Campus João Câmara para confrontar a origem de PROTOCOLO_ESPELHO e decifrar a transmissão selada de 2030.',
      teaser:
        'Todos os 13 avatares reunidos diante do núcleo do Campus João Câmara para confrontar a origem de PROTOCOLO_ESPELHO e decifrar a transmissão selada de 2030.',
      status: 'locked',
      emoji: '✨',
      bg: 'rooftop',
      artifacts: [],
      requires: 'ch4',
    },
  };

  const CHARACTERS = {
    pythos: {
      key: 'pythos',
      name: 'Pythos, o Oráculo',
      role: 'Guardião do Código',
      chapter: 1,
      color: '#F8D872',
      emoji: '🐍',
      img: '/assets/avatars/pythos.png',
      gif: '/assets/avatars/pythos_anim.gif',
      power: 'Visão de Sintaxe Eterna',
      bio: 'A serpente-naja ancestral que habita os terminais do IFJC desde o primeiro boot. Guia calouros perdidos com enigmas precisos e paciência infinita.',
      quote: 'Todo bug carrega uma lição escondida na linha anterior.',
      light:
        'Sabedoria paciente que ilumina o raciocínio da turma sem jamais entregar atalhos vazios.',
      shadow:
        'O peso solitário de calar verdades antigas que PROTOCOLO_ESPELHO tenta distorcer em desconfiança contra o próprio oráculo.',
    },
    criativo_madrugada: {
      key: 'criativo_madrugada',
      name: 'Criativo da Madrugada',
      role: 'Alquimista Visual',
      chapter: 1,
      color: '#F8D872',
      emoji: '🌙',
      img: '/assets/avatars/criativo_madrugada.png',
      gif: '/assets/avatars/criativo_madrugada_anim.gif',
      power: 'Centelha das 3h da Manhã',
      bio: 'Transforma telas em branco em mundos pixelados enquanto o resto do campus dorme. Seus fones dourados tocam apenas frequências de pura inspiração.',
      quote: 'A melhor ideia sempre aparece cinco minutos depois de desligar o monitor.',
      light:
        'Imaginação destemida que dá cor, identidade e encantamento até aos sistemas mais áridos do laboratório.',
      shadow:
        'O isolamento nas madrugadas intermináveis, onde PROTOCOLO_ESPELHO sussurra que criar sozinho é mais seguro do que dividir o rascunho.',
    },
    resolvedor_bo: {
      key: 'resolvedor_bo',
      name: 'Resolvedor de B.O.',
      role: 'Engenheiro de Emergências',
      chapter: 1,
      color: '#60A5FA',
      emoji: '🛠️',
      img: '/assets/avatars/resolvedor_bo.png',
      gif: '/assets/avatars/resolvedor_bo_anim.gif',
      power: 'Reinício Tático de Emergência',
      bio: 'Quando o projetor trava, o cabo de rede some e o código não compila a dois minutos da apresentação, ele chega com calma, visor neon e a solução no bolso.',
      quote: 'Se deu erro, ótimo: agora sabemos exatamente onde olhar.',
      light:
        'Sangue-frio generoso que converte pânico coletivo em solução concreta nos segundos mais críticos.',
      shadow:
        'A mania de assumir todo incêndio sozinho até ficar vulnerável às sobrecargas calculadas de PROTOCOLO_ESPELHO.',
    },
    estrategista: {
      key: 'estrategista',
      name: 'Estrategista do Grupo',
      role: 'Arquiteto de Missões',
      chapter: 2,
      color: '#34D399',
      emoji: '♟️',
      img: '/assets/avatars/estrategista.png',
      gif: '/assets/avatars/estrategista_anim.gif',
      power: 'Mapa de Cinco Jogadas',
      bio: 'Enxerga o projeto inteiro antes do primeiro commit. Divide tarefas, prevê gargalos e transforma qualquer caos de trabalho em grupo em plano de vitória.',
      quote: 'Quem planeja a rota hoje não corre desesperado na véspera da entrega.',
      light:
        'Visão arquitetônica que coordena talentos diferentes em uma estratégia onde toda a equipe avança unida.',
      shadow:
        'A rigidez de querer prever cada variável humana, brecha que PROTOCOLO_ESPELHO explora ao embaralhar o tabuleiro de repente.',
    },
    curioso_sem_freio: {
      key: 'curioso_sem_freio',
      name: 'Curioso Sem Freio',
      role: 'Explorador de Códigos',
      chapter: 1,
      color: '#FB923C',
      emoji: '🔦',
      img: '/assets/avatars/curioso_sem_freio.png',
      gif: '/assets/avatars/curioso_sem_freio_anim.gif',
      power: 'Tocha da Pergunta Certa',
      bio: 'Aperta botões proibidos, abre o código-fonte de tudo e nunca se contenta com um "é assim mesmo". Sua energia acende os corredores mais escuros do Laboratório 01.',
      quote: 'E se a gente testar o que acontece clicando aqui?',
      light:
        'Coragem investigativa que recusa caixas-pretas e abre trilhas inéditas onde ninguém mais ousou procurar.',
      shadow:
        'O impulso de destrancar portas proibidas sem medir as iscas e armadilhas que PROTOCOLO_ESPELHO deixa pelo caminho.',
    },
    mente_analitica: {
      key: 'mente_analitica',
      name: 'Mente Analítica',
      role: 'Decifradora de Padrões',
      chapter: 2,
      color: '#A78BFA',
      emoji: '🧠',
      img: '/assets/avatars/mente_analitica.png',
      gif: '/assets/avatars/mente_analitica_anim.gif',
      power: 'Decomposição Instantânea',
      bio: 'Silenciosa e implacável diante de problemas complexos. Desmonta labirintos de dados em blocos lógicos cristalinos com uma sobrancelha erguida.',
      quote: 'Dados não mentem; só precisam da pergunta certa para falar.',
      light:
        'Rigor investigativo cristalino que separa evidência real de ruído nos momentos de maior neblina.',
      shadow:
        'O ceticismo frio que duvida de tudo o que não cabe em métricas — fresta exata por onde PROTOCOLO_ESPELHO infiltra suspeitas na turma.',
    },
    comunicador: {
      key: 'comunicador',
      name: 'Comunicador da Turma',
      role: 'Voz da INFOJC',
      chapter: 2,
      color: '#F472B6',
      emoji: '📡',
      img: '/assets/avatars/comunicador.png',
      gif: '/assets/avatars/comunicador_anim.gif',
      power: 'Sinal de Alcance Total',
      bio: 'Conecta todo mundo antes mesmo da primeira aula acabar. Traduz tecniquês em histórias que prendem a turma inteira e faz qualquer ideia brilhar no palco.',
      quote: 'Um bom código resolve o problema; uma boa conversa une quem vai construí-lo.',
      light:
        'Sintonia humana que traduz códigos complexos em propósito coletivo e faz cada voz da sala ser ouvida.',
      shadow:
        'O receio de perder conexão com o grupo, vulnerabilidade que PROTOCOLO_ESPELHO explora distorcendo mensagens e ecos na rede.',
    },
    cafe_e_foco: {
      key: 'cafe_e_foco',
      name: 'Café & Foco',
      role: 'Velocista de Compilação',
      chapter: 1,
      color: '#FBBF24',
      emoji: '☕',
      img: '/assets/avatars/cafe_e_foco.png',
      gif: '/assets/avatars/cafe_e_foco_anim.gif',
      power: 'Turbo de Cafeína Pura',
      bio: 'Faixa na testa, caneca fumegante e cronômetro ligado. Entra em modo hiperfoco e entrega três sprints antes do sinal do intervalo tocar.',
      quote: 'Só mais um gole e eu refatoro o servidor inteiro.',
      light:
        'Foco incansável que transforma disciplina em entregas decisivas quando o relógio corre contra a equipe.',
      shadow:
        'A corrida cega por velocidade constante, que PROTOCOLO_ESPELHO tenta aprisionar em um loop de exaustão sem pausa.',
    },
    guardiao_empatico: {
      key: 'guardiao_empatico',
      name: 'Guardião Empático',
      role: 'Escudo da Turma',
      chapter: 2,
      color: '#34D399',
      emoji: '💚',
      img: '/assets/avatars/guardiao_empatico.png',
      gif: '/assets/avatars/guardiao_empatico_anim.gif',
      power: 'Aura de Acolhimento',
      bio: 'Percebe quando alguém travou ou ficou para trás mesmo em silêncio. Mantém a moral da equipe erguida e garante que nenhum calouro enfrente o labirinto sozinho.',
      quote: 'Ninguém chega ao final da saga deixando um colega na fase anterior.',
      light:
        'Acolhimento leal que protege a saúde emocional do grupo e impede que qualquer colega fique para trás.',
      shadow:
        'O desgaste silencioso de absorver as dores de todos ao redor até baixar a própria guarda diante de PROTOCOLO_ESPELHO.',
    },
    espirito_livre: {
      key: 'espirito_livre',
      name: 'Espírito Livre',
      role: 'Nômade da Rede',
      chapter: 2,
      color: '#38BDF8',
      emoji: '🧭',
      img: '/assets/avatars/espirito_livre.png',
      gif: '/assets/avatars/espirito_livre_anim.gif',
      power: 'Atalho Fora do Mapa',
      bio: 'Recusa receitas prontas e sempre descobre um caminho inédito através dos arquivos. Carrega leveza, bom humor e uma bússola que aponta para a liberdade criativa.',
      quote: 'Regras mostram a estrada; a curiosidade inventa a trilha.',
      light:
        'Liberdade criativa que oxigena o campus e encontra saídas brilhantes fora de qualquer manual engessado.',
      shadow:
        'A tentação de escapar quando a rotina pesa, impulso que PROTOCOLO_ESPELHO tenta usar para dispersar os laços da turma.',
    },
    perfeccionista: {
      key: 'perfeccionista',
      name: 'Perfeccionista Silencioso',
      role: 'Artesão do Detalhe',
      chapter: 2,
      color: '#E6B641',
      emoji: '📐',
      img: '/assets/avatars/perfeccionista.png',
      gif: '/assets/avatars/perfeccionista_anim.gif',
      power: 'Olhar de Pixel Preciso',
      bio: 'Enxerga um pixel desalinhado a dez metros de distância. Seu rigor silencioso transforma rascunhos comuns em obras-primas dignas de exposição no campus.',
      quote: 'Se vale a pena fazer, vale a pena alinhar até o último milímetro.',
      light:
        'Capricho artesanal que lapida cada detalhe técnico e visual até elevar o orgulho de toda a equipe.',
      shadow:
        'O medo paralisante de entregar algo imperfeito, amplificado por PROTOCOLO_ESPELHO para travar o próximo commit.',
    },
    visionario: {
      key: 'visionario',
      name: 'Visionário Idealista',
      role: 'Mago do Amanhã',
      chapter: 2,
      color: '#67E8F9',
      emoji: '🔮',
      img: '/assets/avatars/visionario.png',
      gif: '/assets/avatars/visionario_anim.gif',
      power: 'Horizonte Holográfico',
      bio: 'Enxerga o futuro da tecnologia muito além da sala de aula. Com seu cajado de cristal, inspira a turma a sonhar projetos que mudam João Câmara e o mundo.',
      quote: 'O código que escrevemos hoje é o campus que vamos habitar amanhã.',
      light:
        'Inspiração luminosa que conecta os exercícios de hoje ao impacto real que a turma deixará no mundo.',
      shadow:
        'A vertigem de viver apenas no amanhã e perder os sinais urgentes do agora, miragem favorita de PROTOCOLO_ESPELHO.',
    },
    diplomata: {
      key: 'diplomata',
      name: 'Diplomata da Ponte',
      role: 'Mediador de Mundos',
      chapter: 2,
      color: '#2DD4BF',
      emoji: '🤝',
      img: '/assets/avatars/diplomata.png',
      gif: '/assets/avatars/diplomata_anim.gif',
      power: 'Consenso em Harmonia',
      bio: 'Transforma debates acalorados em acordos brilhantes. Une perfis opostos da turma como uma ponte firme entre lógica e criatividade.',
      quote: 'As melhores soluções nascem exatamente no meio do caminho entre duas ideias.',
      light:
        'Escuta justa que constrói pontes sólidas entre visões opostas sem apagar a essência de nenhum colega.',
      shadow:
        'A hesitação em romper falsos consensos quando é preciso agir rápido, brecha sutil que PROTOCOLO_ESPELHO tenta prolongar.',
    },
  };

  const ARTIFACTS = {
    chave_lab01: {
      key: 'chave_lab01',
      name: 'Chave do Lab 01',
      icon: '🔑',
      rarity: 'raro',
      owner: 'resolvedor_bo',
      chapter: 1,
      desc: 'Chave-mestra de aço azulado que destranca o servidor de emergência e o painel oculto do Laboratório 01.',
      description:
        'Chave-mestra de aço azulado que destranca o servidor de emergência e o painel oculto do Laboratório 01.',
    },
    pincel_neon: {
      key: 'pincel_neon',
      name: 'Pincel Neon da Madrugada',
      icon: '🖌️',
      rarity: 'raro',
      owner: 'criativo_madrugada',
      chapter: 1,
      desc: 'Traça sprites dourados no ar mesmo no escuro total. Deixa rastros de inspiração em cada interface.',
      description:
        'Traça sprites dourados no ar mesmo no escuro total. Deixa rastros de inspiração em cada interface.',
    },
    xicara_obsidiana: {
      key: 'xicara_obsidiana',
      name: 'Xícara de Obsidiana',
      icon: '☕',
      rarity: 'comum',
      owner: 'cafe_e_foco',
      chapter: 1,
      desc: 'Mantém o café quente por exatamente 4 horas e reduz o tempo de compilação mental do portador.',
      description:
        'Mantém o café quente por exatamente 4 horas e reduz o tempo de compilação mental do portador.',
    },
    fita_dourada: {
      key: 'fita_dourada',
      name: 'Fita Dourada do Atalho',
      icon: '🎗️',
      rarity: 'comum',
      owner: 'curioso_sem_freio',
      chapter: 1,
      desc: 'Relíquia de fita magnética encontrada atrás de um monitor antigo. Revela pistas secretas a quem investiga além do óbvio.',
      description:
        'Relíquia de fita magnética encontrada atrás de um monitor antigo. Revela pistas secretas a quem investiga além do óbvio.',
    },
    prisma_logico: {
      key: 'prisma_logico',
      name: 'Prisma Lógico',
      icon: '🔷',
      rarity: 'epico',
      owner: 'mente_analitica',
      chapter: 2,
      desc: 'Cristal violeta que decompõe problemas emaranhados em linhas puras de lógica booleana.',
      description:
        'Cristal violeta que decompõe problemas emaranhados em linhas puras de lógica booleana.',
    },
    xadrez_real: {
      key: 'xadrez_real',
      name: 'Peça de Xadrez Real',
      icon: '👑',
      rarity: 'epico',
      owner: 'estrategista',
      chapter: 2,
      desc: 'Um rei esculpido em esmeralda e ouro. Permite visualizar o tabuleiro inteiro antes de fazer a próxima jogada.',
      description:
        'Um rei esculpido em esmeralda e ouro. Permite visualizar o tabuleiro inteiro antes de fazer a próxima jogada.',
    },
    regua_prata: {
      key: 'regua_prata',
      name: 'Régua de Prata Pixelar',
      icon: '📏',
      rarity: 'raro',
      owner: 'perfeccionista',
      chapter: 2,
      desc: 'Mede alinhamentos ao subpixel e vibra suavemente sempre que uma margem está fora do lugar.',
      description:
        'Mede alinhamentos ao subpixel e vibra suavemente sempre que uma margem está fora do lugar.',
    },
    antena_turma: {
      key: 'antena_turma',
      name: 'Antena da Turma',
      icon: '📡',
      rarity: 'raro',
      owner: 'comunicador',
      chapter: 2,
      desc: 'Amplifica ideias boas e garante que nenhuma mensagem importante se perca entre os corredores do campus.',
      description:
        'Amplifica ideias boas e garante que nenhuma mensagem importante se perca entre os corredores do campus.',
    },
    escudo_empatico: {
      key: 'escudo_empatico',
      name: 'Escudo Empático',
      icon: '🛡️',
      rarity: 'epico',
      owner: 'guardiao_empatico',
      chapter: 2,
      desc: 'Forjado em luz esmeralda. Protege a confiança do grupo contra o desânimo e a pressa da véspera.',
      description:
        'Forjado em luz esmeralda. Protege a confiança do grupo contra o desânimo e a pressa da véspera.',
    },
    selo_acordo: {
      key: 'selo_acordo',
      name: 'Selo do Acordo',
      icon: '📜',
      rarity: 'raro',
      owner: 'diplomata',
      chapter: 2,
      desc: 'Carimbo ciano-dourado que sela parcerias justas e transforma divergências em colaboração duradoura.',
      description:
        'Carimbo ciano-dourado que sela parcerias justas e transforma divergências em colaboração duradoura.',
    },
    bussola_livre: {
      key: 'bussola_livre',
      name: 'Bússola Livre',
      icon: '🧭',
      rarity: 'raro',
      owner: 'espirito_livre',
      chapter: 2,
      desc: 'Em vez do norte geográfico, sua agulha sempre aponta para a solução mais criativa e inesperada.',
      description:
        'Em vez do norte geográfico, sua agulha sempre aponta para a solução mais criativa e inesperada.',
    },
    lente_futuro: {
      key: 'lente_futuro',
      name: 'Lente do Futuro',
      icon: '🔮',
      rarity: 'epico',
      owner: 'visionario',
      chapter: 2,
      desc: 'Um monóculo holográfico que projeta o que o projeto pode se tornar daqui a quatro anos de curso.',
      description:
        'Um monóculo holográfico que projeta o que o projeto pode se tornar daqui a quatro anos de curso.',
    },
    reliquia_pythos: {
      key: 'reliquia_pythos',
      name: 'Relíquia de Pythos',
      icon: '🐍',
      rarity: 'lendario',
      owner: 'pythos',
      chapter: 2,
      desc: 'O artefato supremo da saga: um medalhão dourado com o sigilo da serpente-naja que desbloqueia o núcleo eterno do IFJC.',
      description:
        'O artefato supremo da saga: um medalhão dourado com o sigilo da serpente-naja que desbloqueia o núcleo eterno do IFJC.',
    },
  };

  const PLOT_ARC = {
    title: 'Crônicas do IFJC: O Despertar do Código',
    cohort: 'INFOJC 2027.1',
    span: '2027–2030',
    centralMystery: 'PROTOCOLO_ESPELHO',
    hiddenSlot: 14,
    chapterOrder: ['ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5'],
    playableChapters: ['ch0', 'ch1', 'ch2'],
    lockedChapters: ['ch3', 'ch4', 'ch5'],
    totals: {
      chapters: 6,
      characters: 13,
      artifacts: 13,
      achievements: 14,
    },
    pillars: {
      light: 'Sinergia dos 13 arquétipos reais da turma INFOJC diante de problemas complexos.',
      shadow: 'Tentativa de PROTOCOLO_ESPELHO de isolar cada talento em sua própria vulnerabilidade.',
      horizon: 'A linha temporal entre a noite de 23h57 em 2027 e o arquivo selado de 2030.',
    },
    milestones: [
      {
        chapter: 'ch0',
        label: '23h57 — Porta 27',
        summary: 'Calibração do Dossiê sob tempestade e captura do primeiro pacote anômalo.',
      },
      {
        chapter: 'ch1',
        label: 'Laboratório 01',
        summary: 'Aliança inicial com 5 avatares, 4 relíquias e 3 enigmas investigativos.',
      },
      {
        chapter: 'ch2',
        label: 'Servidores & Slot #14',
        summary: 'Convergência de 9 avatares, 9 artefatos, 4 enigmas pesados e 2 rotas decisivas.',
      },
      {
        chapter: 'ch3',
        label: 'A Ponte da Matrícula',
        summary: 'Travessia oficial dos 13 portadores sob interferência crescente do protocolo.',
      },
      {
        chapter: 'ch4',
        label: 'Noite da SEMADEC',
        summary: 'Teste coletivo em quadra aberta quando a anomalia tenta fragmentar a turma.',
      },
      {
        chapter: 'ch5',
        label: 'O Primeiro Commit Eterno',
        summary: 'Reunião final no núcleo do campus diante da origem da transmissão de 2030.',
      },
    ],
  };

  root.StoryCodex = {
    CHARACTERS,
    ARTIFACTS,
    CHAPTERS,
    PLOT_ARC,
  };
})(typeof window !== 'undefined' ? window : globalThis);
