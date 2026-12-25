/* Crônicas do IFJC: O Despertar do Código — Conquistas & Teasers */
(function (root) {
  'use strict';

  const LIST = [
    {
      id: 'first_step',
      title: 'Primeiro Sinal',
      icon: '⚡',
      desc: 'Iniciou o Capítulo 1 e captou a primeira transmissão oculta dos corredores do IFJC.',
      xp: 50
    },
    {
      id: 'lab_unlocked',
      title: 'Chave do Lab 01',
      icon: '🗝️',
      desc: 'Recuperou a chave mestra e rompeu o lacre do lendário Laboratório 01.',
      xp: 100
    },
    {
      id: 'coffee_hero',
      title: 'Energia Infinita',
      icon: '☕',
      desc: 'Encontrou a Xícara de Obsidiana — combustível lendário das madrugadas de código.',
      xp: 100
    },
    {
      id: 'ch1_clear',
      title: 'Guardião da Meia-Noite',
      icon: '🌙',
      desc: 'Sobreviveu aos mistérios noturnos do campus e concluiu o Capítulo 1.',
      xp: 200
    },
    {
      id: 'logic_master',
      title: 'Mente de Silício',
      icon: '🧠',
      desc: 'Dominou a lógica pura ao conquistar o Prisma Lógico ou o Xadrez Real.',
      xp: 150
    },
    {
      id: 'team_spirit',
      title: 'Força da Turma',
      icon: '🤝',
      desc: 'Uniu a turma inteira reunindo a Antena da Turma, o Escudo Empático e o Selo do Acordo.',
      xp: 250
    },
    {
      id: 'oracle_blessing',
      title: 'Bênção de Pythos',
      icon: '🐍',
      desc: 'Foi reconhecido pelo Oráculo Pythos e recebeu sua relíquia ancestral.',
      xp: 200
    },
    {
      id: 'ch2_clear',
      title: 'Mestre dos Dados',
      icon: '📊',
      desc: 'Desvendou a rede oculta de informações do IFJC e concluiu o Capítulo 2.',
      xp: 300
    },
    {
      id: 'collector_half',
      title: 'Caçador de Relíquias',
      icon: '🧭',
      desc: 'Reuniu 6 ou mais artefatos lendários espalhados pela história.',
      xp: 250
    },
    {
      id: 'collector_all',
      title: 'Lenda do IFJC',
      icon: '🏆',
      desc: 'Coletou todos os 13 artefatos e gravou seu nome na história eterna do IFJC.',
      xp: 500
    }
  ];

  function toSet(input) {
    if (!input) return new Set();
    if (input instanceof Set) return input;
    if (Array.isArray(input)) return new Set(input);
    if (typeof input === 'object') {
      return new Set(Object.keys(input).filter((k) => Boolean(input[k])));
    }
    return new Set();
  }

  function hasChapter(chaptersSet, rawChapters, num) {
    if (typeof rawChapters === 'number') {
      return rawChapters >= num;
    }
    return (
      chaptersSet.has(num) ||
      chaptersSet.has(String(num)) ||
      chaptersSet.has('ch' + num) ||
      chaptersSet.has('cap' + num) ||
      chaptersSet.has('chapter' + num) ||
      chaptersSet.has('capitulo' + num)
    );
  }

  function evaluate(state) {
    const safeState = state && typeof state === 'object' ? state : {};
    const artifacts = toSet(safeState.artifacts);
    const chapters = toSet(safeState.chaptersCompleted);
    const ch1Done = hasChapter(chapters, safeState.chaptersCompleted, 1);
    const ch2Done = hasChapter(chapters, safeState.chaptersCompleted, 2);
    const artifactCount = artifacts.size;
    const unlocked = [];

    if (safeState.started || ch1Done || ch2Done || artifactCount > 0) {
      unlocked.push('first_step');
    }
    if (artifacts.has('chave_lab01')) {
      unlocked.push('lab_unlocked');
    }
    if (artifacts.has('xicara_obsidiana')) {
      unlocked.push('coffee_hero');
    }
    if (ch1Done) {
      unlocked.push('ch1_clear');
    }
    if (artifacts.has('prisma_logico') || artifacts.has('xadrez_real')) {
      unlocked.push('logic_master');
    }
    if (
      artifacts.has('antena_turma') &&
      artifacts.has('escudo_empatico') &&
      artifacts.has('selo_acordo')
    ) {
      unlocked.push('team_spirit');
    }
    if (artifacts.has('reliquia_pythos')) {
      unlocked.push('oracle_blessing');
    }
    if (ch2Done) {
      unlocked.push('ch2_clear');
    }
    if (artifactCount >= 6) {
      unlocked.push('collector_half');
    }
    if (artifactCount >= 13) {
      unlocked.push('collector_all');
    }

    return unlocked;
  }

  root.StoryAchievements = {
    LIST,
    evaluate
  };
})(typeof window !== 'undefined' ? window : globalThis);
