export const TRAPS_DATA = [
  {
    id: "trap_patio_fio",
    room: "campus",
    objectName: "Caixa de Energia Úmida",
    sfx: "glitch",
    deathTitle: "CURTO-CIRCUITO NO PÁTIO",
    deathMessage: "Você enfiou a mão numa caixa de energia debaixo de chuva. Até o pessoal da Comissão de INFO sabe que água + 220V não compila.",
    easterEgg: "Log do sistema: 'Calouro tentou debugar a rede elétrica no dedo. Resultado: tela azul instantânea.'"
  },
  {
    id: "trap_corredor_armario",
    room: "corridor",
    objectName: "Armário nº 13 (Com Cadeado Frouxo)",
    sfx: "door",
    deathTitle: "AVALANCHE DE PROVAS ANTIGAS",
    deathMessage: "Você puxou a porta do armário 13 sem olhar. Uma pilha de listas de Cálculo e apostilas de 2018 desabou na sua cabeça.",
    easterEgg: "Alguém da Comissão deixou um bilhete colado por dentro: 'Quem abrir sem ler o aviso paga o lanche da turma.'"
  },
  {
    id: "trap_lab01_pendrive",
    room: "lab01",
    objectName: "Pendrive 'NAO_ABRIR_DEFINITIVO.exe'",
    sfx: "glitch",
    deathTitle: "EXPLOIT DE CALOURO",
    deathMessage: "Você realmente espetou um pendrive desconhecido escrito 'NAO_ABRIR' no computador do laboratório? O terminal travou a sala e derrubou sua sessão.",
    easterEgg: "Pythos sussurra: 'Regra 1 da Informática no IFJC: nunca confie em um pendrive achado no chão.'"
  },
  {
    id: "trap_server_rack",
    room: "server",
    objectName: "Botão Vermelho 'RESET GERAL'",
    sfx: "glitch",
    deathTitle: "APAGÃO NO CAMPUS",
    deathMessage: "Você apertou o único botão vermelho piscando na sala de servidores. O ar-condicionado parou, as luzes caíram e o protocolo de contenção te ejetou.",
    easterEgg: "Aviso na tela preta: 'Parabéns, você derrubou o SUAP e o Wi-Fi do campus ao mesmo tempo.'"
  },
  {
    id: "trap_gallery_laser",
    room: "gallery",
    objectName: "Feixe Óptico Instável",
    sfx: "glitch",
    deathTitle: "FORA DE SINCRONIA",
    deathMessage: "Você cruzou a matriz óptica antes de alinhar o padrão. O sensor de intrusão disparou o bloqueio de emergência.",
    easterEgg: "Registro da câmera: 'Tentou passar correndo que nem em filme de ação.'" // Nota: PDF cortou o final desta frase na pág. 7
  }
];

if (typeof window !== 'undefined') window.TRAPS_DATA = TRAPS_DATA;
