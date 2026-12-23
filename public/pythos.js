/**
 * Pythos, o Oráculo — Mascote Cobra Naja Animado (estilo Akinator)
 * Identidade Visual INFOJC 2027.1: Azul Blueprint (#1E4FA3 / #0D2554), Ciano (#38BDF8) & Dourado (#F8D872).
 * Suporta estados: 'asking' (perguntando), 'thinking' (analisando), 'reveal' (revelando arquétipo).
 */

(function () {
  function getPythosSvg(mood = 'asking') {
    const safeMood = ['asking', 'thinking', 'reveal'].includes(mood) ? mood : 'asking';
    return `
      <svg class="pythos-svg pythos-mood-${safeMood}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="Pythos, o Oráculo">
        <defs>
          <radialGradient id="pythos-aura" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.32"/>
            <stop offset="65%" stop-color="#1E4FA3" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#0D2554" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="pythos-hood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2563EB"/>
            <stop offset="55%" stop-color="#1E4FA3"/>
            <stop offset="100%" stop-color="#0D2554"/>
          </linearGradient>
          <linearGradient id="pythos-belly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#67E8F9"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </linearGradient>
          <linearGradient id="pythos-turban" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1E3A8A"/>
            <stop offset="50%" stop-color="#172554"/>
            <stop offset="100%" stop-color="#091534"/>
          </linearGradient>
          <linearGradient id="pythos-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="50%" stop-color="#F8D872"/>
            <stop offset="100%" stop-color="#CA8A04"/>
          </linearGradient>
          <radialGradient id="pythos-orb" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#E0F2FE"/>
            <stop offset="35%" stop-color="#38BDF8"/>
            <stop offset="80%" stop-color="#1D4ED8"/>
            <stop offset="100%" stop-color="#0B224B"/>
          </radialGradient>
        </defs>

        <!-- Aura mística de fundo -->
        <circle class="pythos-aura-ring" cx="120" cy="118" r="102" fill="url(#pythos-aura)"/>
        <circle class="pythos-orbit" cx="120" cy="118" r="94" fill="none" stroke="#F8D872" stroke-width="1.2" stroke-dasharray="5 9" opacity="0.45"/>

        <!-- Partículas / runas flutuantes -->
        <g class="pythos-particles" fill="#F8D872" font-family="monospace" font-weight="700">
          <text x="26" y="72" font-size="13" opacity="0.8">{ }</text>
          <text x="196" y="66" font-size="14" opacity="0.85">✦</text>
          <text x="28" y="156" font-size="12" fill="#67E8F9" opacity="0.8">01</text>
          <text x="200" y="152" font-size="14" fill="#67E8F9" opacity="0.85">?</text>
        </g>

        <!-- Corpo inteiro flutuante -->
        <g class="pythos-body-float">
          <!-- Cauda enrolada na base -->
          <path d="M52 204 C48 182 82 174 120 174 C158 174 192 182 188 204 C184 220 152 224 120 224 C88 224 56 220 52 204 Z" fill="url(#pythos-hood)" stroke="#F8D872" stroke-width="3"/>
          <path d="M68 198 C82 188 158 188 172 198" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
          <path d="M78 210 C96 203 144 203 162 210" fill="none" stroke="#F8D872" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>

          <!-- Capelo da Cobra Naja (aberto e imponente) -->
          <path d="M62 152 C44 126 46 86 72 68 C90 56 150 56 168 68 C194 86 196 126 178 152 C164 172 144 182 120 182 C96 182 76 172 62 152 Z" fill="url(#pythos-hood)" stroke="#38BDF8" stroke-width="3"/>
          <!-- Padrão místico dourado no capelo da naja -->
          <path d="M72 142 C60 122 64 96 80 84" fill="none" stroke="#F8D872" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
          <path d="M168 142 C180 122 176 96 160 84" fill="none" stroke="#F8D872" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
          <circle cx="72" cy="112" r="4.5" fill="#F8D872" opacity="0.85"/>
          <circle cx="168" cy="112" r="4.5" fill="#F8D872" opacity="0.85"/>

          <!-- Pescoço / Barriga segmentada (escama ciano) -->
          <path d="M96 122 L144 122 L148 182 C132 188 108 188 92 182 Z" fill="url(#pythos-belly)"/>
          <g stroke="#0D2554" stroke-width="2" opacity="0.45">
            <line x1="97" y1="136" x2="143" y2="136"/>
            <line x1="96" y1="150" x2="144" y2="150"/>
            <line x1="94" y1="164" x2="146" y2="164"/>
          </g>

          <!-- Cabeça da Cobra -->
          <g class="pythos-head">
            <path d="M82 96 C80 72 98 62 120 62 C142 62 160 72 158 96 C156 116 140 128 120 128 C100 128 84 116 82 96 Z" fill="#1E4FA3" stroke="#67E8F9" stroke-width="2.8"/>

            <!-- Língua bífida animada -->
            <path class="pythos-tongue" d="M120 124 L120 140 L114 147 M120 140 L126 147" fill="none" stroke="#FB7185" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Olhos expressivos -->
            <g class="pythos-eyes">
              <ellipse cx="103" cy="96" rx="9" ry="10" fill="#FEF08A"/>
              <ellipse cx="137" cy="96" rx="9" ry="10" fill="#FEF08A"/>
              <!-- Pupilas verticais de serpente -->
              <ellipse class="pythos-pupil" cx="103" cy="96" rx="3.2" ry="7.2" fill="#091534"/>
              <ellipse class="pythos-pupil" cx="137" cy="96" rx="3.2" ry="7.2" fill="#091534"/>
              <!-- Brilho nos olhos -->
              <circle cx="105.5" cy="92.5" r="2" fill="#FFFFFF"/>
              <circle cx="139.5" cy="92.5" r="2" fill="#FFFFFF"/>
              <!-- Pálpebras (usadas no piscar e no modo 'thinking') -->
              <path class="pythos-eyelid" d="M93 90 Q103 82 113 90" fill="none" stroke="#0D2554" stroke-width="3.2" stroke-linecap="round"/>
              <path class="pythos-eyelid" d="M127 90 Q137 82 147 90" fill="none" stroke="#0D2554" stroke-width="3.2" stroke-linecap="round"/>
            </g>

            <!-- Sobrancelhas expressivas -->
            <path class="pythos-brow-l" d="M93 83 Q103 77 112 83" fill="none" stroke="#F8D872" stroke-width="2.8" stroke-linecap="round"/>
            <path class="pythos-brow-r" d="M128 83 Q137 77 147 83" fill="none" stroke="#F8D872" stroke-width="2.8" stroke-linecap="round"/>

            <!-- Sorriso maroto de Oráculo + narinas -->
            <circle cx="114" cy="108" r="1.4" fill="#67E8F9"/>
            <circle cx="126" cy="108" r="1.4" fill="#67E8F9"/>
            <path d="M104 114 Q120 123 136 114" fill="none" stroke="#F8D872" stroke-width="2.8" stroke-linecap="round"/>

            <!-- Turbante Místico estilo Akinator -->
            <g class="pythos-turban">
              <path d="M74 72 C70 42 94 24 120 24 C146 24 170 42 166 72 C152 62 136 58 120 58 C104 58 88 62 74 72 Z" fill="url(#pythos-turban)" stroke="#F8D872" stroke-width="3"/>
              <!-- Dobras do turbante -->
              <path d="M80 56 C98 42 142 42 160 56" fill="none" stroke="#38BDF8" stroke-width="2.2" opacity="0.65"/>
              <path d="M88 42 C104 32 136 32 152 42" fill="none" stroke="#F8D872" stroke-width="2" opacity="0.75"/>
              <!-- Pena / adorno dourado no topo -->
              <path d="M120 26 C116 12 128 8 134 14 C128 18 124 22 120 26 Z" fill="url(#pythos-gold)"/>
              <!-- Broche / Joia-Chip Quântica na testa -->
              <polygon class="pythos-gem" points="120,44 130,56 120,68 110,56" fill="#38BDF8" stroke="#F8D872" stroke-width="2.6"/>
              <circle class="pythos-gem-core" cx="120" cy="56" r="3.5" fill="#FEF08A"/>
            </g>
          </g>

          <!-- Bola de Cristal Holográfica Flutuante -->
          <g class="pythos-orb-group">
            <ellipse cx="120" cy="204" rx="26" ry="7" fill="#091534" opacity="0.55"/>
            <circle cx="120" cy="182" r="22" fill="url(#pythos-orb)" stroke="#F8D872" stroke-width="2.8"/>
            <path d="M108 176 Q120 168 132 176" fill="none" stroke="#E0F2FE" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
            <text class="pythos-orb-symbol" x="120" y="187" text-anchor="middle" fill="#FEF08A" font-family="monospace" font-size="14" font-weight="700">✦</text>
          </g>
        </g>
      </svg>
    `;
  }

  window.INFOJC_PYTHOS = {
    getPythosSvg,
  };
})();
