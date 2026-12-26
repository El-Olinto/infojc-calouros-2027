/* Crônicas do IFJC: O Despertar do Código — Conquistas Investigativas & Saga (14 conquistas) */
(function (root) {
  'use strict';

  const LIST = [
    {
      id: 'tutorial_clear',
      title: 'Iniciado das 23h57',
      icon: '🌧️',
      desc: 'Concluiu o Prólogo Tutorial e abriu a Porta 27 sob tempestade.',
      xp: 100
    },
    {
      id: 'first_step',
      title: 'Primeiro Sinal',
      icon: '⚡',
      desc: 'Iniciou o Capítulo 1 e captou a primeira transmissão oculta dos corredores do IFJC.',
      xp: 50
    },
    {
      id: 'first_enigma',
      title: 'Quebrador de Cifras',
      icon: '🔐',
      desc: 'Decifrou seu primeiro enigma investigativo sem protocolo de contorno.',
      xp: 100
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
      id: 'master_detective',
      title: 'Detetive do IFJC',
      icon: '📓',
      desc: 'Catalogou 10 ou mais pistas confidenciais no Dossiê e resolveu 5+ enigmas.',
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
      id: 'mirror_witness',
      title: 'Testemunha de 2030',
      icon: '🪞',
      desc: 'Desbloqueou PROTOCOLO_ESPELHO.MEM e descobriu o Slot #14.',
      xp: 300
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

  const BY_ID = LIST.reduce(function (acc, item) {
    acc[item.id] = item;
    return acc;
  }, {});

  function toSet(input) {
    if (!input) return new Set();
    if (input instanceof Set) return input;
    if (Array.isArray(input)) {
      return new Set(
        input
          .map(function (entry) {
            if (entry && typeof entry === 'object') {
              return entry.id || entry.key || entry;
            }
            return entry;
          })
          .filter(function (v) {
            return v !== undefined && v !== null && v !== '';
          })
      );
    }
    if (typeof input === 'object') {
      return new Set(
        Object.keys(input).filter(function (k) {
          return Boolean(input[k]);
        })
      );
    }
    return new Set();
  }

  function countCollection(input) {
    if (typeof input === 'number' && Number.isFinite(input)) {
      return Math.max(0, input);
    }
    return toSet(input).size;
  }

  function hasChapter(chaptersSet, rawChapters, num) {
    if (typeof rawChapters === 'number') {
      return num > 0 && rawChapters >= num;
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
    const flags = safeState.flags && typeof safeState.flags === 'object' ? safeState.flags : {};
    const artifacts = toSet(safeState.artifacts);
    const chapters = toSet(safeState.chaptersCompleted);
    const enigmas = toSet(safeState.enigmasSolved);
    const enigmaCount = countCollection(safeState.enigmasSolved);
    const clueSource =
      safeState.clues !== undefined
        ? safeState.clues
        : safeState.cluesFound !== undefined
          ? safeState.cluesFound
          : safeState.dossier;
    const clueCount = countCollection(clueSource);

    const ch0Done = Boolean(
      safeState.tutorialDone ||
        flags.tutorialDone ||
        hasChapter(chapters, safeState.chaptersCompleted, 0) ||
        chapters.has('prologo') ||
        chapters.has('tutorial')
    );
    const ch1Done = hasChapter(chapters, safeState.chaptersCompleted, 1);
    const ch2Done = hasChapter(chapters, safeState.chaptersCompleted, 2);
    const artifactCount = artifacts.size;
    const unlocked = [];

    if (ch0Done) {
      unlocked.push('tutorial_clear');
    }
    if (safeState.started || ch0Done || ch1Done || ch2Done || artifactCount > 0) {
      unlocked.push('first_step');
    }
    if (enigmaCount >= 1) {
      unlocked.push('first_enigma');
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
    if (enigmaCount >= 5 && clueCount >= 10) {
      unlocked.push('master_detective');
    }
    if (artifacts.has('reliquia_pythos')) {
      unlocked.push('oracle_blessing');
    }
    if (
      enigmas.has('ch2_assinatura_espelho') ||
      ch2Done ||
      Boolean(flags.mirrorWitness || flags.protocoloEspelhoUnlocked)
    ) {
      unlocked.push('mirror_witness');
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

  function check(state) {
    const safeState = state && typeof state === 'object' ? state : {};
    const alreadyUnlocked = toSet(safeState.achievements);
    const unlockedIds = evaluate(safeState);
    const newlyUnlocked = [];

    for (let i = 0; i < unlockedIds.length; i += 1) {
      const id = unlockedIds[i];
      if (!alreadyUnlocked.has(id) && BY_ID[id]) {
        const meta = BY_ID[id];
        newlyUnlocked.push({
          id: meta.id,
          title: meta.title,
          desc: meta.desc,
          icon: meta.icon,
          xp: meta.xp
        });
      }
    }

    return newlyUnlocked;
  }

  root.StoryAchievements = {
    LIST,
    evaluate,
    check
  };
})(typeof window !== 'undefined' ? window : globalThis);
