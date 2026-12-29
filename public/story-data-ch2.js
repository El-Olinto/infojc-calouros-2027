/**
 * Crônicas do IFJC: O Despertar do Código
 * Capítulo 2: "O Labirinto dos Dados"
 *
 * Roteiro cyberpunk psicológico com 38 cenas cinematográficas,
 * 7 pistas de Dossiê Investigativo, 4 enigmas dedutivos validados no servidor,
 * 2 minigames táticos, os 9 artefatos do Ato 2 (alcançando 13/13 na saga)
 * e 2 finais filosóficos ramificados ('liberdade' vs 'futuro').
 */

window.StoryChapters = window.StoryChapters || {};

window.StoryChapters.ch2 = {
  id: 'ch2',
  number: 2,
  title: 'O Labirinto dos Dados',
  subtitle: 'Subsolo de Servidores do IFJC • O reflexo oculto da turma 2027.1',
  badge: 'CAPÍTULO 02 • JOGÁVEL',
  playable: true,
  comingSoon: false,
  bg: 'server',
  music: 'chapter2',
  startScene: 'ch2_01',
  description:
    'Sob o piso frio do Laboratório 01, uma galeria esquecida de servidores desperta às 01h17 da madrugada. Um processo fantasma espelha medos e virtudes dos oito arquétipos restantes da INFOJC 2027.1 — guardando no núcleo uma memória impossível datada de 2030.',
  nextChapter: {
    id: 'ch3',
    number: 3,
    title: 'A Ponte da Matrícula',
    teaser:
      'Os 13 artefatos ressoam diante dos portões digitais, enquanto o Slot #14 aguarda a próxima travessia.'
  },
  nextChapterTeaser: {
    id: 'ch3',
    number: 3,
    title: 'A Ponte da Matrícula',
    subtitle: 'Em breve • A travessia decisiva da turma 2027.1',
    desc: 'Com os 13 artefatos reunidos e o segredo de 18/12/2030 revelado, o Guardião da Matrícula desperta.'
  },
  characters: [
    'mente_analitica',
    'estrategista',
    'perfeccionista',
    'comunicador',
    'guardiao_empatico',
    'diplomata',
    'espirito_livre',
    'visionario',
    'pythos'
  ],
  artifacts: [
    {
      id: 'prisma_logico',
      key: 'prisma_logico',
      name: 'Prisma Lógico',
      icon: '🔷',
      owner: 'mente_analitica',
      desc: 'Cristal violeta que decompõe problemas emaranhados em linhas puras de lógica booleana.',
      description: 'Cristal violeta que decompõe problemas emaranhados em linhas puras de lógica booleana.'
    },
    {
      id: 'xadrez_real',
      key: 'xadrez_real',
      name: 'Peça de Xadrez Real',
      icon: '👑',
      owner: 'estrategista',
      desc: 'Um rei esculpido em esmeralda e ouro. Permite visualizar o tabuleiro inteiro antes da próxima jogada.',
      description: 'Um rei esculpido em esmeralda e ouro. Permite visualizar o tabuleiro inteiro antes da próxima jogada.'
    },
    {
      id: 'regua_prata',
      key: 'regua_prata',
      name: 'Régua de Prata Pixelar',
      icon: '📏',
      owner: 'perfeccionista',
      desc: 'Mede alinhamentos ao subpixel e vibra suavemente sempre que uma margem está fora do lugar.',
      description: 'Mede alinhamentos ao subpixel e vibra suavemente sempre que uma margem está fora do lugar.'
    },
    {
      id: 'antena_turma',
      key: 'antena_turma',
      name: 'Antena da Turma',
      icon: '📡',
      owner: 'comunicador',
      desc: 'Amplifica ideias boas e garante que nenhuma mensagem importante se perca nos corredores do campus.',
      description: 'Amplifica ideias boas e garante que nenhuma mensagem importante se perca nos corredores do campus.'
    },
    {
      id: 'escudo_empatico',
      key: 'escudo_empatico',
      name: 'Escudo Empático',
      icon: '🛡️',
      owner: 'guardiao_empatico',
      desc: 'Forjado em luz esmeralda. Protege a confiança do grupo contra o desânimo e a pressa da véspera.',
      description: 'Forjado em luz esmeralda. Protege a confiança do grupo contra o desânimo e a pressa da véspera.'
    },
    {
      id: 'selo_acordo',
      key: 'selo_acordo',
      name: 'Selo do Acordo',
      icon: '📜',
      owner: 'diplomata',
      desc: 'Carimbo ciano-dourado que sela parcerias justas e transforma divergências em colaboração duradoura.',
      description: 'Carimbo ciano-dourado que sela parcerias justas e transforma divergências em colaboração duradoura.'
    },
    {
      id: 'bussola_livre',
      key: 'bussola_livre',
      name: 'Bússola Livre',
      icon: '🧭',
      owner: 'espirito_livre',
      desc: 'Em vez do norte geográfico, sua agulha sempre aponta para a solução mais criativa e inesperada.',
      description: 'Em vez do norte geográfico, sua agulha sempre aponta para a solução mais criativa e inesperada.'
    },
    {
      id: 'lente_futuro',
      key: 'lente_futuro',
      name: 'Lente do Futuro',
      icon: '🔮',
      owner: 'visionario',
      desc: 'Um monóculo holográfico que projeta o que o projeto pode se tornar daqui a quatro anos de curso.',
      description: 'Um monóculo holográfico que projeta o que o projeto pode se tornar daqui a quatro anos de curso.'
    },
    {
      id: 'reliquia_pythos',
      key: 'reliquia_pythos',
      name: 'Relíquia de Pythos',
      icon: '🐍',
      owner: 'pythos',
      desc: 'O artefato supremo da saga: um medalhão dourado com o sigilo da serpente-naja que desbloqueia o núcleo eterno do IFJC.',
      description: 'O artefato supremo da saga: um medalhão dourado com o sigilo da serpente-naja que desbloqueia o núcleo eterno do IFJC.'
    }
  ],

  scenes: [
    /* ══════════════════════════════════════════════════════════════════════
       ATO I — O COFRE DAS PARTIÇÕES (mente_analitica & estrategista)
    ══════════════════════════════════════════════════════════════════════ */
    {
      id: 'ch2_01',
      bg: 'corridor',
      music: 'chapter2',
      speaker: 'narrator',
      speakerName: 'Narrador',
      emotion: 'mysterious',
      text: '01h17 da madrugada no IFRN Campus João Câmara. Atrás do último rack do Laboratório 01, uma escotilha técnica se abre para uma escada metálica que mergulha sob o pátio. O ar cheira a ozônio e sílica fria. Nos monitores incrustados no concreto, um cursor carmesim pulsa sozinho: "AUDITORIA DE SOMBRAS — TURMA 2027.1 EM EXECUÇÃO".',
      objective: 'Desça ao Subsolo de Comutação dos Servidores',
      xp: 35,
      next: 'ch2_02',
      ending: false
    },
    {
      id: 'ch2_02',
      bg: 'server',
      music: 'chapter2',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'serious',
      text: 'Não toque nesse painel sem critério. Estou há vinte minutos analisando os registros desta antecâmara... e o sistema está tentando me sabotar com a minha própria voz nos alto-falantes, repetindo que "colegas emotivos são erros de arredondamento". Quase acreditei. Mas os números reais não mentem: gravei no seu Dossiê a progressão exata das partições ativas.',
      objective: 'Registre a progressão das partições no Dossiê',
      xp: 40,
      clue: {
        id: 'c2_setores',
        title: 'Partições de Memória Corrompidas',
        text: 'Mente Analítica listou a progressão exata dos setores ativos: 03 → 07 → 15 → 31 → 63 → [ ? ]. Cada termo dobra o anterior e soma 1 (2^n - 1).'
      },
      next: 'ch2_03',
      ending: false
    },
    {
      id: 'ch2_03',
      bg: 'server',
      music: 'tension',
      speaker: 'estrategista',
      speakerName: 'Estrategista do Grupo',
      emotion: 'alert',
      text: 'Ela não foi a única testada. Esse processo fantasma vazou minhas simulações privadas nos telões — onde eu calculava rotas tratando vocês como peças descartáveis só para garantir a vitória. Minha sombra quase tomou o tabuleiro... mas liderança sem transparência é tirania. Veja a regra de deslocamento que achei gravada no chassi: somos 12 arquétipos humanos na turma, sem contar a serpente-oráculo Pythos.',
      objective: 'Analise a constante de deslocamento e responda à tensão',
      xp: 40,
      clue: {
        id: 'c2_offset_turma',
        title: 'Constante de Deslocamento do Estrategista',
        text: 'Anotação cravada no tabuleiro: "O cofre lógico nunca aceita o setor puro: some ao próximo setor o número exato de arquétipos humanos da turma INFOJC (sem contar a serpente-oráculo Pythos)."'
      },
      choices: [
        {
          label: 'Dizer à Mente Analítica que confiança humana fortalece a lógica.',
          next: 'ch2_04a',
          xp: 25,
          choiceTag: 'empatico'
        },
        {
          label: 'Apoiar o Estrategista por abrir o jogo em vez de controlar sozinho.',
          next: 'ch2_04b',
          xp: 25,
          choiceTag: 'franco'
        }
      ],
      ending: false
    },
    {
      id: 'ch2_04a',
      bg: 'server',
      music: 'chapter2',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'neutral',
      text: '...Curioso. Quando tento isolar todas as variáveis sozinha, o medo de errar congela meu raciocínio. Mas quando divido a equação com alguém que escuta sem julgar, o ruído desaparece.',
      objective: 'Restaure o foco da dupla analítica e tática',
      xp: 25,
      next: 'ch2_05',
      ending: false
    },
    {
      id: 'ch2_04b',
      bg: 'server',
      music: 'chapter2',
      speaker: 'estrategista',
      speakerName: 'Estrategista do Grupo',
      emotion: 'proud',
      text: 'Valeu por não recuar. Planejar cinco jogadas na frente só faz sentido quando a equipe inteira enxerga o mesmo mapa — nenhum arquiteto vence um labirinto trancado no próprio ego.',
      objective: 'Restaure o foco da dupla analítica e tática',
      xp: 25,
      next: 'ch2_05',
      ending: false
    },
    {
      id: 'ch2_05',
      bg: 'server',
      music: 'chapter2',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'proud',
      text: 'Chega de deixar esse programa oculto brincar com a nossa cabeça. Segure o Prisma Lógico: ele filtra distrações e separa premissas falsas da estrutura real. Agora abra o Dossiê, combine a progressão dos setores com o deslocamento humano da turma e destranque o cofre.',
      objective: 'Receba o Prisma Lógico para enfrentar o Cofre de Partições',
      xp: 55,
      artifact: 'prisma_logico',
      next: 'ch2_06',
      ending: false
    },
    {
      id: 'ch2_06',
      bg: 'server',
      music: 'enigma',
      speaker: 'estrategista',
      speakerName: 'Estrategista do Grupo',
      emotion: 'focused',
      text: 'O teclado numérico do cofre está armado. Três erros seguidos não vão te parar, mas cada palpite cego aumenta a demora do sistema. Calcule o próximo setor após 63 e some a constante dos arquétipos humanos da INFOJC!',
      objective: 'Enigma 01: Desbloqueie o Cofre de Partições do Subsolo',
      xp: 45,
      enigma: {
        id: 'ch2_sequencia_arquivos',
        type: 'code_input',
        music: 'enigma',
        title: 'Cofre de Partições do Subsolo',
        prompt:
          'Calcule o próximo setor ativo da sequência (03 → 07 → 15 → 31 → 63 → ?) e some o deslocamento de arquétipos humanos registrado no Dossiê.',
        terminalHint: 'SETORES: 03  07  15  31  63  [?]  +  OFFSET_HUMANO',
        placeholder: 'Código numérico',
        hint: 'Revise no Dossiê as pistas "Partições de Memória Corrompidas" e "Constante de Deslocamento do Estrategista" (12 arquétipos humanos na turma).',
        maxLength: 4,
        xp: 170,
        next: 'ch2_07'
      },
      next: 'ch2_07',
      ending: false
    },
    {
      id: 'ch2_07',
      bg: 'server',
      music: 'chapter2',
      speaker: 'estrategista',
      speakerName: 'Estrategista do Grupo',
      emotion: 'happy',
      text: 'Cálculo cirúrgico! Os cilindros magnéticos destravaram na primeira rotação. Aceite minha Peça de Xadrez Real — ela pertence a quem sabe que a jogada mais brilhante é aquela construída junto com o time.',
      objective: 'Receba a Peça de Xadrez Real',
      xp: 55,
      artifact: 'xadrez_real',
      next: 'ch2_08',
      ending: false
    },
    {
      id: 'ch2_08',
      bg: 'server',
      music: 'tension',
      glitch: true,
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'alert',
      text: 'Cuidado! O processo oculto respondeu à abertura do cofre inundando o painel de 5 luzes com sinais de energia! Se não estabilizarmos os circuitos agora, a comporta da Galeria Óptica vai soldar por dentro!',
      objective: 'Estabilize o painel de 5 luzes sob contra-ataque',
      xp: 40,
      minigame: {
        type: 'binary',
        bits: 5,
        title: 'Painel de 5 Luzes em Sobrecarga',
        instruction:
          'Decodifique os pulsos binários rapidamente para estabilizar a tensão e manter a comporta aberta.',
        subtitle: 'Converta os sinais binários para conter o contra-ataque do subsolo.',
        helper: 'mente_analitica',
        xp: 115,
        next: 'ch2_09'
      },
      next: 'ch2_09',
      ending: false
    },

    /* ══════════════════════════════════════════════════════════════════════
       ATO II — A GALERIA ÓPTICA SUBPIXEL (perfeccionista)
    ══════════════════════════════════════════════════════════════════════ */
    {
      id: 'ch2_09',
      bg: 'corridor',
      music: 'chapter2',
      speaker: 'narrator',
      speakerName: 'Narrador',
      emotion: 'mysterious',
      text: 'A comporta blindada desliza com um sibilo pneumático. À frente se estende a Galeria Subpixel: um túnel de luzes revestido por prismas de fibra onde feixes dourados tremem fora de alinhamento. No centro da passarela, ajoelhado diante de uma grade óptica 3×3 apagada, um calouro segura a respiração como se o menor movimento pudesse quebrar o universo.',
      objective: 'Aproxime-se do túnel de luzes na Galeria Subpixel',
      xp: 30,
      next: 'ch2_10',
      ending: false
    },
    {
      id: 'ch2_10',
      bg: 'lab01',
      music: 'tension',
      glitch: true,
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista Silencioso',
      emotion: 'serious',
      text: 'Não encostem! Cada vez que erro um único nó, os monitores projetam todas as telas que já refiz de madrugada achando que nunca estavam boas o bastante... Se eu entregar algo torto, tudo desaba. Mas, se eu não tocar em nada, ficaremos presos aqui para sempre.',
      objective: 'Ajude o Perfeccionista Silencioso a vencer a paralisia',
      xp: 35,
      choices: [
        {
          label: '“Rigor é virtude quando ilumina o caminho, não quando vira prisão.”',
          next: 'ch2_11',
          xp: 25,
          choiceTag: 'sabio'
        },
        {
          label: '“Seu olhar enxerga o que ninguém mais vê. Me passe a regra e montamos juntos.”',
          next: 'ch2_11',
          xp: 25,
          choiceTag: 'parceiro'
        }
      ],
      ending: false
    },
    {
      id: 'ch2_11',
      bg: 'lab01',
      music: 'chapter2',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista Silencioso',
      emotion: 'neutral',
      text: '...Você tem razão. O medo do defeito quase cegou minha técnica. Ouça com precisão milimétrica: além dos números da soma de luzes por linha e coluna nas bordas da grade 3×3, o cristal gravou uma condição estrutural na diagonal. Anotei cada palavra no seu Dossiê.',
      objective: 'Consulte a Regra de Ouro do Perfeccionista no Dossiê',
      xp: 40,
      clue: {
        id: 'c2_regra_diagonal',
        title: 'Regra de Ouro do Perfeccionista',
        text: 'Na grade óptica 3×3, todos os 3 nós da diagonal principal (superior-esquerdo, centro e inferior-direito) precisam conduzir luz, enquanto o canto inferior-esquerdo deve permanecer isolado (desligado).'
      },
      next: 'ch2_12',
      ending: false
    },
    {
      id: 'ch2_12',
      bg: 'lab01',
      music: 'enigma',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista Silencioso',
      emotion: 'focused',
      text: 'A soma de luzes por linha exige exatamente [2, 1, 2] pontos acesos de cima para baixo. A soma de luzes por coluna exige [1, 3, 1] da esquerda para a direita. Aplique a regra da diagonal principal e do canto inferior-esquerdo: só existe uma geometria perfeita capaz de conduzir o feixe.',
      objective: 'Enigma 02: Alinhe o Túnel de Luzes 3×3',
      xp: 45,
      enigma: {
        id: 'ch2_matriz_subpixel',
        type: 'matrix_grid',
        music: 'enigma',
        title: 'Túnel de Luzes 3×3 (Soma por Linha e Coluna)',
        prompt:
          'Ative os pontos do túnel de luzes 3×3 respeitando a soma de luzes por linha [2, 1, 2], por coluna [1, 3, 1] e a Regra de Ouro do Perfeccionista no Dossiê.',
        hint: 'Acenda primeiro os 3 nós da diagonal principal, mantenha o canto inferior-esquerdo desligado e deduza os demais pelas somas [2, 1, 2] e [1, 3, 1].',
        rows: 3,
        cols: 3,
        rowTargets: [2, 1, 2],
        colTargets: [1, 3, 1],
        xp: 190,
        next: 'ch2_13'
      },
      next: 'ch2_13',
      ending: false
    },
    {
      id: 'ch2_13',
      bg: 'lab01',
      music: 'chapter2',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista Silencioso',
      emotion: 'proud',
      text: 'Simetria absoluta... Zero dispersão óptica. Ver o feixe estabilizar sem precisar carregar o peso do mundo nas costas é libertador. Leve a Régua de Prata Pixelar — que ela mantenha sua mira firme quando o caos tentar distorcer os detalhes.',
      objective: 'Receba a Régua de Prata Pixelar',
      xp: 55,
      artifact: 'regua_prata',
      next: 'ch2_14',
      ending: false
    },

    /* ══════════════════════════════════════════════════════════════════════
       ATO III — A CENTRAL DE VOZES FANTASMAS
       (comunicador, guardiao_empatico & diplomata)
    ══════════════════════════════════════════════════════════════════════ */
    {
      id: 'ch2_14',
      bg: 'corridor',
      music: 'tension',
      speaker: 'narrator',
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text: 'O feixe laser destrava o Anel de Roteamento Central, mas o que escapa lá de dentro não é silêncio: é uma tempestade de áudios picotados. Mensagens reais de boas-vindas da turma 2027.1 foram remixadas em sussurros venenosos que ecoam pelas caixas acústicas, semeando desconfiança entre três figuras cercadas por cabos.',
      objective: 'Entre no Anel de Roteamento e localize os três arquétipos',
      xp: 35,
      next: 'ch2_15',
      ending: false
    },
    {
      id: 'ch2_15',
      bg: 'server',
      music: 'tension',
      glitch: true,
      speaker: 'comunicador',
      speakerName: 'Comunicador da Turma',
      emotion: 'alert',
      text: 'Alô?! Canal um, canal dois, alguém me escuta?! Esse sistema maldito desligou meus retornos e ficou repetindo que, se eu parar de animar a sala por cinco segundos, ninguém lembra meu nome! Minha garganta tá falhando, mas antes do painel travar capturei o cabeçalho bruto do invasor!',
      objective: 'Guarde a Captura de Pacotes da Antena no Dossiê',
      xp: 40,
      clue: {
        id: 'c2_traceroute',
        title: 'Captura de Pacotes da Antena',
        text: 'Cabeçalho interceptado pelo Comunicador: TTL=64 (0 saltos = sem passar por roteador), latência = 0.00 ms (resposta instantânea), interface = lo (caminho interno da própria máquina), cabo de fibra externo desconectado fisicamente.'
      },
      next: 'ch2_16',
      ending: false
    },
    {
      id: 'ch2_16',
      bg: 'server',
      music: 'tension',
      speaker: 'guardiao_empatico',
      speakerName: 'Guardião Empático',
      emotion: 'serious',
      text: 'Abaixa o ganho, por favor... Cada pacote desses traz os medos mais íntimos dos calouros lá de cima, e eu tentei absorver todos no meu terminal pra ninguém sofrer. Só que... minhas mãos estão tremendo. Esqueci que quem protege todo mundo em silêncio também sangra por dentro.',
      objective: 'Ouça o desabafo do Guardião Empático e a mediação do Diplomata',
      xp: 35,
      next: 'ch2_17',
      ending: false
    },
    {
      id: 'ch2_17',
      bg: 'server',
      music: 'chapter2',
      speaker: 'diplomata',
      speakerName: 'Diplomata da Ponte',
      emotion: 'neutral',
      text: 'E a culpa do impasse foi minha sombra: fiquei tão obcecado em não contrariar nem o Comunicador nem o Guardião que paralisei na neutralidade quando precisávamos de direção firme. Chega de hesitar. Puxamos juntos a tabela física de sub-redes do campus para cruzar com o pacote capturado.',
      objective: 'Registre a Tabela de Rotas do IFJC e una o trio da rede',
      xp: 40,
      clue: {
        id: 'c2_ip_tabela',
        title: 'Tabela de Rotas do IFJC',
        text: 'Mapa de sub-rede conferido pelo Guardião e pelo Diplomata: 192.168.0.254 = Gateway da Diretoria; 10.27.0.1 = Switch de Fibra do Bloco B; 127.0.0.1 = Endereço de Loopback (interface lo — a própria máquina falando consigo mesma); 172.16.30.9 = Rádio Externo.'
      },
      choices: [
        {
          label: '“Voz, cuidado e acordo só funcionam quando nenhum de vocês se anula.”',
          next: 'ch2_18',
          xp: 25,
          choiceTag: 'integrador'
        },
        {
          label: '“Olhem os dados que vocês reuniram: juntos já temos a máscara do invasor!”',
          next: 'ch2_18',
          xp: 25,
          choiceTag: 'analitico'
        }
      ],
      ending: false
    },
    {
      id: 'ch2_18',
      bg: 'server',
      music: 'chapter2',
      speaker: 'comunicador',
      speakerName: 'Comunicador da Turma',
      emotion: 'proud',
      text: 'Haha... respirei. Não preciso gritar pra existir quando tenho uma turma que realmente escuta. Toma a Antena da Turma! Com ela sintonizada, use o Dossiê para cravar no firewall qual endereço IP está disparando essa tempestade psicológica!',
      objective: 'Receba a Antena da Turma e prepare o rastreamento de IP',
      xp: 55,
      artifact: 'antena_turma',
      next: 'ch2_19',
      ending: false
    },
    {
      id: 'ch2_19',
      bg: 'server',
      music: 'enigma',
      speaker: 'diplomata',
      speakerName: 'Diplomata da Ponte',
      emotion: 'focused',
      text: 'Quatro rotas constam no backbone do IFJC, mas apenas uma explica simultaneamente TTL intacto sem saltos, latência de 0.00 ms, cabo externo desconectado e interface "lo". De onde vem o Arquiteto Fantasma?',
      objective: 'Enigma 03: Identifique o IP de origem do Arquiteto Fantasma',
      xp: 45,
      enigma: {
        id: 'ch2_rota_fantasma',
        type: 'logic_deduction',
        music: 'enigma',
        title: 'Rastreamento do Arquiteto Fantasma',
        prompt:
          'Cruze a Captura de Pacotes da Antena com a Tabela de Rotas do IFJC no Dossiê para apontar o verdadeiro IP de origem da anomalia.',
        hint: 'Verifique no Dossiê qual endereço opera na interface "lo" com 0.00 ms sem depender do cabo de fibra externo.',
        options: [
          {
            id: '192.168.0.254',
            label: '192.168.0.254',
            detail: 'Gateway VLAN da Diretoria Acadêmica (2 saltos)'
          },
          {
            id: '10.27.0.1',
            label: '10.27.0.1',
            detail: 'Switch de Fibra Óptica do Bloco de Laboratórios'
          },
          {
            id: '127.0.0.1',
            label: '127.0.0.1',
            detail: 'Interface local de retorno do próprio servidor'
          },
          {
            id: '172.16.30.9',
            label: '172.16.30.9',
            detail: 'Enlace externo de rádio do campus'
          }
        ],
        xp: 180,
        next: 'ch2_20'
      },
      next: 'ch2_20',
      ending: false
    },
    {
      id: 'ch2_20',
      bg: 'server',
      music: 'tension',
      glitch: true,
      speaker: 'guardiao_empatico',
      speakerName: 'Guardião Empático',
      emotion: 'alert',
      text: 'Arrepiei inteiro... Loopback! Ninguém invadiu o campus pela internet nem pelo rádio: o servidor central do IFJC está falando consigo mesmo a partir do próprio núcleo! Obrigado por dividir esse peso comigo — leve meu Escudo Empático para o que nos espera lá dentro.',
      objective: 'Receba o Escudo Empático após desmascarar a rota local',
      xp: 55,
      artifact: 'escudo_empatico',
      next: 'ch2_21',
      ending: false
    },
    {
      id: 'ch2_21',
      bg: 'server',
      music: 'chapter2',
      speaker: 'diplomata',
      speakerName: 'Diplomata da Ponte',
      emotion: 'proud',
      text: 'A verdade nos uniu em vez de nos quebrar. Receba também o Selo do Acordo: seis arquétipos do subsolo já caminham ao seu lado, somados aos quatro companheiros do Laboratório 01. Só resta sincronizar nossos terminais para abrir a Abóbada Zero!',
      objective: 'Receba o Selo do Acordo',
      xp: 55,
      artifact: 'selo_acordo',
      next: 'ch2_22',
      ending: false
    },
    {
      id: 'ch2_22',
      bg: 'server',
      music: 'tension',
      speaker: 'comunicador',
      speakerName: 'Comunicador da Turma',
      emotion: 'focused',
      text: 'A tranca harmônica da Abóbada Zero exige sincronia neural entre os arquétipos! Observe o padrão de pulsos no barramento mestre e repita a cadência sem deixar a interferência cortar nossa ligação!',
      objective: 'Sincronize as frequências neurais da equipe',
      xp: 40,
      minigame: {
        type: 'sequence',
        title: 'Sincronia Neural dos Arquétipos',
        instruction:
          'Memorize e repita a sequência de sinais luminosos para alinhar a rede da turma e abrir a Abóbada Zero.',
        subtitle: 'Alinhe os pulsos neurais da INFOJC 2027.1 contra o ruído do núcleo.',
        helper: 'diplomata',
        xp: 120,
        next: 'ch2_23'
      },
      next: 'ch2_23',
      ending: false
    },

    /* ══════════════════════════════════════════════════════════════════════
       ATO IV — A FECHADURA HEXADECIMAL & A REVELAÇÃO DE 18/12/2030
       (espirito_livre, visionario & pythos)
    ══════════════════════════════════════════════════════════════════════ */
    {
      id: 'ch2_23',
      bg: 'corridor',
      music: 'chapter2',
      speaker: 'narrator',
      speakerName: 'Narrador',
      emotion: 'mysterious',
      text: 'As paredes duplas de concreto se retraem com um estrondo grave. Vocês entram na Abóbada Zero: uma câmara circular suspensa sobre dutos criogênicos onde flutua um monólito negro de memória não-volátil. Diante dele, dois calouros discutem em voz baixa sob o brilho frio de sete pares hexadecimais.',
      objective: 'Investigue o monólito central com os dois últimos arquétipos',
      xp: 35,
      next: 'ch2_24',
      ending: false
    },
    {
      id: 'ch2_24',
      bg: 'server',
      music: 'chapter2',
      speaker: 'espirito_livre',
      speakerName: 'Espírito Livre',
      emotion: 'neutral',
      text: 'Até que enfim gente de verdade! Vou confessar: quando as portas trancaram e o sistema sussurrou que o curso ia podar minha liberdade até eu virar engrenagem cinza, minha sombra quase me fez explodir o disjuntor e sumir pelo duto de ventilação. Mas fugir também é obedecer ao medo. Em vez disso, revirei a gaveta velha do rack e achei este cartão perfurado de conversão ASCII!',
      objective: 'Adicione o Cartão Perfurado ASCII Hexadecimal ao Dossiê',
      xp: 40,
      clue: {
        id: 'c2_tabela_ascii',
        title: 'Cartão Perfurado ASCII Hexadecimal',
        text: 'Cola técnica achada pelo Espírito Livre na gaveta do rack — cada par de código representa uma letra (Código → Letra): 41=A | 45=E | 46=F | 48=H | 49=I | 4C=L | 4F=O | 50=P | 52=R | 53=S | 54=T.'
      },
      next: 'ch2_25',
      ending: false
    },
    {
      id: 'ch2_25',
      bg: 'server',
      music: 'tension',
      speaker: 'visionario',
      speakerName: 'Visionário Idealista',
      emotion: 'serious',
      text: 'Enquanto ele quase fugia do presente, eu quase me perdi na minha própria sombra: o fascínio cego pelo amanhã. A voz no núcleo prometia um destino grandioso para a INFOJC se aceitássemos seguir um roteiro imutável, sem questionar... Quase cedi. Mas nenhum futuro vale o sacrifício da consciência. Copiei os 7 bytes gravados na trava do monólito para o seu Dossiê.',
      objective: 'Registre os 7 bytes da Assinatura Bruta do Cofre Central',
      xp: 40,
      clue: {
        id: 'c2_dump_hex',
        title: 'Assinatura Bruta do Cofre Central',
        text: 'Os 7 bytes gravados a laser na fechadura hexadecimal do núcleo: 45 53 50 45 4C 48 4F.'
      },
      next: 'ch2_26',
      ending: false
    },
    {
      id: 'ch2_26',
      bg: 'server',
      music: 'enigma',
      speaker: 'narrator',
      speakerName: 'Terminal da Abóbada Zero',
      emotion: 'dramatic',
      text: 'O cursor do monólito aguarda a palavra-chave de sete letras que dá nome ao arquivo matriz do subsolo. Abra o Dossiê, traduza cada par de código (cada par representa uma letra) usando o Cartão Perfurado ASCII e revele a verdadeira natureza da anomalia.',
      objective: 'Enigma 04: Decodifique a Assinatura Hexadecimal do Núcleo',
      xp: 50,
      enigma: {
        id: 'ch2_assinatura_espelho',
        type: 'code_input',
        music: 'enigma',
        title: 'Fechadura Hexadecimal do Núcleo',
        prompt:
          'Traduza os 7 bytes hexadecimais do cofre central para letras ASCII usando o Cartão Perfurado do Dossiê e digite a palavra resultante.',
        terminalHint: 'BYTES HEX: 45  53  50  45  4C  48  4F',
        placeholder: 'Palavra ASCII (7 letras)',
        hint: 'Use a pista "Cartão Perfurado ASCII Hexadecimal" no Dossiê para converter cada par: 45, 53, 50, 45, 4C, 48, 4F.',
        maxLength: 10,
        xp: 220,
        next: 'ch2_27'
      },
      next: 'ch2_27',
      ending: false
    },
    {
      id: 'ch2_27',
      bg: 'server',
      music: 'twist',
      glitch: true,
      speaker: 'narrator',
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text: 'SILÊNCIO ABSOLUTO. Todas as ventoinhas do subsolo param ao mesmo tempo. No visor de quartzo, a trava se desfaz e monta o arquivo oculto na ROM profunda: "PROTOCOLO_ESPELHO.MEM". Nunca houve hacker inimigo — o sistema foi arquitetado para refletir a Luz e a Sombra exata de cada calouro até provar que a turma suportaria a verdade!',
      objective: 'Testemunhe a abertura de PROTOCOLO_ESPELHO.MEM',
      xp: 50,
      next: 'ch2_28',
      ending: false
    },
    {
      id: 'ch2_28',
      bg: 'server',
      music: 'twist',
      speaker: 'espirito_livre',
      speakerName: 'Espírito Livre',
      emotion: 'proud',
      text: 'Um espelho... Por isso ele conhecia cada impulso de fuga meu! Mas quer saber? Eu escolho ficar aqui com vocês por vontade própria. Antes de lermos o que está gravado nessa memória, guarde minha Bússola Livre na mochila — aconteça o que acontecer, nunca deixe código nenhum decidir quem você é.',
      objective: 'Receba a Bússola Livre antes de inspecionar o núcleo',
      xp: 55,
      artifact: 'bussola_livre',
      next: 'ch2_29',
      ending: false
    },
    {
      id: 'ch2_29',
      bg: 'server',
      music: 'twist',
      glitch: true,
      speaker: 'visionario',
      speakerName: 'Visionário Idealista',
      emotion: 'alert',
      text: 'E leve a minha Lente do Futuro com você agora! Acabei de alinhar o cristal dela sobre o cabeçalho binário de PROTOCOLO_ESPELHO.MEM e... não pode ser. Aproxime os olhos da projeção holográfica. Olhe a assinatura e a data de compilação desse arquivo!',
      objective: 'Receba a Lente do Futuro e projete os metadados ocultos',
      xp: 55,
      artifact: 'lente_futuro',
      next: 'ch2_30',
      ending: false
    },
    {
      id: 'ch2_30',
      bg: 'rooftop',
      music: 'twist',
      glitch: true,
      speaker: 'visionario',
      speakerName: 'Visionário Idealista',
      emotion: 'dramatic',
      text: 'Chave de Autoria gravada no silício: "0x50 0x59 0x54 0x48" — em ASCII, "PYTH"! E olhe o carimbo criptográfico de compilação: 18/12/2030, às 23h59... a noite exata da formatura da nossa turma INFOJC 2027.1! Esse protocolo não é uma relíquia do passado: ele foi compilado no nosso próprio futuro!',
      objective: 'Absorva a revelação temporal de 18/12/2030',
      xp: 60,
      next: 'ch2_31',
      ending: false
    },
    {
      id: 'ch2_31',
      bg: 'rooftop',
      music: 'twist',
      glitch: true,
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'alert',
      text: 'Tem mais dentro da matriz de PROTOCOLO_ESPELHO.MEM... Existem 14 slots de consciência indexados! Os slots #01 a #12 são os doze arquétipos humanos da turma. O slot #13 pertence a Pythos. E o Slot #14... está registrado no SEU nome, Explorador, lacrado com o aviso: "[MEMÓRIA BLOQUEADA ATÉ O CAPÍTULO 5: O PRIMEIRO COMMIT ETERNO]"!',
      objective: 'Descubra o mistério do Slot #14 registrado em seu nome',
      xp: 65,
      next: 'ch2_32',
      ending: false
    },
    {
      id: 'ch2_32',
      bg: 'rooftop',
      music: 'twist',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'mysterious',
      text: 'Ssss... Agora vocês enxergam a sombra que carreguei em silêncio desde a meia-noite. Sim: "PYTH" é minha assinatura, selada junto com vocês em 18 de dezembro de 2030. As leis de integridade temporal me proíbem de revelar o que acontecerá naquela noite antes do Capítulo 5... mas a diretriz sobre o que fazer com o Protocolo Espelho hoje pertence somente a você.',
      objective: 'Ouça a confissão solene de Pythos, o Oráculo',
      xp: 55,
      next: 'ch2_33',
      ending: false
    },
    {
      id: 'ch2_33',
      bg: 'rooftop',
      music: 'tension',
      speaker: 'narrator',
      speakerName: 'Dilema do Núcleo',
      emotion: 'dramatic',
      text: 'Duas filosofias dividem a câmara iluminada. Espírito Livre ergue a voz: "Precisamos FRATURAR as travas desse protocolo agora — nem os nossos eus de 2030 têm o direito de roteirizar quem vamos ser!". Visionário estende a mão: "Precisamos PRESERVAR o farol de 2030 intacto — se enviamos esse espelho de volta, é porque o futuro precisa que decifremos o aviso!". Qual caminho você sela?',
      objective: 'Escolha o destino filosófico de PROTOCOLO_ESPELHO.MEM',
      xp: 45,
      choices: [
        {
          label: 'Fraturar as amarras do protocolo — nosso futuro será escrito em liberdade! (Liberdade)',
          next: 'ch2_34',
          xp: 60,
          endingKey: 'liberdade',
          choiceTag: 'liberdade'
        },
        {
          label: 'Preservar o farol de 18/12/2030 — vamos decifrar por que o futuro nos chamou! (Futuro)',
          next: 'ch2_36',
          xp: 60,
          endingKey: 'futuro',
          choiceTag: 'futuro'
        }
      ],
      ending: false
    },

    /* ── RAMO FINAL A: LIBERDADE ── */
    {
      id: 'ch2_34',
      bg: 'rooftop',
      music: 'twist',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'proud',
      text: 'Você quebrou as correntes determinísticas do código! As restrições de PROTOCOLO_ESPELHO.MEM se desfazem em centelhas livres — restando apenas o Slot #14 intocado, aguardando quem você escolherá se tornar. Mesmo em 2030, eu sabia da sua rebeldia luminosa. Receba o décimo terceiro artefato: a Relíquia de Pythos!',
      objective: 'Receba a lendária Relíquia de Pythos',
      xp: 90,
      artifact: 'reliquia_pythos',
      next: 'ch2_35',
      ending: false
    },
    {
      id: 'ch2_35',
      bg: 'rooftop',
      music: 'victory',
      speaker: 'narrator',
      speakerName: 'FIM DO ATO 2 • ROTA DA LIBERDADE',
      emotion: 'proud',
      text: 'FINAL ALCANÇADO: "Código Sem Correntes" (Liberdade).\n\nOs 13 artefatos vibram juntos sob o céu estrelado de João Câmara enquanto a turma respira dona do próprio destino. Mas, no instante em que vocês emergem no pátio, o verso da Relíquia de Pythos projeta um alerta dourado: "PORTÕES GOV.BR EM SINCRONIA — GUARDIÃO DA PONTE DA MATRÍCULA DESPERTO. SLOT #14: 3 CAPÍTULOS ATÉ O PRIMEIRO COMMIT ETERNO..."',
      objective: 'Capítulo 2 concluído! Prepare-se para o Capítulo 3: A Ponte da Matrícula',
      xp: 160,
      next: 'END_CHAPTER',
      ending: true,
      endingKey: 'liberdade'
    },

    /* ── RAMO FINAL B: FUTURO ── */
    {
      id: 'ch2_36',
      bg: 'rooftop',
      music: 'twist',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'proud',
      text: 'Você protegeu a cápsula temporal de 18/12/2030 sem temer o próprio reflexo! Por um breve milissegundo, o núcleo projeta catorze silhuetas reunidas na noite da formatura — e o Slot #14 pulsa em sintonia com o seu coração. Você honrou o elo entre hoje e o amanhã. Receba o décimo terceiro artefato: a Relíquia de Pythos!',
      objective: 'Receba a lendária Relíquia de Pythos',
      xp: 90,
      artifact: 'reliquia_pythos',
      next: 'ch2_37',
      ending: false
    },
    {
      id: 'ch2_37',
      bg: 'rooftop',
      music: 'victory',
      speaker: 'narrator',
      speakerName: 'FIM DO ATO 2 • ROTA DO FUTURO',
      emotion: 'proud',
      text: 'FINAL ALCANÇADO: "O Farol de 2030" (Futuro).\n\nOs 13 artefatos ressoam em harmonia sob a madrugada de João Câmara com a mensagem de 2030 preservada no núcleo. Porém, ao pisarem no pátio aberto, o medalhão da Relíquia de Pythos acende uma coordenada urgente: "TRANSMISSÃO 18/12/2030 ATIVA — PRÓXIMA TRAVA: A PONTE DA MATRÍCULA. SLOT #14 AGUARDANDO O PRIMEIRO COMMIT ETERNO..."',
      objective: 'Capítulo 2 concluído! Prepare-se para o Capítulo 3: A Ponte da Matrícula',
      xp: 160,
      next: 'END_CHAPTER',
      ending: true,
      endingKey: 'futuro'
    }
  ]
};
