/**
 * Pythos, o Oráculo — Mascote Cobra Naja Animado 96x96 (Aprovado!)
 * Identidade Visual INFOJC 2027.1: Azul Blueprint, Ciano & Dourado.
 */
(function () {
  function getPythosSvg(mood = 'asking') {
    const safeMood = ['asking', 'thinking', 'reveal'].includes(mood) ? mood : 'asking';
    return `
      <div class="pythos-pixel-frame pythos-mood-${safeMood}">
        <img
          src="/assets/avatars/pythos_anim.gif"
          alt="Pythos, o Oráculo"
          class="pythos-pixel-img"
        />
      </div>
    `;
  }

  window.INFOJC_PYTHOS = {
    getPythosSvg,
  };
})();
