// Schematic diagrams drawn from the ancient descriptions. None is to scale.
const FIG = (() => {
  const wood = '#c98a4b', woodD = '#8a5527', earth = '#8b5a3c', earthD = '#5e3724', stone = '#c9bdb0', water = '#3f8fb0', sky = '#bfe3ee', grass = '#7d9150';
  const r = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
  const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const l = (x1, y1, x2, y2, c, w = 1, e = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${e}/>`;
  const t = (x, y, s, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
  const svg = (h, label, b) => `<svg viewBox="0 0 362 ${h}" role="img" aria-label="${label}">${b}</svg>`;
  const arrow = (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (d) => `${x2 - 11 * Math.cos(a + d)},${y2 - 11 * Math.sin(a + d)}`; return l(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a), c, 3) + `<polygon points="${x2},${y2} ${q(.5)} ${q(-.5)}" fill="${c}"/>`; };
  const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  const SKYC = '#8fdcf5';
  return {
    alesiaPlan: { t: 'Alesia: the hill, the rivers and the two rings', cap: 'North at the top. A sketch from Caesar’s description and the excavated site, not a survey. Hills and lines are simplified.',
      svg: svg(300, 'Plan of the siege of Alesia', (() => {
        const hill = (x, y, a, b, f = '#8a9a58') => `<ellipse cx="${x}" cy="${y}" rx="${a + 7}" ry="${b + 6}" fill="#6d7d43"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
        const riv = d => p(d, 'none', 'stroke="#3f8fb0" stroke-width="5" stroke-linecap="round"');
        return r(0, 0, 362, 300, '#536235') + r(0, 60, 82, 200, '#75854a') + hill(118, 58, 34, 20) + hill(230, 48, 48, 22) + hill(322, 140, 30, 34) + hill(222, 252, 66, 24) +
          riv('M362 96Q270 88 200 100T104 112Q74 120 58 128') + riv('M362 214Q280 198 200 206T100 196Q76 190 56 180') + riv('M70 0Q50 70 56 128T48 300') +
          `<path d="M84 76Q180 74 288 98Q300 150 284 206Q190 224 92 212Q66 150 84 76Z" fill="none" stroke="#ffc23d" stroke-width="3.5"/>` +
          `<path d="M66 40Q190 0 336 88Q350 160 318 226Q220 296 78 240Q36 150 66 40Z" fill="none" stroke="#ffc23d" stroke-width="3.5" stroke-dasharray="9 5"/>` +
          hill(190, 152, 66, 24, '#e2cfa4') + `<text x="190" y="150" text-anchor="middle" style="fill:#4d1110;font-weight:700;font-size:16px">Alesia</text><text x="190" y="166" text-anchor="middle" style="fill:#4d1110">80,000 inside</text>` +
          arrow(4, 172, 60, 160, '#8fdcf5') + arrow(112, 26, 112, 62, '#8fdcf5') + arrow(132, 138, 98, 124, '#8fdcf5') +
          t(4, 194, 'relief', 'start') + t(4, 209, 'army', 'start') + t(130, 18, 'Mont Réa, last attack', 'start') + t(300, 88, 'Ose', 'end') + t(300, 218, 'Oserain', 'end') + t(6, 282, 'Brenne', 'start') +
          t(222, 256, 'Flavigny hill') + t(356, 292, 'inner ring 11 miles, outer 14', 'end', 'la');
      })()) },

    gergoviaPlan: { t: 'Gergovia: where the attack went wrong', cap: 'North at the top. A sketch after BG 7.36 and 7.44–51, not to scale. The camps were found by excavation.',
      svg: svg(290, 'Plan of the attack on Gergovia',
        r(0, 0, 362, 290, '#5f7040') + p('M40 60Q120 20 250 36Q330 50 316 104Q290 142 160 140Q50 138 40 60Z', '#7f8f50') + p('M66 66Q130 40 240 50Q300 62 290 94Q260 118 160 116Q76 114 66 66Z', '#e2cfa4') +
        `<path d="M66 66Q130 40 240 50Q300 62 290 94Q260 118 160 116Q76 114 66 66Z" fill="none" stroke="#6d1b19" stroke-width="4"/>` +
        `<text x="178" y="80" text-anchor="middle" style="fill:#4d1110;font-weight:700;font-size:16px">Gergovia</text><text x="178" y="97" text-anchor="middle" style="fill:#4d1110">about 350 m above the plain</text>` +
        p('M0 262Q120 236 220 258T362 240', 'none', 'stroke="#3f8fb0" stroke-width="5"') + r(276, 188, 56, 34, '#ffc23d') + r(124, 196, 30, 24, '#ffc23d') + l(154, 208, 276, 204, '#ffc23d', 4) + 
        arrow(144, 192, 156, 124, '#ffc23d') + arrow(214, 120, 196, 176, '#8fdcf5') + arrow(58, 104, 118, 124, '#8fdcf5') +
        t(304, 240, 'large camp') + t(116, 212, 'small camp', 'end') + t(214, 224, 'double trench') + t(222, 160, 'Gauls run back', 'start') + t(134, 160, 'uphill attack', 'end') + t(6, 254, 'Auzon', 'start') + t(4, 16, 'The recall signal is not heard across the valley.', 'start')) },

    corvus: { t: 'The raven: a bridge with a beak', cap: 'After Polybius 1.22. Not to scale. Some historians think that its weight made ships unstable in storms.',
      svg: svg(250, 'Side view of a Roman ship using the corvus',
        r(0, 0, 362, 180, '#bfe3ee') + r(0, 172, 362, 78, '#3f8fb0') + p('M4 140H168L184 124L176 190H26Z', '#8a5527') + p('M4 140H170V146H6Z', '#dca267') + p('M362 140H232L214 126L226 190H362Z', '#54606b') + p('M362 140H232V146H362Z', '#8fdcf5') +
        times(6, i => l(24 + i * 22, 160, 12 + i * 22, 212, '#dca267', 3)) + times(5, i => l(256 + i * 22, 160, 268 + i * 22, 212, '#c4ccd4', 3)) +
        r(146, 46, 8, 94, woodD) + p('M150 132L262 120L262 128L150 140Z', wood) + l(152, 50, 258, 120, '#4d1110', 2) + p('M250 122h12l-6 34z', '#33393f') +
        times(4, i => `<circle cx="${166 + i * 20}" cy="${112 - i * 2}" r="6" fill="#6d1b19"/><rect x="${160 + i * 20}" y="${118 - i * 2}" width="12" height="13" fill="#6d1b19"/>`) +
        `<g style="fill:#3a0d0c"><text x="138" y="60" text-anchor="end" style="fill:#3a0d0c">pole, 24 feet</text><text x="216" y="66" style="fill:#3a0d0c">bridge, 36 feet</text><text x="270" y="112" style="fill:#3a0d0c">iron spike</text></g>` +
        t(60, 240, 'Roman ship', 'middle', 'la') + t(300, 240, 'Carthaginian ship')) },

    trasimene: { t: 'The trap by the lake', cap: 'North at the top, after Livy 22.4 and Polybius 3.83. The ancient shoreline and the exact field are debated.',
      svg: svg(270, 'Plan of the battle of Lake Trasimene',
        r(0, 0, 362, 270, '#6f8045') + p('M0 0H362V120Q330 110 316 78Q250 40 180 48T60 82Q40 108 0 104Z', '#4d5c30') + p('M0 158Q40 140 86 162T190 178T290 170T362 150V270H0Z', water) +
        p('M6 134Q50 122 90 144T190 160T296 150', 'none', 'stroke="#ffc23d" stroke-width="9" stroke-linecap="round"') +
        r(300, 104, 14, 44, SKYC) + r(318, 104, 14, 44, SKYC) + times(5, i => r(104 + i * 36, 76 + Math.abs(i - 2) * 5, 26, 10, SKYC)) + r(24, 96, 34, 12, SKYC) +
        arrow(42, 112, 46, 124, '#fff') + arrow(140, 94, 144, 142, '#fff') + arrow(212, 94, 212, 146, '#fff') + arrow(296, 128, 270, 146, '#fff') +
        t(181, 66, 'light troops and Gauls in the hills') + t(8, 88, 'cavalry', 'start') + t(356, 92, 'heavy infantry', 'end') + t(110, 124, 'mist', 'start') + 
        t(190, 200, 'Lacus Trasumennus', 'middle', 'la') + t(190, 218, 'Flaminius marches east along the shore') + t(4, 20, 'Fog hides the hills; the attackers can see each other.', 'start')) },

    cannae: { t: 'Cannae in two moments', cap: 'Schematic, after Polybius 3.113–116 and Livy 22.47–49. Blue: Hannibal. Yellow: the Romans.',
      svg: svg(372, 'Two plans of the battle of Cannae', (() => {
        const Y = '#ffc23d', H = SKYC, g = '#8b8450';
        const half = (y, b) => `<g transform="translate(0 ${y})">` + r(0, 0, 362, 180, g) + p('M0 0H20Q32 60 18 110T26 180H0Z', water) + b + '</g>';
        return half(0, r(92, 22, 180, 34, Y) + r(36, 28, 42, 14, Y) + r(288, 28, 50, 14, Y) + p('M106 112Q182 56 258 112L252 122Q182 74 112 122Z', H) + r(80, 112, 20, 46, H) + r(264, 112, 20, 46, H) + r(34, 112, 38, 14, H) + r(296, 112, 42, 14, H) +
            arrow(182, 58, 182, 76, '#fff') + t(182, 16, 'Roman infantry, packed deep') + t(182, 128, 'Gauls and Spaniards') + t(182, 144, 'bend forward') + t(182, 172, 'African infantry waits at both ends')) +
          half(192, p('M112 40H252L232 120Q182 146 132 120Z', Y) + p('M116 126Q182 176 248 126L256 134Q182 192 108 134Z', H) + r(90, 48, 16, 74, H) + r(258, 48, 16, 74, H) + r(112, 20, 140, 13, H) +
            arrow(106, 84, 126, 84, '#fff') + arrow(258, 84, 238, 84, '#fff') + arrow(182, 34, 182, 54, '#fff') + `<text x="182" y="86" text-anchor="middle" style="fill:#2c0a09;font-weight:700">surrounded</text>` +
            t(182, 14, 'cavalry returns from behind') + t(84, 74, 'Africans', 'end') + t(84, 90, 'turn in', 'end') + t(280, 74, 'Africans', 'start') + t(280, 90, 'turn in', 'start')) +
          `<text x="11" y="110" transform="rotate(-90 11 110)">Aufidus</text>`;
      })()) },

    harbor: { t: 'The two harbors and Scipio’s mole', cap: 'North at the top, after Appian, Punica 96 and 121. Not to scale.',
      svg: svg(300, 'Plan of the harbors of Carthage',
        r(0, 0, 362, 300, '#cbb27c') + p('M262 0Q246 90 262 170Q262 214 214 232Q150 240 128 300H362V0Z', water) + p('M0 214Q70 210 112 250L128 300H0Z', '#7fb4c4') +
        `<circle cx="196" cy="86" r="44" fill="${water}"/><circle cx="196" cy="86" r="18" fill="#cbb27c"/>` + r(172, 134, 48, 72, water) + r(190, 126, 12, 12, water) + r(190, 204, 12, 34, water) +
        times(16, i => { const a = i / 16 * 6.283; return l(196 + 34 * Math.cos(a), 86 + 34 * Math.sin(a), 196 + 43 * Math.cos(a), 86 + 43 * Math.sin(a), '#f4ead0', 2); }) +
        l(130, 268, 262, 250, '#ffc23d', 8) + `<path d="M238 78H262" stroke="#fff" stroke-width="7" stroke-dasharray="5 3"/>` + arrow(262, 78, 318, 70, '#fff') +
        `<g><text x="142" y="80" text-anchor="end" style="fill:#4d1110;font-weight:700">naval harbor</text><text x="142" y="96" text-anchor="end" style="fill:#4d1110">room for 220 ships</text><text x="162" y="166" text-anchor="end" style="fill:#4d1110;font-weight:700">merchant harbor</text><text x="162" y="182" text-anchor="end" style="fill:#4d1110">entrance 70 feet wide</text><text x="20" y="30" style="fill:#4d1110">to the Byrsa hill</text></g>` +
        t(268, 270, 'Scipio’s mole', 'start', 'la') + t(272, 102, 'new exit,', 'start') + t(272, 118, 'dug in secret', 'start') + `<text x="10" y="250" style="fill:#08303d">Lake of Tunis</text>`) },
    rhine: { t: 'How the Rhine bridge stood up to the current', cap: 'Looking along the roadway, with the river flowing from left to right. After BG 4.17; not to scale.',
      svg: svg(268, 'Cross-section of Caesar’s Rhine bridge',
        r(0, 28, 362, 190, sky) + r(0, 128, 362, 100, water) + p('M0 218Q90 210 180 220T362 214V268H0Z', earthD) +
        l(52, 232, 72, 96, woodD, 9) + // fender pile upstream
        l(104, 238, 142, 72, wood, 11) + l(116, 238, 154, 72, woodD, 5) +
        l(258, 238, 220, 72, wood, 11) + l(246, 238, 208, 72, woodD, 5) +
        l(322, 236, 238, 108, woodD, 8) + // prop downstream
        r(118, 74, 126, 13, wood) + r(118, 74, 126, 4, '#e6b57c') +
        times(9, i => `<circle cx="${128 + i * 13}" cy="68" r="5.5" fill="${i % 2 ? wood : '#dca267'}"/>`) + r(118, 56, 126, 7, '#a8874f') +
        arrow(14, 150, 48, 150, '#fff') + t(8, 172, 'current', 'start') +
        l(112, 202, 250, 202, '#fff', 1.5, 'stroke-dasharray="4 4"') + t(181, 196, '40 feet') +
        t(181, 47, 'roadway of poles and wattle').replace('<text', '<text style="fill:#3a0d0c"') +
        t(8, 90, 'defensores', 'start', 'la').replace('<text', '<text style="fill:#6d1b19"') + t(355, 100, 'prop', 'end', 'la').replace('<text', '<text style="fill:#6d1b19"') +
        t(181, 254, 'tigna bina: paired piles, 1½ feet thick', 'middle', 'la') + t(0, 18, 'Slanting piles: a stronger river locks them tighter.', 'start')) },

    murus: { t: 'Murus Gallicus: why the ram and the fire both failed', cap: 'After BG 7.23. The front shows beam ends set between stones; the side shows a beam running back into the wall. Not to scale.',
      svg: svg(236, 'Cutaway drawing of a Gallic wall',
        r(0, 24, 362, 176, sky) + r(0, 194, 362, 42, grass) +
        p('M190 44H340L362 194H190Z', earth) +
        times(4, i => { const y = 62 + i * 34; return r(190, y, 128 + i * 5, 9, wood) + r(190, y, 128 + i * 5, 3, '#e6b57c'); }) +
        r(24, 44, 166, 150, stone) +
        times(9, j => { const y = 44 + j * 16.7; return l(24, y, 190, y, '#8f8175', 1.5) + times(5, i => l(24 + i * 36 + (j % 2) * 18, y, 24 + i * 36 + (j % 2) * 18, y + 16.7, '#8f8175', 1.5)); }) +
        times(4, j => times(j % 2 ? 4 : 5, i => { const x = 32 + i * 36 + (j % 2) * 18, y = 60 + j * 34; return r(x, y, 14, 14, woodD) + r(x + 2, y + 2, 10, 10, wood) + `<circle cx="${x + 7}" cy="${y + 7}" r="2.5" fill="${woodD}"/>`; })) +
        r(18, 36, 174, 9, '#a3968a') +
        t(0, 16, 'Stone does not burn. Timber does not crack.', 'start') +
        t(107, 214, 'trabes: beam ends', 'middle', 'la') + t(107, 230, 'about 2 feet apart') +
        t(272, 214, 'agger: earth and rubble', 'middle', 'la') + t(272, 230, 'beams run back 40 feet')) },

    alesia: { t: 'The traps between the town and Caesar’s camp', cap: 'The attackers come from the left. A first trench 20 feet wide lay a further 400 feet out. After BG 7.72–73; not to scale.',
      svg: svg(286, 'Section through the siege works at Alesia',
        r(0, 92, 362, 108, sky) + p('M0 200H181V236H209V200H216V236H244V200H362V286H0Z', earth) + r(0, 200, 181, 4, grass) +
        r(216, 210, 28, 26, water) +
        // stimuli
        times(4, i => l(8 + i * 11, 204, 8 + i * 11, 216, '#e8e8e8', 2) + p(`M${8 + i * 11} 200q6 -1 6 6`, 'none', 'stroke="#e8e8e8" stroke-width="2"')) +
        // lilia
        times(4, i => p(`M${56 + i * 17} 200h13l-4 24h-5z`, earthD) + p(`M${60.5 + i * 17} 224v-24l2 -5 2 5v24z`, wood)) +
        // cippi
        r(128, 200, 46, 26, earthD) + times(4, i => { const x = 134 + i * 11; return l(x, 226, x, 186, wood, 3) + l(x, 202, x - 8, 184, wood, 2) + l(x, 198, x + 7, 180, wood, 2); }) +
        // rampart, cervi, palisade, tower
        p('M246 200L262 158H350V200Z', earthD) + times(4, i => l(258 - i * 0.5, 164 + i * 7, 240 - i * 1.5, 152 + i * 8, wood, 2.5)) +
        r(264, 138, 40, 20, woodD) + times(4, i => r(264 + i * 11, 130, 7, 10, woodD)) +
        r(306, 100, 40, 100, wood) + times(5, i => l(306, 104 + i * 22, 346, 104 + i * 22, woodD, 3)) + l(306, 100, 346, 192, woodD, 2) + times(4, i => r(306 + i * 11, 91, 7, 10, wood)) +
        l(26, 196, 26, 84, '#fff') + l(88, 196, 88, 52, '#fff') + l(151, 178, 151, 84, '#fff') + l(212, 196, 212, 52, '#fff') + l(284, 126, 284, 84, '#fff') +
        t(2, 64, 'stimuli', 'start', 'la') + t(2, 79, 'iron hooks', 'start') +
        t(88, 30, 'lilia', 'middle', 'la') + t(88, 45, 'hidden pits, 8 rows') +
        t(151, 64, 'cippi', 'middle', 'la') + t(151, 79, 'sharp branches') +
        t(212, 30, 'fossae', 'middle', 'la') + t(212, 45, 'two, 15 feet wide') +
        t(284, 64, 'vallum', 'middle', 'la') + t(284, 79, '12 feet high') +
        t(362, 30, 'turres', 'end', 'la') + t(362, 45, '80 feet apart', 'end') + l(334, 50, 334, 88, '#fff') +
        arrow(6, 262, 60, 262, '#fff') + t(68, 267, 'Gallic attack', 'start')) },

    pharsalus: { t: 'Caesar’s hidden fourth line', cap: 'Plan of the opening moves, after BC 3.88–94. Positions are schematic. Compass direction is left out because the site is debated.',
      svg: svg(300, 'Battle plan of Pharsalus', (() => {
        const P = '#8fdcf5', C = '#ffc23d';
        return r(0, 0, 362, 300, '#5f7440') + p('M0 0H22Q34 70 20 150T30 300H0Z', water) + `<text x="13" y="196" transform="rotate(-90 13 196)" class="">Enipeus</text>` +
          times(3, i => r(48, 42 + i * 12, 176, 8, P)) + times(3, i => r(240 + i * 34, 40, 28, 34, P)) +
          t(136, 30, 'Pompey: 45,000 infantry') + t(290, 30, 'cavalry') +
          times(3, i => r(48, 196 + i * 12, 176, 8, C)) + r(240, 214, 30, 20, C) +
          t(136, 250, 'Caesar: 22,000 infantry') +
          `<g transform="rotate(-24 270 250)">` + times(6, i => r(238 + i * 16, 250, 12, 9, '#fff')) + `</g>` +
          arrow(294, 84, 276, 196, P) + arrow(322, 214, 334, 90, '#fff') +
          t(356, 276, 'quarta acies', 'end', 'la') + t(356, 292, 'cohorts waiting out of sight', 'end') +
          t(136, 126, 'Pompey’s horse charge; the hidden') + t(136, 142, 'cohorts drive them from the field.');
      })()) },

    tyre: { t: 'A road through the sea', cap: 'Plan, north at the top. After Curtius 4.2–4 and Arrian 2.18–24; not to scale.',
      svg: svg(250, 'Plan of the siege of Tyre',
        r(0, 0, 362, 250, water) + p('M290 0Q276 60 292 120T284 250H362V0Z', '#c9b17c') +
        p('M60 60Q96 36 124 62Q140 92 134 130Q132 178 100 190Q62 190 54 140Q44 90 60 60Z', '#8d8378') +
        p('M66 68Q96 48 118 70Q130 96 126 128Q124 170 98 180Q70 180 62 138Q54 94 66 68Z', '#e2cfa4') +
        p('M136 112H290V136H136Z', '#a5875b') + p('M136 112H290V117H136Z', '#cbb084') +
        times(2, i => r(150, 104 + i * 30, 12, 12, wood) + r(152, 100 + i * 30, 8, 5, woodD)) +
        p('M124 62Q136 66 138 82', 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="4 4"') + p('M132 156Q128 176 116 184', 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="4 4"') +
        p('M196 78q14 12 30 0l-4 -2h-22z', woodD) + p('M208 76q-8 -10 0 -20q0 8 5 8q0 -10 6 -14q8 14 0 26z', '#ff8a3d') +
        `<text x="94" y="122" text-anchor="middle" style="fill:#4d1110;font-weight:700;font-size:16px">Tyre</text>` +
        t(214, 160, 'moles: the causeway', 'middle', 'la') + t(214, 176, 'about 740 m') +
        t(236, 74, 'fire ship', 'start') + t(146, 58, 'harbour', 'start') + t(140, 200, 'harbour', 'start') +
        `<text x="326" y="60" text-anchor="middle" style="fill:#4d1110">mainland</text>`) }
  };
})();
