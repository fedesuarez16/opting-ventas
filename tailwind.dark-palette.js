/**
 * Paleta adaptable para dark mode.
 *
 * El código usa ~1500 clases de color hardcodeadas (bg-white, text-gray-700,
 * bg-blue-50...). En vez de agregar `dark:` a cada una, estas clases pasan a
 * leer variables CSS que cambian de valor bajo `.dark`.
 *
 * Se separa por utilidad (fondo / texto / borde) porque el mismo tono cumple
 * roles distintos: `text-blue-700` debe aclararse en dark, pero `bg-blue-700`
 * (botón con texto blanco) debe quedar igual. Los tonos que no se mapean
 * acá conservan su valor original en ambos modos.
 */
const colors = require('tailwindcss/colors');

const NEUTRALS = ['gray', 'slate', 'zinc', 'neutral', 'stone'];
const HUES = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
];

// Superficie de las tarjetas en dark (lo que antes era bg-white).
const CARD_DARK = [18, 24, 38];

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const mix = (hex, amount) =>
  hexToRgb(hex).map((c, i) => Math.round(c * amount + CARD_DARK[i] * (1 - amount)));
const triplet = (rgb) => rgb.join(' ');

// Escalas neutras en dark, por rol. Los valores son tripletes "r g b".
const NEUTRAL_DARK = {
  bg: { 50: [13, 18, 28], 100: [30, 37, 52], 200: [41, 49, 66], 300: [55, 65, 84] },
  text: {
    50: [30, 37, 52], 100: [41, 49, 66], 200: [55, 65, 81], 300: [75, 85, 99],
    400: [107, 114, 128], 500: [141, 150, 164], 600: [175, 182, 193],
    700: [209, 213, 219], 800: [229, 231, 235], 900: [243, 244, 246], 950: [243, 244, 246],
  },
  border: { 50: [30, 37, 52], 100: [30, 37, 52], 200: [41, 49, 66], 300: [55, 65, 84], 400: [75, 85, 99] },
};

// Colores con tinte: fondos pastel → tinte oscuro, textos oscuros → claros.
const hueDark = (palette) => ({
  bg: { 50: mix(palette[500], 0.1), 100: mix(palette[500], 0.18), 200: mix(palette[500], 0.28) },
  text: {
    600: hexToRgb(palette[400]), 700: hexToRgb(palette[300]), 800: hexToRgb(palette[200]),
    900: hexToRgb(palette[100]), 950: hexToRgb(palette[50]),
  },
  border: { 100: mix(palette[500], 0.2), 200: mix(palette[500], 0.3), 300: mix(palette[500], 0.45) },
});

const light = {};
const dark = {};
const theme = { bg: {}, text: {}, border: {} };

const register = (role, name, shade, lightHex, darkRgb) => {
  const varName = `--c-${role}-${name}-${shade}`;
  light[varName] = triplet(hexToRgb(lightHex));
  dark[varName] = triplet(darkRgb);
  theme[role][name] = theme[role][name] || {};
  theme[role][name][shade] = `rgb(var(${varName}) / <alpha-value>)`;
};

for (const name of NEUTRALS) {
  for (const role of ['bg', 'text', 'border']) {
    for (const [shade, rgb] of Object.entries(NEUTRAL_DARK[role])) {
      register(role, name, shade, colors[name][shade], rgb);
    }
  }
}
for (const name of HUES) {
  const map = hueDark(colors[name]);
  for (const role of ['bg', 'text', 'border']) {
    for (const [shade, rgb] of Object.entries(map[role])) {
      register(role, name, shade, colors[name][shade], rgb);
    }
  }
}

// Blanco / negro: solo cambian como fondo (blanco) y texto (negro).
// text-white y bg-black se mantienen fijos (botones oscuros con texto blanco).
const addSingle = (role, name, lightHex, darkRgb) => {
  const varName = `--c-${role}-${name}`;
  light[varName] = triplet(hexToRgb(lightHex));
  dark[varName] = triplet(darkRgb);
  theme[role][name] = `rgb(var(${varName}) / <alpha-value>)`;
};
addSingle('bg', 'white', '#ffffff', CARD_DARK);
addSingle('border', 'white', '#ffffff', CARD_DARK);
addSingle('text', 'black', '#000000', [243, 244, 246]);

const plugin = ({ addBase }) => addBase({ ':root': light, '.dark': dark });

module.exports = {
  plugin,
  backgroundColor: theme.bg,
  textColor: theme.text,
  borderColor: theme.border,
};
