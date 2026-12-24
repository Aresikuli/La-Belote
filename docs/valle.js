// Each scene uses the same viewBox on the map and in the field guide.
const path = (d, fill, attr = "") => `<path d="${d}" fill="${fill}" ${attr}/>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const ink = "#15282a",
  warm = "#ffda91";
const stone =
  path(
    "M0 200L16 177 62 160 102 167 140 161 187 167 218 192 240 200Z",
    "#213531",
  ) +
  path(
    "M16 177L62 160 102 167 140 161 187 167 142 171 99 170 56 167Z",
    "#d4ac70",
  ) +
  path(
    "M0 200L57 167 88 171 67 178 59 195 104 177 146 171 107 200Z",
    "#525747",
  ) +
  path("M140 171L183 169 214 192 184 184 160 190Z", "#384637");
function ungulate(ibex) {
  const fur = ibex ? "#975437" : "#bb773c",
    back = ibex ? "#ca8750" : "#e2a853";
  const horn = ibex
    ? path("M162 55Q139 1 77 19Q117 -1 151 20Q169 31 175 51Z", "#3c3028") +
      path("M161 52Q134 11 80 22Q146 -12 173 51Z", "#936949") +
      path("M162 53Q135 13 80 22Q129 6 160 33L174 50Z", "#d19a58") +
      path("M162 52Q128 12 78 22Q132 3 165 44Z", "#473226") +
      path(
        "M161 50Q137 16 86 20",
        "none",
        'stroke="#cd9456" stroke-width="5" stroke-dasharray="2 5"',
      )
    : path(
        "M164 51Q160 20 154 12Q142 1 143 24Q134 -2 154 4Q166 8 171 51M173 51Q174 9 166 10Q160 9 161 23Q153 2 167 4Q181 5 178 50",
        ink,
      );
  return (
    stone +
    `<g transform="${ibex ? "translate(0 3)" : "translate(230 8) scale(-.94 .94)"}">
${path("M73 105L86 133 72 159 84 164 69 164 65 159 72 137 52 118ZM135 103L150 113 155 158 163 163 148 164 144 159 141 134 132 124Z", "#392a24")}
<g class="breathe">
${path("M38 85L27 69Q43 69 52 83Q62 75 84 78Q135 85 154 52L183 67Q167 84 164 105Q151 137 106 124L68 120 47 128Q26 110 38 85", fur)}
${path("M37 89Q47 72 86 78Q138 84 156 49L161 60 136 89 87 85 53 89 40 104Z", back)}
${path("M43 83L64 78 100 80 129 75 145 65 126 80 85 83 63 81Z", "#543628")}
${path("M57 104Q95 124 144 110L137 123Q106 132 62 117Z", "#edc389")}
${path("M136 94L163 54 183 66 170 102 160 123 155 115 147 130 127 119Z", "#643a2c")}
${path("M139 93L157 60 168 65 153 85 152 98Z", "#b47244")}
</g>
${path("M44 90Q60 78 79 95L65 118 51 134 60 161 68 166 54 166 49 160 39 134 44 117 36 102Z", fur)}
${path("M65 98L62 113 46 132 59 159 68 166 54 166 48 158 39 133 46 121Z", "#502f25")}
${path("M121 98L143 97 136 129 131 137 134 159 143 165 127 165 123 157 124 133 117 114Z", fur)}
${path("M132 118L142 105 130 137 134 159 144 165 126 165 123 156 126 130Z", "#432b24")}
${path("M52 160H62L69 166H54ZM125 159H136L144 165H126Z", ink)}
<g class="nod">${horn}
${path("M150 70L156 48Q168 37 183 47L207 74 203 82 184 80 170 72 165 93Z", fur)}
${path("M154 55Q135 52 134 40Q153 39 166 54Z", back)}
${path("M164 54L139 43 152 54Z", "#563329")}
${path("M172 43L183 46 207 73 197 72 180 56Z", ibex ? warm : "#fff3cc")}
${path("M170 62L184 71 203 75 198 82 182 79 170 76 164 93Z", ibex ? "#e4af6e" : "#ffe6b4")}
${path(ibex ? "M179 74L199 81 186 83 179 98 175 89 175 100 170 71Z" : "M157 54L181 53 204 75 197 75 179 62 163 61Z", "#312924")}
${path("M194 71L206 71 208 77 201 81 191 80 201 78Z", ink)}
<ellipse class="blink" cx="178" cy="57" rx="4" ry="3" fill="#121f1b"/><circle cx="179" cy="56" r="1" fill="#ffe5ab"/>
</g></g>`
  );
}
function bird(eagle) {
  const plum = eagle ? "#543831" : "#142c36";
  return `<g class="soar">${path("M117 103Q84 39 18 42L33 52 9 49 25 61 4 57 20 71 11 70 33 84 68 91 89 111Z", plum)}
