/* Crônicas do IFJC: O Despertar do Código — Capítulo 2: O Labirinto dos Dados */
window.StoryChapters = window.StoryChapters || {};

window.StoryChapters.ch2 = {
  id: 'ch2',
  number: 2,
  title: 'O Labirinto dos Dados',
  subtitle: 'A rede oculta do IFJC desperta',
  badge: 'CAPÍTULO 02 • JOGÁVEL',
  playable: true,
  comingSoon: false,
  startScene: 'ch2_intro',
  description:
    'Após romper o lacre do Laboratório 01, os calouros descobrem um subsolo digital feito de firewalls binários, glitches rebeldes e pacotes de voz perdidos. Reúna os oito arquétipos restantes e enfrente o retorno do Oráculo Pythos.',
  nextChapterTeaser: {
    id: 'ch3',
    number: 3,
    title: 'A Ponte da Matrícula',
    subtitle: 'Em breve • A travessia final da turma 2027.1',
    desc: 'Com a Relíquia de Pythos em mãos, o portal da matrícula final começa a vibrar nos servidores centrais do IFJC.'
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
      name: 'Prisma Lógico',
      icon: '🔷',
      owner: 'mente_analitica',
      desc: 'Um cristal facetado que decompõe problemas complexos em passos puros e verificáveis.'
    },
    {
      id: 'xadrez_real',
      name: 'Xadrez Real',
      icon: '♟️',
      owner: 'estrategista',
      desc: 'Peça dourada gravada com rotas táticas para antecipar três jogadas além do bug.'
    },
    {
      id: 'regua_prata',
      name: 'Régua de Prata',
      icon: '📏',
      owner: 'perfeccionista',
      desc: 'Calibrada no pixel exato: alinha código, layout e nervos sob pressão.'
    },
    {
      id: 'antena_turma',
      name: 'Antena da Turma',
      icon: '📡',
      owner: 'comunicador',
      desc: 'Capta e amplifica cada mensagem da InfoJC 2027.1, mesmo no meio do ruído.'
    },
    {
      id: 'escudo_empatico',
      name: 'Escudo Empático',
      icon: '🛡️',
      owner: 'guardiao_empatico',
      desc: 'Protege o moral do grupo e transforma ansiedade de calouro em coragem coletiva.'
    },
    {
      id: 'selo_acordo',
      name: 'Selo do Acordo',
      icon: '⚖️',
      owner: 'diplomata',
      desc: 'Símbolo da escuta equilibrada que une estilos diferentes em um único commit.'
    },
    {
      id: 'bussola_livre',
      name: 'Bússola Livre',
      icon: '🧭',
      owner: 'espirito_livre',
      desc: 'Não aponta para o norte: aponta para o caminho mais autêntico para quem a segura.'
    },
    {
      id: 'lente_futuro',
      name: 'Lente do Futuro',
      icon: '🔮',
      owner: 'visionario',
      desc: 'Projeta blueprints luminosos do que o IFJC e sua turma ainda podem construir.'
    },
    {
      id: 'reliquia_pythos',
      name: 'Relíquia de Pythos',
      icon: '🐍',
      owner: 'pythos',
      desc: 'Emblema ancestral do Oráculo concedido apenas a quem desvenda o Labirinto dos Dados.'
    }
  ],
  scenes: {
    /* ══════════════════════════════════════════════════════════════════
       ATO 1 — O FIREWALL BINÁRIO (mente_analitica & estrategista)
    ══════════════════════════════════════════════════════════════════ */
    ch2_intro: {
      id: 'ch2_intro',
      bg: 'server_room',
      music: 'mystery',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text:
        'A porta secreta do Laboratório 01 range em azul blueprint. Do outro lado, cabos de fibra óptica descem em espiral até o subsolo esquecido do campus: o Labirinto dos Dados. Cada corredor pulsa como uma placa-mãe viva — e um muro de zeros e uns bloqueia a entrada.',
      objective: 'Atravessar o firewall dos servidores do subsolo',
      xp: 40,
      next: 'ch2_mente_1'
    },

    ch2_mente_1: {
      id: 'ch2_mente_1',
      bg: 'server_room',
      music: 'mystery',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'serious',
      text:
        'Pararam bem na hora. Esse bloqueio não é um erro aleatório: é um firewall binário com padrão periódico. Os pacotes batem a cada quatro ciclos e rejeitam qualquer tentativa impulsiva. Se chutarmos a senha, o corredor reinicia.',
      objective: 'Analisar a estrutura lógica do firewall',
      xp: 25,
      next: 'ch2_estrategista_1'
    },

    ch2_estrategista_1: {
      id: 'ch2_estrategista_1',
      bg: 'server_room',
      music: 'mystery',
      speaker: 'estrategista',
      speakerName: 'Estrategista',
      emotion: 'confident',
      text:
        'E aí que a gente vence em duas frentes! Lógica pura revela a brecha; estratégia define a ordem de ataque. Quem você quer que abra o plano antes de quebrarmos o código do servidor?',
      objective: 'Escolher a abordagem inicial contra o firewall',
      xp: 25,
      choices: [
        {
          label: 'Decompor os bits com a Mente Analítica primeiro',
          next: 'ch2_analitica_first',
          xp: 20
        },
        {
          label: 'Traçar o mapa de ataque com o Estrategista primeiro',
          next: 'ch2_estrategista_first',
          xp: 20
        }
      ]
    },

    ch2_analitica_first: {
      id: 'ch2_analitica_first',
      bg: 'server_room',
      music: 'mystery',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'proud',
      text:
        'Escolha sensata. Reduzir o caos a proposições simples sempre economiza energia. Leve o Prisma Lógico — ele separa ruído de sinal antes mesmo de você olhar para o terminal.',
      objective: 'Receber o Prisma Lógico e ouvir o plano tático',
      artifact: 'prisma_logico',
      xp: 60,
      next: 'ch2_estrategista_second'
    },

    ch2_estrategista_second: {
      id: 'ch2_estrategista_second',
      bg: 'server_room',
      music: 'mystery',
      speaker: 'estrategista',
      speakerName: 'Estrategista',
      emotion: 'happy',
      text:
        'Agora que você tem o prisma, complete o tabuleiro. Guarde o Xadrez Real: enquanto o código testa a porta da frente, nós já prevemos a rota de fuga se o sistema piscar. Pronto para o firewall?',
      objective: 'Preparar-se para o desafio binário',
      artifact: 'xadrez_real',
      xp: 60,
      next: 'ch2_minigame_binary'
    },

    ch2_estrategista_first: {
      id: 'ch2_estrategista_first',
      bg: 'server_room',
      music: 'mystery',
      speaker: 'estrategista',
      speakerName: 'Estrategista',
      emotion: 'proud',
      text:
        'Adoro quem enxerga o tabuleiro inteiro! Primeiro mapeamos o custo, depois executamos o lance exato. Fique com o Xadrez Real — ele lembra que toda vitória começa antes do primeiro clique.',
      objective: 'Receber o Xadrez Real e confirmar a análise lógica',
      artifact: 'xadrez_real',
      xp: 60,
      next: 'ch2_analitica_second'
    },

    ch2_analitica_second: {
      id: 'ch2_analitica_second',
      bg: 'server_room',
      music: 'mystery',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'neutral',
      text:
        'Boa visão geral. Agora precisa de precisão na execução. Receba o Prisma Lógico — com o mapa na mão esquerda e a prova na direita, esse firewall não tem chance.',
      objective: 'Preparar-se para o desafio binário',
      artifact: 'prisma_logico',
      xp: 60,
      next: 'ch2_minigame_binary'
    },

    ch2_minigame_binary: {
      id: 'ch2_minigame_binary',
      bg: 'server_room',
      music: 'action',
      speaker: 'mente_analitica',
      speakerName: 'Mente Analítica',
      emotion: 'focused',
      text:
        'O terminal de acesso está liberado. Traduza os blocos binários para derrubar o firewall dos servidores do IFJC. Sem pânico — cada bit conta!',
      objective: 'Decifrar o firewall dos servidores (Minigame Binário)',
      minigame: {
        type: 'binary',
        title: 'Firewall Binário do Subsolo',
        subtitle: 'Converta os sinais binários para liberar o acesso ao Setor 02.',
        helper: 'mente_analitica'
      },
      xp: 120,
      next: 'ch2_firewall_down'
    },

    ch2_firewall_down: {
      id: 'ch2_firewall_down',
      bg: 'server_room',
      music: 'hopeful',
      speaker: 'estrategista',
      speakerName: 'Estrategista',
      emotion: 'happy',
      text:
        'Xeque-mate no firewall! As luzes azuis viraram douradas e a comporta do Setor 02 acabou de abrir. Só que… ouçam esse barulho estranho lá dentro. Parece código desalinhado gritando por socorro.',
      objective: 'Avançar para o Corredor dos Glitches',
      xp: 40,
      next: 'ch2_glitch_intro'
    },

    /* ══════════════════════════════════════════════════════════════════
       ATO 2 — O CORREDOR DOS GLITCHES (perfeccionista)
    ══════════════════════════════════════════════════════════════════ */
    ch2_glitch_intro: {
      id: 'ch2_glitch_intro',
      bg: 'glitch_hall',
      music: 'tension',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text:
        'O Setor 02 é um corredor de monitores flutuantes onde botões piscam fora do eixo, rótulos aparecem em letras tortas e sombras de "undefined" atravessam o chão como fantasmas digitais. Bem no centro, alguém ajusta um óculos de aro dourado com expressão de pura agonia estética.',
      objective: 'Investigar os glitches do corredor central',
      xp: 35,
      next: 'ch2_perfeccionista_1'
    },

    ch2_perfeccionista_1: {
      id: 'ch2_perfeccionista_1',
      bg: 'glitch_hall',
      music: 'tension',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista',
      emotion: 'serious',
      text:
        'Não deem mais um passo. Olhem aquilo: o botão "CONTINUAR" está 3 pixels para a direita e alguém deixou um ponto e vírgula faltando no controlador da ponte! Como a rede do IFJC pretende ficar de pé assim?!',
      objective: 'Apoiar o Perfeccionista na correção dos glitches',
      xp: 25,
      choices: [
        {
          label: '“Respira! Vamos priorizar os bugs críticos primeiro.”',
          next: 'ch2_perfeccionista_resp_a',
          xp: 20
        },
        {
          label: '“Você tem razão: cada pixel e cada linha importam.”',
          next: 'ch2_perfeccionista_resp_b',
          xp: 20
        }
      ]
    },

    ch2_perfeccionista_resp_a: {
      id: 'ch2_perfeccionista_resp_a',
      bg: 'glitch_hall',
      music: 'tension',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista',
      emotion: 'neutral',
      text:
        '…Hmpf. Odeio admitir, mas você tem razão sobre o prazo. Primeiro estancamos os glitches que travam a passagem; depois, sim, alinhamos o espaçamento com dignidade. Assuma o painel de patch.',
      objective: 'Corrigir os glitches críticos do corredor',
      xp: 20,
      next: 'ch2_minigame_bugpatch'
    },

    ch2_perfeccionista_resp_b: {
      id: 'ch2_perfeccionista_resp_b',
      bg: 'glitch_hall',
      music: 'tension',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista',
      emotion: 'proud',
      text:
        'Finalmente alguém com bom gosto técnico! Um pequeno descuido hoje vira dor de cabeça na véspera da entrega. Vamos deixar esse corredor impecável.',
      objective: 'Corrigir os glitches do corredor com precisão',
      xp: 20,
      next: 'ch2_minigame_bugpatch'
    },

    ch2_minigame_bugpatch: {
      id: 'ch2_minigame_bugpatch',
      bg: 'glitch_hall',
      music: 'action',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista',
      emotion: 'focused',
      text:
        'Os últimos trechos corrompidos apareceram na tela. Aplique os patches certos antes que a instabilidade espalhe pelo servidor!',
      objective: 'Ajustar os últimos glitches (Minigame Bug Patch)',
      minigame: {
        type: 'bugpatch',
        title: 'Refinaria de Glitches',
        subtitle: 'Corrija os erros escondidos para estabilizar o Setor 02.',
        helper: 'perfeccionista'
      },
      xp: 120,
      next: 'ch2_perfeccionista_reward'
    },

    ch2_perfeccionista_reward: {
      id: 'ch2_perfeccionista_reward',
      bg: 'glitch_hall',
      music: 'hopeful',
      speaker: 'perfeccionista',
      speakerName: 'Perfeccionista',
      emotion: 'happy',
      text:
        'Ah… silêncio. Simetria. Zero erros no console. Isso quase me emociona. Fique com a Régua de Prata: ela garante que seu próximo projeto não seja apenas funcional, mas inesquecível.',
      objective: 'Avançar para a Praça da Conexão',
      artifact: 'regua_prata',
      xp: 80,
      next: 'ch2_plaza_intro'
    },

    /* ══════════════════════════════════════════════════════════════════
       ATO 3 — A PRAÇA DA CONEXÃO
       (comunicador, guardiao_empatico & diplomata)
    ══════════════════════════════════════════════════════════════════ */
    ch2_plaza_intro: {
      id: 'ch2_plaza_intro',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'wonder',
      text:
        'O corredor se abre em um anfiteatro subterrâneo cercado por arcos de fibra óptica. No alto, uma tela gigante exibe dezenas de balões de chat quebrados — são as mensagens perdidas da turma de calouros da InfoJC 2027.1 tentando se encontrar no escuro.',
      objective: 'Restaurar a comunicação da turma 2027.1',
      xp: 35,
      next: 'ch2_comunicador_1'
    },

    ch2_comunicador_1: {
      id: 'ch2_comunicador_1',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'comunicador',
      speakerName: 'Comunicador',
      emotion: 'happy',
      text:
        'E aí, galera!! Finalmente reforços! O sinal da turma caiu em pedaços aqui na praça. Todo mundo está falando ao mesmo tempo em canais diferentes e ninguém consegue ouvir os avisos importantes!',
      objective: 'Ouvir os guardiões da Praça da Conexão',
      xp: 25,
      next: 'ch2_guardiao_1'
    },

    ch2_guardiao_1: {
      id: 'ch2_guardiao_1',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'guardiao_empatico',
      speakerName: 'Guardião Empático',
      emotion: 'warm',
      text:
        'E tem mais: muita gente lá em cima está com medo de não se encaixar, achando que só quem já sabe programar merece estar aqui. Antes de disparar qualquer transmissão, precisamos acolher a turma.',
      objective: 'Conhecer a proposta do Diplomata',
      xp: 25,
      next: 'ch2_diplomata_1'
    },

    ch2_diplomata_1: {
      id: 'ch2_diplomata_1',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'diplomata',
      speakerName: 'Diplomata',
      emotion: 'calm',
      text:
        'A solução está no equilíbrio: voz clara, cuidado real e um protocolo que dê espaço para cada jeito de aprender. Qual frente você quer liderar primeiro?',
      objective: 'Unir Comunicador, Guardião Empático e Diplomata',
      xp: 25,
      choices: [
        {
          label: 'Amplificar a voz da turma com o Comunicador',
          next: 'ch2_comunicador_gift',
          xp: 20
        },
        {
          label: 'Acalmar os corações ansiosos com o Guardião Empático',
          next: 'ch2_guardiao_gift',
          xp: 20
        },
        {
          label: 'Alinhar o acordo coletivo com o Diplomata',
          next: 'ch2_diplomata_gift',
          xp: 20
        }
      ]
    },

    /* Rota A: Comunicador -> Guardião -> Diplomata */
    ch2_comunicador_gift: {
      id: 'ch2_comunicador_gift',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'comunicador',
      speakerName: 'Comunicador',
      emotion: 'excited',
      text:
        'Isso mesmo, coloca o som no máximo! Quando a turma fala unida, nenhum silêncio resiste. Pegue a Antena da Turma — agora ninguém mais fica no vácuo!',
      objective: 'Reunir os demais artefatos da Praça',
      artifact: 'antena_turma',
      xp: 60,
      next: 'ch2_guardiao_gift_from_com'
    },

    ch2_guardiao_gift_from_com: {
      id: 'ch2_guardiao_gift_from_com',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'guardiao_empatico',
      speakerName: 'Guardião Empático',
      emotion: 'warm',
      text:
        'Obrigado por lembrar que tecnologia é feita de gente. Leve o Escudo Empático junto com a antena: assim o sinal chega forte, mas sempre gentil.',
      objective: 'Receber o Selo do Acordo',
      artifact: 'escudo_empatico',
      xp: 60,
      next: 'ch2_diplomata_gift_final'
    },

    /* Rota B: Guardião -> Diplomata -> Comunicador */
    ch2_guardiao_gift: {
      id: 'ch2_guardiao_gift',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'guardiao_empatico',
      speakerName: 'Guardião Empático',
      emotion: 'warm',
      text:
        'Você começou pelo que mais importa: as pessoas. Quando o medo baixa, o código flui. Guarde o Escudo Empático — ele lembra que ninguém precisa enfrentar o semestre sozinho.',
      objective: 'Reunir os demais artefatos da Praça',
      artifact: 'escudo_empatico',
      xp: 60,
      next: 'ch2_diplomata_gift_from_guard'
    },

    ch2_diplomata_gift_from_guard: {
      id: 'ch2_diplomata_gift_from_guard',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'diplomata',
      speakerName: 'Diplomata',
      emotion: 'calm',
      text:
        'Agora transformamos esse cuidado em ponte concreta. Aceite o Selo do Acordo: é ele que garante que todas as vozes caibam na mesma frequência.',
      objective: 'Receber a Antena da Turma',
      artifact: 'selo_acordo',
      xp: 60,
      next: 'ch2_comunicador_gift_final'
    },

    /* Rota C: Diplomata -> Comunicador -> Guardião */
    ch2_diplomata_gift: {
      id: 'ch2_diplomata_gift',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'diplomata',
      speakerName: 'Diplomata',
      emotion: 'calm',
      text:
        'Excelente liderança. Construir consenso antes de apertar "enviar" evita metade dos incêndios do semestre. Leve o Selo do Acordo com você.',
      objective: 'Reunir os demais artefatos da Praça',
      artifact: 'selo_acordo',
      xp: 60,
      next: 'ch2_comunicador_gift_from_dip'
    },

    ch2_comunicador_gift_from_dip: {
      id: 'ch2_comunicador_gift_from_dip',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'comunicador',
      speakerName: 'Comunicador',
      emotion: 'excited',
      text:
        'Com o acordo fechado, é só transmitir! Toma a Antena da Turma — bora fazer o servidor inteiro vibrar com a energia da 2027.1!',
      objective: 'Receber o Escudo Empático',
      artifact: 'antena_turma',
      xp: 60,
      next: 'ch2_guardiao_gift_final'
    },

    /* Fechamentos convergentes dos três artefatos da Praça */
    ch2_diplomata_gift_final: {
      id: 'ch2_diplomata_gift_final',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'diplomata',
      speakerName: 'Diplomata',
      emotion: 'happy',
      text:
        'Só falta selar a união. Aqui está o Selo do Acordo. Com os três símbolos em mãos, estamos prontos para sincronizar o pulso da turma!',
      objective: 'Sincronizar a mensagem da turma',
      artifact: 'selo_acordo',
      xp: 60,
      next: 'ch2_minigame_sequence'
    },

    ch2_comunicador_gift_final: {
      id: 'ch2_comunicador_gift_final',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'comunicador',
      speakerName: 'Comunicador',
      emotion: 'happy',
      text:
        'E para fechar o trio lendário, leve a Antena da Turma! Hora de colocar a mensagem certa na ordem exata!',
      objective: 'Sincronizar a mensagem da turma',
      artifact: 'antena_turma',
      xp: 60,
      next: 'ch2_minigame_sequence'
    },

    ch2_guardiao_gift_final: {
      id: 'ch2_guardiao_gift_final',
      bg: 'network_plaza',
      music: 'hopeful',
      speaker: 'guardiao_empatico',
      speakerName: 'Guardião Empático',
      emotion: 'happy',
      text:
        'E o meu coração vai com você: receba o Escudo Empático. Agora a praça inteira confia na sua sincronia!',
      objective: 'Sincronizar a mensagem da turma',
      artifact: 'escudo_empatico',
      xp: 60,
      next: 'ch2_minigame_sequence'
    },

    ch2_minigame_sequence: {
      id: 'ch2_minigame_sequence',
      bg: 'network_plaza',
      music: 'action',
      speaker: 'comunicador',
      speakerName: 'Comunicador',
      emotion: 'focused',
      text:
        'Atenção no console de transmissão! Repita a sequência de frequências com o Diplomata para disparar o sinal oficial da InfoJC 2027.1 sem perder um único pacote!',
      objective: 'Sincronizar a mensagem da turma (Minigame Sequência)',
      minigame: {
        type: 'sequence',
        title: 'Transmissão Unificada 2027.1',
        subtitle: 'Repita a sequência luminosa para conectar toda a turma.',
        helper: 'diplomata'
      },
      xp: 120,
      next: 'ch2_signal_restored'
    },

    ch2_signal_restored: {
      id: 'ch2_signal_restored',
      bg: 'network_plaza',
      music: 'epic',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'wonder',
      text:
        'Uma onda ciano e dourada atravessa o anfiteatro! Os balões de chat se reconectam instantaneamente em uma cascata de boas-vindas, risadas e figurinhas. No fundo da praça, um arco monumental se ilumina — é o Portal do Núcleo.',
      objective: 'Entrar no Portal do Núcleo',
      xp: 50,
      next: 'ch2_gate_intro'
    },

    /* ══════════════════════════════════════════════════════════════════
       ATO 4 — A ENCRUZILHADA FINAL (espirito_livre vs visionario)
       Dois Finais Alternativos: 'liberdade' ou 'futuro'
    ══════════════════════════════════════════════════════════════════ */
    ch2_gate_intro: {
      id: 'ch2_gate_intro',
      bg: 'oracle_gate',
      music: 'climax',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text:
        'Diante do núcleo do Labirinto dos Dados, o sistema exige uma diretriz-mestre para selar a nova rede do IFJC. Duas projeções se erguem sobre o pedestal central, cada uma carregando um sonho diferente para a turma 2027.1.',
      objective: 'Ouvir as visões do Espírito Livre e do Visionário',
      xp: 40,
      next: 'ch2_espirito_livre_1'
    },

    ch2_espirito_livre_1: {
      id: 'ch2_espirito_livre_1',
      bg: 'oracle_gate',
      music: 'climax',
      speaker: 'espirito_livre',
      speakerName: 'Espírito Livre',
      emotion: 'relaxed',
      text:
        'Pensa comigo: a melhor parte de descobrir um mundo novo é não trancar todas as portas com regras rígidas. Se escolhermos a Rota da Liberdade, cada calouro vai ter espaço para testar, errar, inventar atalhos e aprender no próprio ritmo.',
      objective: 'Ouvir a contraproposta do Visionário',
      xp: 25,
      next: 'ch2_visionario_1'
    },

    ch2_visionario_1: {
      id: 'ch2_visionario_1',
      bg: 'oracle_gate',
      music: 'climax',
      speaker: 'visionario',
      speakerName: 'Visionário',
      emotion: 'inspired',
      text:
        'E eu respeito essa faísca! Mas sonhos precisam de alicerce para atravessar o tempo. Se escolhermos a Rota do Futuro, vamos erguer um plano ambicioso, escalável e brilhante — um legado de tecnologia que o IFJC vai usar muito depois da gente se formar.',
      objective: 'Decidir a diretriz final do Labirinto dos Dados',
      xp: 25,
      next: 'ch2_final_choice'
    },

    ch2_final_choice: {
      id: 'ch2_final_choice',
      bg: 'oracle_gate',
      music: 'climax',
      speaker: null,
      speakerName: 'Terminal Central',
      emotion: 'dramatic',
      text:
        'A rede aguarda sua assinatura. Apenas uma diretriz pode guiar o encerramento deste capítulo — mas o eco dela será lembrado no Capítulo 3.',
      objective: 'Escolher o destino da rede: Liberdade ou Futuro',
      xp: 30,
      choices: [
        {
          label: 'Seguir o Espírito Livre — Rota da Liberdade Criativa',
          next: 'ch2_branch_liberdade',
          xp: 50,
          endingKey: 'liberdade'
        },
        {
          label: 'Seguir o Visionário — Rota do Futuro Arquitetado',
          next: 'ch2_branch_futuro',
          xp: 50,
          endingKey: 'futuro'
        }
      ]
    },

    /* Ramo Final 1: LIBERDADE */
    ch2_branch_liberdade: {
      id: 'ch2_branch_liberdade',
      bg: 'oracle_gate',
      music: 'epic',
      speaker: 'espirito_livre',
      speakerName: 'Espírito Livre',
      emotion: 'happy',
      text:
        'Haha, sabia que você ia sentir o vento a favor! A rede do IFJC agora respira criatividade e autonomia. Pegue a Bússola Livre — que ela sempre aponte para a próxima boa ideia, mesmo fora do mapa!',
      objective: 'Receber a Bússola Livre',
      artifact: 'bussola_livre',
      xp: 90,
      next: 'ch2_reconcile_liberdade'
    },

    ch2_reconcile_liberdade: {
      id: 'ch2_reconcile_liberdade',
      bg: 'oracle_gate',
      music: 'epic',
      speaker: 'visionario',
      speakerName: 'Visionário',
      emotion: 'warm',
      text:
        'Admito: um horizonte aberto também é uma forma de grandeza. Leve a minha Lente do Futuro como prova de respeito — liberdade sem direção se perde, e agora você carrega as duas.',
      objective: 'Atravessar para o Santuário do Oráculo',
      artifact: 'lente_futuro',
      xp: 90,
      next: 'ch2_pythos_return_liberdade'
    },

    /* Ramo Final 2: FUTURO */
    ch2_branch_futuro: {
      id: 'ch2_branch_futuro',
      bg: 'oracle_gate',
      music: 'epic',
      speaker: 'visionario',
      speakerName: 'Visionário',
      emotion: 'proud',
      text:
        'Brilhante! O blueprint do amanhã acabou de se acender em cada servidor do campus. Receba a Lente do Futuro — com ela, você vai enxergar soluções onde outros só veem obstáculos.',
      objective: 'Receber a Lente do Futuro',
      artifact: 'lente_futuro',
      xp: 90,
      next: 'ch2_reconcile_futuro'
    },

    ch2_reconcile_futuro: {
      id: 'ch2_reconcile_futuro',
      bg: 'oracle_gate',
      music: 'epic',
      speaker: 'espirito_livre',
      speakerName: 'Espírito Livre',
      emotion: 'happy',
      text:
        'Bela jogada! Construir algo grande é incrível — só promete não esquecer a diversão no caminho, tá? Toma a minha Bússola Livre pra lembrar que até o melhor plano merece um desvio mágico.',
      objective: 'Atravessar para o Santuário do Oráculo',
      artifact: 'bussola_livre',
      xp: 90,
      next: 'ch2_pythos_return_futuro'
    },

    /* ══════════════════════════════════════════════════════════════════
       ATO 5 — O RETORNO ÉPICO DE PYTHOS & GANCHO PARA O CAPÍTULO 3
    ══════════════════════════════════════════════════════════════════ */
    ch2_pythos_return_liberdade: {
      id: 'ch2_pythos_return_liberdade',
      bg: 'oracle_sanctum',
      music: 'epic',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text:
        'O chão do santuário se transforma em uma constelação de linhas douradas. Os 12 arquétipos da InfoJC se reúnem em silêncio ao seu redor. Então, do coração do código, surge uma silhueta conhecida em pixel art reluzente: Pythos, o Oráculo!',
      objective: 'Ouvir o veredito de Pythos',
      xp: 50,
      next: 'ch2_pythos_speech_liberdade'
    },

    ch2_pythos_speech_liberdade: {
      id: 'ch2_pythos_speech_liberdade',
      bg: 'oracle_sanctum',
      music: 'epic',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'reveal',
      text:
        'Ssss… você escolheu a Liberdade! O Labirinto dos Dados se curvou porque você compreendeu que código vivo nasce da coragem de explorar. Os doze arquétipos enfim vibram em harmonia — e eu reconheço sua jornada.',
      objective: 'Receber a bênção ancestral de Pythos',
      xp: 80,
      next: 'ch2_pythos_relic_liberdade'
    },

    ch2_pythos_relic_liberdade: {
      id: 'ch2_pythos_relic_liberdade',
      bg: 'oracle_sanctum',
      music: 'epic',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'proud',
      text:
        'Aceite a Relíquia de Pythos. Guarde-a bem: ela não é o fim da história, mas a chave do que desperta além das portas do subsolo. Quando o sino da matrícula soar, nos encontraremos na Ponte da Matrícula!',
      objective: 'Concluir o Capítulo 2 — Final da Liberdade',
      artifact: 'reliquia_pythos',
      xp: 150,
      next: 'ch2_ending_liberdade'
    },

    ch2_ending_liberdade: {
      id: 'ch2_ending_liberdade',
      bg: 'oracle_sanctum',
      music: 'victory',
      speaker: null,
      speakerName: 'FIM DO CAPÍTULO 2',
      emotion: 'victory',
      text:
        'FINAL ALCANÇADO: "O Horizonte Aberto" (Liberdade).\n\nVocê dominou o Labirinto dos Dados, reuniu todos os 13 personagens da saga e recebeu a lendária Relíquia de Pythos! A rede da InfoJC 2027.1 agora pulsa livre e criativa.\n\nNo horizonte, uma nova estrutura começa a se formar em código dourado…\nCapítulo 3: A Ponte da Matrícula — em breve!',
      objective: 'Capítulo 2 concluído!',
      xp: 200,
      ending: true,
      endingKey: 'liberdade'
    },

    ch2_pythos_return_futuro: {
      id: 'ch2_pythos_return_futuro',
      bg: 'oracle_sanctum',
      music: 'epic',
      speaker: null,
      speakerName: 'Narrador',
      emotion: 'dramatic',
      text:
        'O chão do santuário se transforma em uma constelação de blueprints luminosos. Os 12 arquétipos da InfoJC se perfilam ao seu redor. Então, do coração do código, surge a silhueta lendária em pixel art dourado e ciano: Pythos, o Oráculo!',
      objective: 'Ouvir o veredito de Pythos',
      xp: 50,
      next: 'ch2_pythos_speech_futuro'
    },

    ch2_pythos_speech_futuro: {
      id: 'ch2_pythos_speech_futuro',
      bg: 'oracle_sanctum',
      music: 'epic',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'reveal',
      text:
        'Ssss… você escolheu o Futuro! O Labirinto dos Dados reconheceu a arquitetura que você traçou para a próxima geração do IFJC. Os doze arquétipos agora compõem um único sistema invencível!',
      objective: 'Receber a bênção ancestral de Pythos',
      xp: 80,
      next: 'ch2_pythos_relic_futuro'
    },

    ch2_pythos_relic_futuro: {
      id: 'ch2_pythos_relic_futuro',
      bg: 'oracle_sanctum',
      music: 'epic',
      speaker: 'pythos',
      speakerName: 'Pythos, o Oráculo',
      emotion: 'proud',
      text:
        'Aceite a Relíquia de Pythos. Ela abre a última comporta antes do novo semestre. Prepare sua turma, pois o próximo desafio já começa a ser compilado: a Ponte da Matrícula!',
      objective: 'Concluir o Capítulo 2 — Final do Futuro',
      artifact: 'reliquia_pythos',
      xp: 150,
      next: 'ch2_ending_futuro'
    },

    ch2_ending_futuro: {
      id: 'ch2_ending_futuro',
      bg: 'oracle_sanctum',
      music: 'victory',
      speaker: null,
      speakerName: 'FIM DO CAPÍTULO 2',
      emotion: 'victory',
      text:
        'FINAL ALCANÇADO: "A Arquitetura do Amanhã" (Futuro).\n\nVocê dominou o Labirinto dos Dados, reuniu todos os 13 personagens da saga e recebeu a lendária Relíquia de Pythos! A rede da InfoJC 2027.1 agora brilha com um blueprint pronto para o futuro.\n\nNo horizonte, uma nova estrutura começa a se formar em código dourado…\nCapítulo 3: A Ponte da Matrícula — em breve!',
      objective: 'Capítulo 2 concluído!',
      xp: 200,
      ending: true,
      endingKey: 'futuro'
    }
  }
};
