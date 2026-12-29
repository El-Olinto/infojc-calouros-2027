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
  }
  // Nota: As questões q06–q15 foram truncadas na pág. 9 do PDF (q06 aparece apenas com
  // id: "q06", category: "Hardware" e o início do enunciado, sem opções/resposta).
  // Adicione q06–q15 aqui quando disponíveis sem precisar alterar a lógica do jogo.
  // Observação da pág. 8 do PDF: a questão q09 já deve usar correctIndex: 2.
];

if (typeof window !== 'undefined') window.SURVIVAL_QUIZ_BANK = SURVIVAL_QUIZ_BANK;