${path("M54 120L107 103 155 99 155 114 108 122 58 142 65 133 45 140Z", ink)}
<g class="wing">${path("M110 109Q135 72 152 65L219 32 204 50 231 39 212 58 236 50 213 68 237 64 216 79 231 80 211 92 197 97 174 95 141 114Z", plum)}
${path("M121 99L152 65 218 33 175 65 208 48 171 75 213 59 170 82 146 88Z", eagle ? "#aa6735" : "#3e5b62")}
${path("M127 98L154 81 201 74 172 83 158 98Z", eagle ? "#704736" : "#223939")}</g>
${path("M85 114Q105 98 139 99Q161 79 179 99L170 108Q131 139 85 114", plum)}
${path("M130 103Q151 82 174 96L164 101 151 106 142 113 145 105Z", eagle ? "#db9952" : "#37515a")}
${path(eagle ? "M168 97Q191 94 185 111L180 104 166 105Z" : "M169 98L205 103 169 105Z", "#ffbd43")}
<circle cx="163" cy="97" r="3" fill="#ffdd81"/><circle cx="164" cy="97" r="2" fill="#131f23"/></g>`;
}
function flowers(blue) {
  return repeat(5, (i) => {
    const x = [43, 77, 118, 151, 192][i],
      y = [108, 73, 43, 98, 61][i];
    return `<g class="sway" style="animation-delay:-${i * 0.7}s">${path(`M${x} 194Q${x + 16} 140 ${x} ${y}`, "none", 'stroke="#78934c" stroke-width="5"')}
 <g transform="translate(${x} 185)">${repeat(5, (j) => path("M0 0Q-16 -32 0 -70Q14 -37 0 0", j % 2 ? "#68905e" : "#365f46", `transform="rotate(${(j - 2) * 31})"`))}</g>
 <g transform="translate(${x} ${y}) rotate(${(i - 2) * 12}) scale(${i === 2 ? 1 : 0.76})">${blue ? path("M0 58Q-25 34 -30 -4L32 -3Q25 37 0 58", "#294999") : ""}
 ${repeat(blue ? 5 : 9, (j) => path("M0 6Q-19 -5 0 -39Q19 -7 0 6", blue ? (j % 2 ? "#83bcff" : "#5876e3") : j % 2 ? "#fff5ce" : "#ced8b7", `transform="rotate(${(j * 360) / (blue ? 5 : 9)})"`))}
 <circle r="13" fill="${blue ? "#182f72" : "#977133"}"/>${repeat(6, (j) => `<circle cx="7" r="3.5" transform="rotate(${60 * j})" fill="${blue ? "#b6dcea" : "#ffce61"}"/>`)}</g></g>`;
  });
}
function tower(x, y, w, roof) {
  return `<g transform="translate(${x} ${y})">${path(`M0 0H${w}V130H0Z`, "#ba8144")}${path(`M${w * 0.52} 0H${w}V130H${w * 0.52}Z`, "#64452f")}${roof ? path(`M-5 0L${w / 2} -32 ${w + 5} 0Z`, ink) : repeat(4, (i) => `<rect x="${(w * i) / 4}" y="-7" width="${w / 7}" height="9" fill="#9e6639"/>`)}
 ${repeat(6, (i) => `<rect x="${(((i % 2) + 0.4) * w) / 2}" y="${12 + Math.floor(i / 2) * 24}" width="4" height="10" fill="${i % 3 === 0 ? warm : ink}"/>`)}</g>`;
}
function castle(fenis) {
  return (
    tower(77, 44, 50, !fenis) +
    tower(138, 76, 43, true) +
    tower(31, 83, 37, true) +
    tower(50, 119, 145, false) +
    tower(15, 100, 36, fenis) +
    tower(173, 96, 44, fenis) +
    path(
      "M0 200L14 173 53 170 72 166 104 171 165 159 222 168 240 200",
      "#19322b",
    ) +
    path("M102 39V13", "none", 'stroke="#463227" stroke-width="2"') +
    '<g class="flag">' +
    path("M103 12Q117 7 141 16L137 31Q119 23 103 28Z", "#9a3420") +
    path("M103 12Q114 8 120 11L119 26 103 28Z", ink) +
    "</g>"
  );
}
function peak(point) {
  return (
    path(
      point
        ? "M0 184L61 116 84 99 119 22 145 39 180 119 240 169 240 200H0"
        : "M0 149L43 101 65 99 90 60 120 50 144 61 190 120 211 127 240 165V200H0",
      "#638087",
    ) +
    path(
      "M0 184L80 108 120 50 97 130 136 106 87 176 142 144 90 200H0",
      "#304c52",
    ) +
    path(
      point
        ? "M51 130L84 98 119 22 145 39 181 121 142 78 164 124 121 73 110 99 108 78 83 119 91 96Z"
        : "M42 101L65 99 90 60 120 50 144 61 190 120 133 79 147 105 108 80 108 95 95 82 77 112 78 94Z",
      "#ffe3b2",
    ) +
    path("M0 200V168L69 188 104 174 161 182 230 142 240 146V200", "#173e3c")
  );
}
const entries = [
  [
    "Stambecco",
    "Alpine ibex",
    "Capra ibex",
    () => ungulate(true),
    "Nel Gran Paradiso lo stambecco si muove su pareti quasi verticali. Il bordo duro dello zoccolo fa presa sulla roccia, mentre il centro morbido aderisce alle superfici lisce. Nei maschi le corna crescono per tutta la vita.",
    "The Alpine ibex of Gran Paradiso grips cliffs with hard hoof edges and soft, flexible pads. The male’s horns grow throughout its life.",
  ],
  [
    "Camoscio",
    "Chamois",
    "Rupicapra rupicapra",
    () => ungulate(false),
    "Osserva la striscia scura che passa sull’occhio e le corna uncinate, presenti in entrambi i sessi. D’estate il camoscio frequenta le praterie in quota, mentre in inverno cerca versanti meno innevati.",
    "Look for the dark eye stripe and hooked horns on both sexes. In winter chamois seek slopes with less snow.",
  ],
  [
    "Aquila reale",
    "Golden eagle",
    "Aquila chrysaetos",
    () => bird(true),
    "Sulle correnti ascensionali può guadagnare quota quasi senza battere le ali. Nidifica spesso sulle pareti rocciose e nelle Alpi caccia anche le marmotte.",
    "An eagle circles in rising air to gain altitude with barely a wingbeat. It often nests on cliffs and hunts marmots in the Alps.",
  ],
  [
    "Gracchio alpino",
    "Alpine chough",
    "Pyrrhocorax graculus",
    () => bird(false),
    "Il becco giallo e il piumaggio nero lo rendono riconoscibile vicino ai rifugi. Vola in gruppo e sfrutta il vento per compiere acrobazie. Osservalo senza offrirgli cibo.",
    "Its yellow bill and black feathers stand out around mountain huts. Watch its acrobatics in the wind without feeding it.",
  ],
  [
    "Stella alpina",
    "Edelweiss",
    "Leontopodium nivale",
    () => flowers(false),
    "Le punte bianche della stella sono foglie modificate, chiamate brattee. Al centro si raccolgono piccoli capolini gialli. Ammirala sul sentiero senza raccoglierla.",
    "The white star is made of modified leaves called bracts. Small yellow flower heads cluster at the centre. Leave them growing wild.",
  ],
  [
    "Genziana di Koch",
    "Trumpet gentian",
    "Gentiana acaulis",
    () => flowers(true),
    "Nelle praterie alpine la corolla blu si apre a forma di tromba, quasi a livello del terreno. Le macchie nella gola del fiore guidano gli insetti verso il nettare.",
    "In Alpine meadows its blue trumpet opens close to the ground. Markings inside the flower guide insects towards nectar.",
  ],
  [
    "Castello di Fénis",
    "Fénis Castle",
    "Fénis",
    () => castle(true),
    "La doppia cinta muraria racchiude un cortile con una scala semicircolare e affreschi tardogotici. La famiglia Challant ne fece una residenza signorile.",
    "Two walls surround a courtyard with a semicircular staircase and late Gothic frescoes. The Challant family made it a noble residence.",
  ],
  [
    "Castello di Saint-Pierre",
    "Saint-Pierre Castle",
    "Saint-Pierre",
    () => castle(false),
    "Le quattro torrette agli angoli del mastio risalgono ai restauri ottocenteschi. Il castello ospita il Museo regionale di scienze naturali Efisio Noussan.",
    "The four corner turrets on the keep date to nineteenth-century restoration. Today the castle houses the Efisio Noussan regional natural science museum.",
  ],
  [
    "Monte Bianco",
    "Mont Blanc",
    "Courmayeur",
    () => peak(false),
    "Dal versante italiano il massiccio domina la Val Veny e la Val Ferret. La calotta di neve e ghiaccio cambia con le stagioni, perciò l’altezza misurata della cima varia nel tempo.",
    "The massif towers over Val Veny and Val Ferret. Its snow and ice cap changes, so measurements of the summit vary.",
  ],
  [
    "Cervino",
    "Matterhorn",
    "Valtournenche · 4.478 m",
    () => peak(true),
    "La piramide del Cervino si alza sopra Breuil-Cervinia, sul confine con la Svizzera. La cresta del Leone è la via normale italiana alla vetta.",
    "The Matterhorn rises above Breuil-Cervinia on the Swiss border. The Lion Ridge is the classic Italian route to the summit.",
  ],
];
function art(i) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 240 200">' +
    entries[i][3]() +
    "</svg>"
  );
}
const title = (i, t) => t(entries[i][1], entries[i][0]);
function item(i, t, guide) {
  const name = title(i, t);
  return `<button class="species a${i}" data-act="see-${i}" aria-label="${name}">${guide || i < 7 ? art(i) : ""}<span>${name}</span></button>`;
}
export function atlas(t) {
  return (
    '<section class="atlas">' +
    entries.map((_, i) => item(i, t, true)).join("") +
    "</section>"
  );
}
export function zoom(i, t) {
  const e = entries[i];
  return [
    title(i, t),
    `<div class="portrait">${art(i)}</div><p class="latin">${e[2]}</p><p>${t(e[5], e[4])}</p><div class="row"><button data-act="see-${(i + 9) % 10}" aria-label="Precedente">←</button><button data-act="atlas">${t("Field guide", "Guida alpina")}</button><button data-act="see-${(i + 1) % 10}" aria-label="Successivo">→</button></div>`,
  ];
}
let climate = Number(
  globalThis.window?.sessionStorage.climate ??
    (globalThis.window?.matchMedia("(prefers-reduced-motion: reduce)").matches ? 2 : 0),
);
export function weather(t, change = false) {
  if (change) sessionStorage.climate = climate = (climate + 1) % 3;
  document.documentElement.dataset.sky = climate;
  return [
    t("❧ Leaves", "❧ Foglie"),
    t("❄ Snow", "❄ Neve"),
    t("Ⅱ Still", "Ⅱ Pausa"),
  ][climate];
}
export function landscape(t) {
  return (
    '<aside class="valle">' +
    entries.map((_, i) => item(i, t, false)).join("") +
    '</aside><div class="sky" aria-hidden="true">' +
    repeat(
      48,
      (i) =>
        `<b style="left:${(i * 47) % 101}%;animation-delay:-${i * 1.72}s;animation-duration:${10 + (i % 11)}s;opacity:${0.35 + (i % 5) * 0.11}"></b>`,
    ) +
    "</div>"
  );
}
