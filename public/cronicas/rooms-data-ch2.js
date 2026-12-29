/**
 * Crônicas do IFJC: O Despertar do Código (8-Bit Top-Down)
 * Capítulo 2 — "O Labirinto dos Dados"
 * Módulo de salas, obstáculos (A*), pistas investigativas, enigmas e diálogos.
 * Canvas lógico: 480 x 270
 *
 * Schema de cada objeto interativo:
 * { id, type, x, y, w, h, label, icon, requires, pythosHint, clue, enigma, dialogue, targetRoom, spawnX, spawnY }
 */
(function () {
  'use strict';

  window.CRONICAS_ROOMS_CH2 = {
    /* ══════════════════════════════════════════════════════════════════════
       1. SALA DE SERVIDORES — Capítulo 2 (Atos I e III)
       Aisles de racks verticais pensados para navegação A*.
    ══════════════════════════════════════════════════════════════════════ */
    server: {
      id: 'server',
      chapter: 'ch2',
      act: 'Atos I e III',
      name: 'SALA DE SERVIDORES',
      subtitle: 'Subsolo de Comutação • 01h17',
      floorColor: '#101426',
      tileColor: '#181e38',
      wallColor: '#2a315c',
      accentColor: '#38bdf8',
      ambientLight: 'server',
      music: 'chapter2',
      entryNarration: [
        { speaker: 'Narrador', text: 'As ventoinhas do subsolo respiram em uníssono, e os LEDs azuis riscam o escuro como constelações em código.' },
        { speaker: 'Pythos', text: 'Ssss... O ar aqui embaixo é frio e honesto. Duas pontas desta sala guardam metade da mesma resposta.' }
      ],
      walkable: { x: 36, y: 74, w: 408, h: 158 },
      defaultSpawn: { x: 240, y: 196 },
      obstacles: [
        { x: 96, y: 108, w: 30, h: 72, label: 'Rack A1', kind: 'rack', color: '#1e2948' },
        { x: 178, y: 108, w: 30, h: 72, label: 'Rack B1', kind: 'rack', color: '#1e2948' },
        { x: 272, y: 108, w: 30, h: 72, label: 'Rack C1', kind: 'rack', color: '#1e2948' },
        { x: 354, y: 108, w: 30, h: 72, label: 'Rack D1', kind: 'rack', color: '#1e2948' }
      ],
      objects: [
        {
          id: 'pythos_server',
          type: 'npc',
          x: 226,
          y: 132,
          w: 28,
          h: 28,
          label: 'Pythos',
          icon: '🐍',
          requires: null,
          pythosHint: 'Os registros do subsolo ficaram partidos entre a ala esquerda e a ala direita. Comece pelas evidências físicas antes de tocar nos terminais.',
          clue: null,
          enigma: null,
          dialogue: [
            {
              speaker: 'Pythos',
              text: 'Ssss... Bem-vindo ao subsolo do IFJC. Os racks formam corredores estreitos, mas as pistas ainda vibram em duas pontas desta sala.'
            },
            {
              speaker: 'Pythos',
              text: 'A oeste, uma fita antiga ainda guarda a cadência dos setores. A leste, uma antena captou um eco que não deveria existir.'
            },
            {
              speaker: 'Pythos',
              text: 'Observe antes de digitar. Aqui, o console não perdoa pressa — só clareza.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'srv_log_tape',
          type: 'clue',
          x: 54,
          y: 128,
          w: 28,
          h: 24,
          label: 'Fita de Log',
          icon: '📼',
          requires: null,
          givesItem: {
            id: 'item_fita_log',
            name: 'Fita de Log',
            icon: '📼',
            desc: 'Registro magnético dos setores ativos: 03 → 07 → 15 → 31 → 63 → [ ? ]. Carimbo gasto no verso: "+ turma humana".'
          },
          pythosHint: 'Compare a distância entre cada número vizinho — ou imagine potências de dois um passo antes de virar.',
          clue: {
            id: 'c2_setores',
            title: 'Partições e Deslocamento',
            text: 'Registro dos setores ativos: 03 → 07 → 15 → 31 → 63 → [ ? ]. No chassi do rack há um aviso a lápis: "O cofre só abre somando os arquétipos humanos da turma INFOJC (Pythos não entra na conta)."'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Mente Analítica',
              text: 'A fita magnética ainda gira sem ruído. Os setores marcados são: 03 → 07 → 15 → 31 → 63 → [ ? ].'
            },
            {
              speaker: 'Estrategista do Grupo',
              text: 'Tem uma anotação quase apagada na borda do carretel: "Depois do próximo salto, some cada colega humano desta turma." Quantos são sem contar Pythos?'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'srv_seq_terminal',
          type: 'terminal',
          x: 138,
          y: 80,
          w: 30,
          h: 22,
          label: 'Terminal de Partições',
          icon: '🔢',
          requires: ['srv_log_tape'],
          pythosHint: 'O salto anterior foi de +32. Se o ritmo continuar dobrando, qual número completa a fita antes de somar a turma?',
          clue: {
            id: 'c2_cofre_aberto',
            title: 'Cofre de Partições Aberto',
            text: 'Progressão decodificada com sucesso! A comporta da Galeria Óptica cedeu no momento em que lógica e turma entraram na mesma conta.'
          },
          enigma: {
            id: 'ch2_sequencia_arquivos',
            type: 'code_input',
            title: 'Cofre de Partições do Subsolo',
            prompt: 'Complete o próximo setor da Fita de Log e aplique o deslocamento anotado no chassi.',
            terminalHint: '03  07  15  31  63  [ ? ]  +  TURMA HUMANA',
            placeholder: 'Digite o código numérico...',
            hint: 'Observe quanto o passo cresce a cada salto (4, 8, 16, 32...) e some o total de arquétipos humanos.',
            answers: ['139', '127'],
            unlockRoom: 'gallery',
            rewardArtifact: 'prisma_logico',
            nextObjective: 'A Galeria Óptica foi destravada! Investigue também o sinal à direita.'
          },
          dialogue: [
            {
              speaker: 'Terminal de Partições',
              text: 'Acesso autorizado! Você desvendou a progressão binária (127) e lembrou que nenhuma lógica brilha sozinha sem os 12 colegas da turma.'
            },
            {
              speaker: 'Estrategista do Grupo',
              text: 'Os cilindros da Galeria Óptica destravaram! Mas não vá ainda sem investigar o Rastro de Rota do outro lado dos racks.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'srv_route_trace',
          type: 'clue',
          x: 396,
          y: 128,
          w: 28,
          h: 24,
          label: 'Rastro de Rota',
          icon: '📡',
          requires: null,
          pythosHint: 'O cabo externo está solto no chão. Um pacote com zero saltos e tempo zero não atravessou parede nenhuma.',
          clue: {
            id: 'c2_traceroute',
            title: 'Rastro da Antena Interna',
            text: 'Cabeçalho capturado: SALTOS = 0 | LATÊNCIA = 0.00 ms | INTERFACE = "lo". Nenhum roteador externo registrou passagem.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Comunicador da Turma',
              text: 'O painel piscou por meio segundo e cuspiu só isso antes de congelar:'
            },
            {
              speaker: 'Comunicador da Turma',
              text: '• Saltos: 0\n• Latência: 0.00 ms\n• Interface: lo\nO cabo de rede da parede está literalmente desconectado.'
            },
            {
              speaker: 'Diplomata da Ponte',
              text: 'Então não veio de fora do IFJC... O servidor está conversando com o próprio reflexo. Qual endereço uma máquina usa para falar consigo mesma?'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'srv_loopback_terminal',
          type: 'terminal',
          x: 312,
          y: 80,
          w: 30,
          h: 22,
          label: 'Terminal de Loopback',
          icon: '🖥️',
          requires: ['srv_route_trace'],
          pythosHint: 'Todo equipamento de rede reserva um endereço IP clássico para o retorno interno — o chamado "home" da própria máquina.',
          clue: {
            id: 'c2_ip_tabela',
            title: 'Loopback Desmascarado',
            text: 'Confirmado: o processo fantasma nasce dentro da própria máquina — um eco das dúvidas e virtudes da turma 2027.1.'
          },
          enigma: {
            id: 'ch2_rota_fantasma',
            type: 'code_input',
            title: 'Rastreamento do Arquiteto Fantasma',
            prompt: 'Identifique o endereço de origem do pacote com 0 saltos, 0.00 ms e interface "lo".',
            terminalHint: 'INTERFACE: lo  |  LATÊNCIA: 0.00 ms  |  SALTOS: 0',
            placeholder: 'Informe o endereço ou apelido de retorno...',
            hint: 'Como um servidor chama a si mesmo em redes TCP/IP?',
            answers: ['127.0.0.1', 'LOCALHOST'],
            rewardArtifact: 'escudo_empatico',
            nextObjective: 'Origem confirmada! Siga pelo Corredor até a Galeria Óptica.'
          },
          dialogue: [
            {
              speaker: 'Guardião Empático',
              text: 'Loopback! 127.0.0.1... Ninguém invadiu o campus de fora. Esse sinal nasce do próprio núcleo tentando refletir o que sentimos.'
            },
            {
              speaker: 'Diplomata da Ponte',
              text: 'Agora tudo faz sentido. Volte ao Corredor Principal e entre na Galeria Óptica para alinhar o túnel de luzes 3×3.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'egg_comissao_4',
          type: 'lore',
          x: 52,
          y: 196,
          w: 24,
          h: 22,
          label: 'Backup Oculto da Comissão',
          icon: '💾',
          requires: null,
          easterEgg: {
            id: 'egg_comissao_4',
            title: 'Backup #04 — Comissão de INFO',
            text: 'Arquivo "/var/backups/comissao_infojc_madrugada.log": "03h14 — commit final antes da entrega. Se o calouro ler isto, saiba que o café acabou às 01h e o bug da vírgula virou piada interna."'
          },
          pythosHint: 'Há um disquete empoeirado atrás do Rack A1... ninguém da manutenção lembra quem o deixou aí.',
          clue: {
            id: 'c2_egg_comissao_4',
            title: 'Easter Egg: Backup da Comissão (#04)',
            text: 'Um log secreto da Comissão de INFO escondido atrás dos racks: "Se você achou este arquivo, já tem faro de desenvolvedor."'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Disquete Empoeirado',
              text: '[EASTER EGG • COMISSÃO DE INFO #04] Carregando /var/backups/comissao_infojc_madrugada.log...'
            },
            {
              speaker: 'Nota da Comissão',
              text: '"03h14 — Se algum calouro encontrou este backup atrás do Rack A1: o café acabou às 01h, a playlist de lo-fi salvou o build e nunca suba alteração em produção na sexta à noite."'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'door_corridor',
          type: 'door',
          x: 222,
          y: 212,
          w: 36,
          h: 20,
          label: 'Corredor',
          icon: '🚪',
          requires: null,
          pythosHint: 'Retorne ao Corredor Principal para seguir até a Galeria Óptica ou outras salas desbloqueadas.',
          clue: null,
          enigma: null,
          dialogue: null,
          targetRoom: 'corridor',
          spawnX: 238,
          spawnY: 110
        }
      ]
    },

    /* ══════════════════════════════════════════════════════════════════════
       2. GALERIA ÓPTICA — Capítulo 2 (Ato II)
       Pedestais e espelhos ópticos guiando o feixe até a matriz 3×3.
    ══════════════════════════════════════════════════════════════════════ */
    gallery: {
      id: 'gallery',
      chapter: 'ch2',
      act: 'Ato II',
      name: 'GALERIA ÓPTICA',
      subtitle: 'Túnel Subpixel de Fibra Dourada',
      floorColor: '#161124',
      tileColor: '#221a38',
      wallColor: '#3b2d61',
      accentColor: '#f472b6',
      ambientLight: 'gallery',
      music: 'chapter2',
      entryNarration: [
        { speaker: 'Narrador', text: 'Fibras douradas cortam a penumbra em ângulos silenciosos. Cada espelho parece esperar um único feixe firme.' },
        { speaker: 'Pythos', text: 'Aqui a luz não erra — só se dispersa quando alguém tenta acertar tudo com pressa.' }
      ],
      walkable: { x: 36, y: 74, w: 408, h: 158 },
      defaultSpawn: { x: 240, y: 204 },
      obstacles: [
        { x: 112, y: 114, w: 30, h: 30, label: 'Espelho L1', kind: 'mirror', color: '#4c3575' },
        { x: 112, y: 168, w: 30, h: 26, label: 'Pedestal L2', kind: 'pedestal', color: '#332452' },
        { x: 338, y: 114, w: 30, h: 30, label: 'Espelho R1', kind: 'mirror', color: '#4c3575' },
        { x: 338, y: 168, w: 30, h: 26, label: 'Pedestal R2', kind: 'pedestal', color: '#332452' },
        { x: 222, y: 146, w: 36, h: 26, label: 'Base do Prisma', kind: 'pedestal', color: '#3f2e66' }
      ],
      objects: [
        {
          id: 'pythos_gallery',
          type: 'npc',
          x: 176,
          y: 126,
          w: 28,
          h: 28,
          label: 'Pythos',
          icon: '🐍',
          requires: null,
          pythosHint: 'A placa à esquerda guarda a proporção exata do túnel. Leia com calma antes de mexer no console.',
          clue: null,
          enigma: null,
          dialogue: [
            {
              speaker: 'Pythos',
              text: 'A luz aqui não erra — só se assusta com a pressa. O Perfeccionista Silencioso travou tentando deixar tudo perfeito sozinho.'
            },
            {
              speaker: 'Pythos',
              text: 'Examine a placa no lado oeste para entender a grade. E se quiser um fôlego, o cristal a leste guarda uma memória de João Câmara.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'gal_plaque',
          type: 'clue',
          x: 60,
          y: 128,
          w: 28,
          h: 26,
          label: 'Placa do Túnel 3×3',
          icon: '📋',
          requires: null,
          pythosHint: 'Pense em linhas e colunas como um tabuleiro 3×3: os alvos não se contradizem quando a diagonal se alinha.',
          clue: {
            id: 'c2_regra_diagonal',
            title: 'Diagrama do Túnel 3×3',
            text: 'Grade óptica 3×3: alvos por LINHA = [2, 1, 2]; alvos por COLUNA = [1, 3, 1]. Nota gravada na moldura: a diagonal principal (↖, centro, ↘) permanece acesa e o canto inferior-esquerdo (↙) permanece apagado.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Perfeccionista Silencioso',
              text: 'Anota os sensores da grade 3×3 antes que o feixe oscile de novo:'
            },
            {
              speaker: 'Perfeccionista Silencioso',
              text: '• Linhas (topo → base): [ 2 , 1 , 2 ]\n• Colunas (esquerda → direita): [ 1 , 3 , 1 ]'
            },
            {
              speaker: 'Perfeccionista Silencioso',
              text: 'E tem uma marca quase invisível no canto da placa: toda a diagonal principal (↖ • ↘) brilha, enquanto o canto ↙ fica no escuro.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'gal_matrix_console',
          type: 'terminal',
          x: 224,
          y: 80,
          w: 32,
          h: 24,
          label: 'Console Matriz 3×3',
          icon: '🔆',
          requires: ['gal_plaque'],
          pythosHint: 'Se cada linha tem uma cota de luzes, somar todas as linhas dá o mesmo total que somar todas as colunas.',
          clue: {
            id: 'c2_matriz_ok',
            title: 'Túnel de Luzes Alinhado',
            text: 'Matriz 3×3 estabilizada com equilíbrio entre linhas [2, 1, 2] e colunas [1, 3, 1]. O feixe abriu a Abóbada Zero!'
          },
          enigma: {
            id: 'ch2_matriz_subpixel',
            type: 'matrix_grid',
            title: 'Túnel de Luzes 3×3 (Equilíbrio Óptico)',
            prompt: 'Com base nos sensores da placa, quantas luzes no total sustentam a matriz 3×3 (ou quantos nós formam a diagonal principal)?',
            terminalHint: 'LINHAS: [2, 1, 2]  |  COLUNAS: [1, 3, 1]  |  DIAGONAL: ↖ • ↘',
            placeholder: 'Informe o total ou a diagonal...',
            hint: 'Verifique a soma das cotas de linha — ou conte apenas os nós da diagonal principal.',
            rows: 3,
            cols: 3,
            rowTargets: [2, 1, 2],
            colTargets: [1, 3, 1],
            answers: ['5', 'CINCO', '3', 'TRES', 'TRÊS'],
            unlockRoom: 'vault',
            rewardArtifact: 'regua_prata',
            nextObjective: 'O feixe abriu a Abóbada Zero! Volte ao Corredor e desça até a Abóbada.'
          },
          dialogue: [
            {
              speaker: 'Perfeccionista Silencioso',
              text: 'Simetria perfeita... zero dispersão óptica! Ver o feixe acender porque trabalhamos juntos tira um peso enorme das minhas costas.'
            },
            {
              speaker: 'Perfeccionista Silencioso',
              text: 'A Abóbada Zero está aberta no Corredor Principal. Leve a Régua de Prata Pixelar com você!'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'gal_prism',
          type: 'lore',
          x: 392,
          y: 126,
          w: 28,
          h: 28,
          label: 'Prisma de João Câmara',
          icon: '💎',
          requires: null,
          pythosHint: 'Um pedacinho da nossa história: até de madrugada, a luz de João Câmara atravessa a serra e chega aqui no campus.',
          clue: {
            id: 'c2_lore_jc',
            title: 'Luz de João Câmara',
            text: 'O prisma central refrata o brilho dourado das torres eólicas e das estrelas do Mato Grande, simbolizando que cada calouro traz uma cor diferente para o curso.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Narrador',
              text: 'Ao tocar o cristal, sete cores suaves dançam pelas paredes escuras da galeria, lembrando o amanhecer sobre as serras e as pás eólicas de João Câmara.'
            },
            {
              speaker: 'Narrador',
              text: 'Uma gravação discreta brilha na base: "Nenhuma cor sozinha faz o arco-íris. É a soma de todas as luzes que transforma o IFRN Campus João Câmara em casa."'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'door_corridor',
          type: 'door',
          x: 222,
          y: 212,
          w: 36,
          h: 20,
          label: 'Corredor',
          icon: '🚪',
          requires: null,
          pythosHint: 'Saia pelo Corredor Principal para descer até a Abóbada Zero.',
          clue: null,
          enigma: null,
          dialogue: null,
          targetRoom: 'corridor',
          spawnX: 348,
          spawnY: 110
        }
      ]
    },

    /* ══════════════════════════════════════════════════════════════════════
       3. ABÓBADA ZERO — Capítulo 2 (Ato IV)
       Câmara circular com o monólito central de memória não-volátil.
    ══════════════════════════════════════════════════════════════════════ */
    vault: {
      id: 'vault',
      chapter: 'ch2',
      act: 'Ato IV',
      name: 'ABÓBADA ZERO',
      subtitle: 'Câmara do Monólito de Memória',
      floorColor: '#1a0f18',
      tileColor: '#291726',
      wallColor: '#4a2644',
      accentColor: '#fb7185',
      ambientLight: 'vault',
      music: 'twist',
      entryNarration: [
        { speaker: 'Narrador', text: 'O silêncio da Abóbada Zero pesa nos ouvidos. O monólito central pulsa em vermelho-rubi, como um coração antigo.' },
        { speaker: 'Pythos', text: 'Ssss... Aqui dorme o arquivo com data de 18/12/2030. Não tenha medo do que o silício gravou.' }
      ],
      walkable: { x: 36, y: 74, w: 408, h: 158 },
      defaultSpawn: { x: 240, y: 204 },
      obstacles: [
        { x: 212, y: 128, w: 56, h: 34, label: 'Monólito Central', kind: 'monolith', color: '#2b182e' },
        { x: 112, y: 156, w: 24, h: 24, label: 'Duto Criogênico A', kind: 'pylon', color: '#3b2442' },
        { x: 344, y: 156, w: 24, h: 24, label: 'Duto Criogênico B', kind: 'pylon', color: '#3b2442' }
      ],
      objects: [
        {
          id: 'pythos_vault',
          type: 'npc',
          x: 162,
          y: 118,
          w: 28,
          h: 28,
          label: 'Pythos',
          icon: '🐍',
          requires: null,
          pythosHint: 'O Espírito Livre deixou um cartão gasto no lado esquerdo da câmara. Ele é a chave para ler os pares gravados no monólito.',
          clue: null,
          enigma: null,
          dialogue: [
            {
              speaker: 'Pythos',
              text: 'Ssss... Chegamos ao coração do subsolo. O monólito à frente guarda um arquivo datado de 18/12/2030.'
            },
            {
              speaker: 'Pythos',
              text: 'As letras estão escondidas em pares hexadecimais. Procure a tabela deixada a oeste antes de encarar a fechadura.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'vault_cheatcard',
          type: 'clue',
          x: 60,
          y: 118,
          w: 28,
          h: 24,
          label: 'Cartão-Colinha ASCII',
          icon: '🗂️',
          requires: null,
          givesItem: {
            id: 'item_cartao_ascii',
            name: 'Cartão ASCII',
            icon: '🗂️',
            desc: 'Tabela hexadecimal de bolso: 45=E | 48=H | 4C=L | 4F=O | 50=P | 53=S | 54=T | 59=Y.'
          },
          pythosHint: 'Substitua cada par hexadecimal na ordem exata em que aparece na trava ou na assinatura.',
          clue: {
            id: 'c2_tabela_ascii',
            title: 'Tabela Hex → Letra',
            text: 'Cada par hexadecimal corresponde a uma letra ASCII: 45=E | 48=H | 4C=L | 4F=O | 50=P | 53=S | 54=T | 59=Y. Sequência da trava: 45 53 50 45 4C 48 4F. Assinatura no silício: 50 59 54 48.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Espírito Livre',
              text: 'Achei este cartão na gaveta do rack! Cada par de dois dígitos representa uma única letra da tabela ASCII:'
            },
            {
              speaker: 'Espírito Livre',
              text: '45 = E  |  48 = H  |  4C = L  |  4F = O\n50 = P  |  53 = S  |  54 = T  |  59 = Y'
            },
            {
              speaker: 'Visionário Idealista',
              text: 'A trava principal exige: 45 53 50 45 4C 48 4F. E a assinatura gravada logo abaixo diz: 50 59 54 48. Agora é contigo no terminal!'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'vault_cipher_terminal',
          type: 'terminal',
          x: 224,
          y: 80,
          w: 32,
          h: 24,
          label: 'Terminal da Cifra',
          icon: '🔐',
          requires: ['vault_cheatcard'],
          pythosHint: 'Consulte o Cartão ASCII no inventário ou no caderno de pistas e decifre os pares letra por letra.',
          clue: {
            id: 'c2_dump_hex',
            title: 'PROTOCOLO_ESPELHO.MEM',
            text: 'Trava e assinatura reveladas! Nunca houve invasão externa: o sistema refletiu a luz e a sombra da turma 2027.1.'
          },
          enigma: {
            id: 'ch2_assinatura_espelho',
            type: 'code_input',
            title: 'Fechadura Hexadecimal do Núcleo',
            prompt: 'Decodifique a trava hexadecimal de 7 pares (ou a assinatura de 4 pares) usando o Cartão ASCII.',
            terminalHint: '45 53 50 45 4C 48 4F  |  ASSINATURA: 50 59 54 48',
            placeholder: 'Digite a palavra decifrada...',
            hint: 'Cada par corresponde exatamente a uma letra na tabela do Cartão ASCII.',
            answers: ['ESPELHO', 'PYTH', 'PROTOCOLO_ESPELHO'],
            unlockRoom: 'rooftop',
            rewardArtifact: 'bussola_livre',
            nextObjective: 'O acesso ao Terraço abriu! Visite o Arquivo Simbólico à direita e depois suba.'
          },
          dialogue: [
            {
              speaker: 'Narrador',
              text: 'SILÊNCIO ABSOLUTO. Todas as ventoinhas param ao mesmo tempo. No visor de quartzo surge o arquivo: "PROTOCOLO_ESPELHO.MEM — Assinatura: PYTH — Compilado em 18/12/2030 às 23h59".'
            },
            {
              speaker: 'Visionário Idealista',
              text: '18 de dezembro de 2030... a noite da formatura da nossa turma INFOJC 2027.1! Esse protocolo foi enviado do nosso próprio futuro. O Terraço acaba de destravar!'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'vault_archive',
          type: 'choice',
          x: 386,
          y: 118,
          w: 30,
          h: 26,
          label: 'Arquivo do Núcleo',
          icon: '⚖️',
          requires: ['vault_cipher_terminal'],
          pythosHint: 'Não existe escolha errada aqui — escolha o valor que mais combina com a sua jornada: Liberdade ou Futuro!',
          clue: {
            id: 'c2_dilema',
            title: 'Dilema do Protocolo Espelho',
            text: 'Entre fraturar as travas em nome da LIBERDADE ou preservar o farol de 2030 em nome do FUTURO, sua escolha define o tom da cena final no Terraço.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Espírito Livre',
              text: 'Você ouviu o arquivo... Temos uma escolha simbólica antes de subir ao Terraço:'
            },
            {
              speaker: 'Dilema do Núcleo',
              text: 'Você prefere FRATURAR as amarras para escrever o caminho sem roteiro (Liberdade) ou PRESERVAR o farol de 18/12/2030 como guia (Futuro)?',
              choices: [
                {
                  id: 'liberdade',
                  label: 'Liberdade — Código Sem Correntes',
                  endingKey: 'liberdade',
                  reply: 'Espírito Livre sorri: "Então ninguém escreve a nossa história no nosso lugar! Vamos celebrar lá em cima no Terraço."'
                },
                {
                  id: 'futuro',
                  label: 'Futuro — O Farol de 2030',
                  endingKey: 'futuro',
                  reply: 'Visionário Idealista assente com brilho nos olhos: "Vamos honrar o chamado de 2030 e decifrá-lo juntos! Nos vemos sob as estrelas."'
                }
              ]
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'door_corridor',
          type: 'door',
          x: 222,
          y: 212,
          w: 36,
          h: 20,
          label: 'Corredor',
          icon: '🚪',
          requires: null,
          pythosHint: 'Volte ao Corredor Principal e siga à direita até o Terraço!',
          clue: null,
          enigma: null,
          dialogue: null,
          targetRoom: 'corridor',
          spawnX: 348,
          spawnY: 192
        }
      ]
    },

    /* ══════════════════════════════════════════════════════════════════════
       4. TERRAÇO / SAÍDA — Final 2030
       Céu estrelado de João Câmara, projeção de 2030 e cápsula da turma.
    ══════════════════════════════════════════════════════════════════════ */
    rooftop: {
      id: 'rooftop',
      chapter: 'ch2',
      act: 'Final 2030',
      name: 'TERRAÇO / SAÍDA',
      subtitle: 'Céu de João Câmara • Projeção 18/12/2030',
      floorColor: '#091020',
      tileColor: '#0f1a33',
      wallColor: '#1d2f54',
      accentColor: '#fbbf24',
      ambientLight: 'rooftop',
      music: 'victory',
      entryNarration: [
        { speaker: 'Narrador', text: 'O vento noturno de João Câmara sopra limpo sobre a laje. Lá em cima, o céu parece escrito à mão em estrelas douradas.' },
        { speaker: 'Pythos', text: 'Você chegou ao topo sem quebrar o próprio reflexo. Explore cada canto deste terraço antes de selar a noite.' }
      ],
      walkable: { x: 36, y: 82, w: 408, h: 150 },
      defaultSpawn: { x: 75, y: 160 },
      obstacles: [
        { x: 164, y: 82, w: 152, h: 16, label: 'Parapeito Norte', kind: 'parapet', color: '#243a63' },
        { x: 360, y: 108, w: 38, h: 32, label: 'Base da Antena', kind: 'antenna', color: '#293f66' },
        { x: 96, y: 192, w: 60, h: 18, label: 'Mureta Sul', kind: 'parapet', color: '#243a63' }
      ],
      objects: [
        {
          id: 'pythos_rooftop',
          type: 'npc',
          x: 226,
          y: 124,
          w: 28,
          h: 28,
          label: 'Pythos (Final 2030)',
          icon: '🐍',
          requires: null,
          pythosHint: 'Olhe o Telescópio e a Cápsula do Tempo se quiser guardar cada memória desta madrugada antes de encerrar!',
          clue: {
            id: 'c2_final_2030',
            title: 'Relíquia de Pythos — 2030',
            text: 'Os 13 artefatos ressoam juntos sob o céu de João Câmara. O Slot #14 guarda seu nome para o próximo passo: Capítulo 3 — A Ponte da Matrícula.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Pythos',
              text: 'Olhe para cima, Explorador... O céu estrelado de João Câmara é o mesmo, mas agora os 13 artefatos brilham como uma constelação inteira.'
            },
            {
              speaker: 'Pythos',
              text: 'Em 18 de dezembro de 2030, às 23h59, uma projeção dourada desenha 14 silhuetas na noite da formatura da INFOJC 2027.1. Os 12 arquétipos, eu... e o Slot #14 com o seu nome.'
            },
            {
              speaker: 'Pythos',
              text: 'Obrigado por não ter medo do próprio reflexo. Receba a Relíquia de Pythos! Nossa jornada só está começando — próximo destino: Capítulo 3, A Ponte da Matrícula.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'roof_telescope',
          type: 'lore',
          x: 112,
          y: 106,
          w: 28,
          h: 28,
          label: 'Telescópio 2030',
          icon: '🔭',
          requires: null,
          pythosHint: 'Aproxime-se do telescópio para espiar as luzes do horizonte de 2030.',
          clue: {
            id: 'c2_horizonte_2030',
            title: 'Horizonte de 2030',
            text: 'Pela lente, as luzes de João Câmara se misturam a um reflexo de 2030: a turma INFOJC 2027.1 reunida com projetos prontos e o sorriso de quem venceu o primeiro ano.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Visionário Idealista',
              text: 'Olha pela lente! Além das turbinas eólicas girando calmas sob a lua, dá pra sentir o quanto a gente ainda vai crescer até 2030.'
            },
            {
              speaker: 'Narrador',
              text: 'A projeção da data "18/12/2030" brilha suavemente sobre o horizonte. Não parece um aviso sombrio — parece um convite.'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'roof_capsule',
          type: 'lore',
          x: 348,
          y: 174,
          w: 30,
          h: 26,
          label: 'Cápsula INFOJC 2027.1',
          icon: '⏳',
          requires: null,
          isFinale: true,
          givesItem: {
            id: 'item_chave_2030',
            name: 'Chave 2030',
            icon: '🗝️',
            desc: 'Selo dourado retirado da Cápsula INFOJC 2027.1 — destinada a abrir o reencontro em 18/12/2030.'
          },
          pythosHint: 'Essa cápsula guarda uma promessa da turma caloura para a formatura em 2030.',
          clue: {
            id: 'c2_capsula_2027',
            title: 'Cápsula do Tempo INFOJC 2027.1',
            text: 'Mensagem lacrada no terraço: "Para quem abrir isso em 18/12/2030 — obrigado por não desistir no primeiro bug, na primeira prova e na primeira dúvida."'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Narrador',
              text: 'Uma caixa metálica selada com fita dourada traz gravado na tampa: "CÁPSULA DO TEMPO — TURMA INFOJC 2027.1".'
            },
            {
              speaker: 'Todos os Arquétipos',
              text: '"Abrir apenas na formatura de 18/12/2030: nunca esqueçam que aprender a programar também é aprender a caminhar em grupo."'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'egg_comissao_5',
          type: 'lore',
          x: 404,
          y: 194,
          w: 24,
          h: 22,
          label: 'Placa Secreta das Estrelas',
          icon: '✨',
          requires: null,
          easterEgg: {
            id: 'egg_comissao_5',
            title: 'Constelação #05 — Comissão de INFO',
            text: 'Placa gravada sob a antena: "A quem olhou além do óbvio — a turma INFOJC 2027.1 nunca precisou de permissão para sonhar alto. Ass.: Comissão de INFO."'
          },
          pythosHint: 'Um brilho discreto no canto sudeste do terraço não pertence a nenhum satélite...',
          clue: {
            id: 'c2_egg_comissao_5',
            title: 'Easter Egg: Placa da Comissão (#05)',
            text: 'Uma constelação gravada à mão pela Comissão de INFO no canto do terraço, celebrando quem explora cada pixel.'
          },
          enigma: null,
          dialogue: [
            {
              speaker: 'Placa Gravada',
              text: '[EASTER EGG • COMISSÃO DE INFO #05] Sob o brilho da antena, letras miúdas foram riscadas na pedra do parapeito.'
            },
            {
              speaker: 'Comissão de INFO',
              text: '"Para cada calouro que procurou nos cantos do mapa: a maior constante deste campus nunca foi o código — foi quem programou ao seu lado. Nos vemos em 2030!"'
            }
          ],
          targetRoom: null,
          spawnX: null,
          spawnY: null
        },
        {
          id: 'door_corridor',
          type: 'door',
          x: 36,
          y: 138,
          w: 22,
          h: 38,
          label: 'Corredor',
          icon: '🚪',
          requires: null,
          pythosHint: 'Você sempre pode voltar ao Corredor Principal para revisitar qualquer sala do campus.',
          clue: null,
          enigma: null,
          dialogue: null,
          targetRoom: 'corridor',
          spawnX: 400,
          spawnY: 150
        }
      ]
    }
  };
})();
