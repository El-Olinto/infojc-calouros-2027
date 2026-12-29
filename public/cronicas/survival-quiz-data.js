export const SURVIVAL_QUIZ_BANK = [
  {
    id: "q01",
    category: "Binário",
    question: "Em um sistema de 4 bits (pesos 8, 4, 2, 1), qual número decimal é representado pela sequência binária 1011?",
    options: ["9", "11", "13", "14"],
    correctIndex: 1,
    pythosComment: "8 + 0 + 2 + 1 = 11. O básico para sobreviver no laboratório."
  },
  {
    id: "q02",
    category: "Redes",
    question: "Qual endereço IPv4 é universalmente reservado para 'loopback' (apontar para a própria máquina local)?",
    options: ["192.168.0.1", "10.0.0.1", "127.0.0.1", "255.255.255.0"],
    correctIndex: 2,
    pythosComment: "127.0.0.1 — não há lugar como o próprio host."
  },
  {
    id: "q03",
    category: "Lógica",
    question: "Se TODA porta azul leva a um corredor, e NENHUM laboratório é um corredor, o que podemos concluir com certeza?",
    options: [
      "Algumas portas azuis levam a laboratórios",
      "Nenhuma porta azul leva diretamente a um laboratório",
      "Todo corredor tem uma porta azul",
      "Os laboratórios não têm portas"
    ],
    correctIndex: 1,
    pythosComment: "Silogismo limpo. Sem espaço para chute."
  },
  {
    id: "q04",
    category: "Sequência",
    question: "Observe a sequência: 3, 7, 15, 31, 63, ... Qual é o próximo número?",
    options: ["95", "126", "127", "129"],
    correctIndex: 2,
    pythosComment: "Cada termo é (2 × anterior) + 1. 63 × 2 + 1 = 127."
  },
  {
    id: "q05",
    category: "Criptografia",
    question: "Em uma Cifra de César que avança 3 letras no alfabeto (A→D, B→E), a palavra 'LIR' decodificada (voltando 3 letras) significa:",
    options: ["IFO", "IFL", "JGO", "HEN"],
    correctIndex: 0,
    pythosComment: "L(-3)=I, I(-3)=F, R(-3)=O. Atenção aos detalhes."
  },
  {
    id: "q06",
    category: "Hardware",
    question: "Qual componente é responsável por armazenar temporariamente os dados dos programas em execução e perde tudo quando a energia acaba?",
    options: ["HD/SSD", "Memória RAM", "Fonte de alimentação", "Placa de rede"],
    correctIndex: 1,
    pythosComment: "Memória RAM — volátil como a atenção de quem abre 40 abas no navegador."
  },
  {
    id: "q07",
    category: "Redes",
    question: "Qual protocolo garante a entrega ordenada e confiável dos pacotes na internet (ex.: carregamento de páginas)?",
    options: ["UDP", "ICMP", "TCP", "ARP"],
    correctIndex: 2,
    pythosComment: "TCP aperta a mão antes de conversar. Educação de protocolo."
  },
  {
    id: "q08",
    category: "Segurança",
    question: "Você recebeu um e-mail urgente pedindo sua senha do SUAP através de um link suspeito. Qual é o nome desse ataque?",
    options: ["Phishing", "Overclock", "Ping flood", "Defrag"],
    correctIndex: 0,
    pythosComment: "Phishing: a isca brilha, mas o anzol não perdoa."
  },
  {
    id: "q09",
    category: "Algoritmos",
    question: "Em um laço de repetição (loop) sem condição de parada verdadeira, o que acontece com o programa?",
    options: [
      "Ele desliga o computador imediatamente",
      "Ele apaga o código-fonte",
      "Ele entra em loop infinito",
      "Ele corrige os bugs automaticamente"
    ],
    correctIndex: 2,
    pythosComment: "Loop infinito — exatamente onde eu queria te deixar."
  },
  {
    id: "q10",
    category: "Sistemas Operacionais",
    question: "No terminal Linux/macOS, qual comando lista os arquivos da pasta atual?",
    options: ["cd", "ls", "rm", "mkdir"],
    correctIndex: 1,
    pythosComment: "ls mostra o terreno. Cuidado para nunca confundir com rm."
  },
  {
    id: "q11",
    category: "Web",
    question: "Qual linguagem é usada principalmente para definir a estrutura semântica de uma página web (títulos, parágrafos, botões)?",
    options: ["HTML", "CSS", "SQL", "Python"],
    correctIndex: 0,
    pythosComment: "HTML é o esqueleto; CSS é a roupa; JS é o que dá vida."
  },
  {
    id: "q12",
    category: "Lógica",
    question: "Em lógica booleana, qual é o resultado da expressão: (VERDADEIRO E FALSO) OU VERDADEIRO?",
    options: ["FALSO", "NULO", "VERDADEIRO", "ERRO DE SINTAXE"],
    correctIndex: 2,
    pythosComment: "O parêntese dá FALSO, mas o 'OU VERDADEIRO' salva a pátria."
  },
  {
    id: "q13",
    category: "Banco de Dados",
    question: "Qual comando SQL é usado para consultar e recuperar registros de uma tabela?",
    options: ["INSERT", "DELETE", "UPDATE", "SELECT"],
    correctIndex: 3,
    pythosComment: "SELECT para investigar, DELETE só se quiser ver o caos."
  },
  {
    id: "q14",
    category: "Git",
    question: "No Git, qual comando registra localmente um pacote de alterações com uma mensagem descritiva?",
    options: ["git commit", "git clone", "git init", "git status"],
    correctIndex: 0,
    pythosComment: "Um bom commit salva vidas — e notas de projeto."
  },
  {
    id: "q15",
    category: "Criptografia",
    question: "Na tabela ASCII, a letra 'A' maiúscula tem código decimal 65. Qual código representa a letra 'D'?",
    options: ["66", "67", "68", "69"],
    correctIndex: 2,
    pythosComment: "A=65, B=66, C=67, D=68. Contar nos dedos também é ciência."
  }
];

if (typeof window !== 'undefined') window.SURVIVAL_QUIZ_BANK = SURVIVAL_QUIZ_BANK;
