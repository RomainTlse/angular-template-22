import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const tokensCss = read('src/styles/rm-tokens.css').replaceAll(/\/\*[\s\S]*?\*\//g, '');

function declarations(selector) {
  const start = tokensCss.indexOf(`${selector} {`);
  const block = tokensCss.slice(start, tokensCss.indexOf('\n}', start));

  return Object.fromEntries([...block.matchAll(/(--rm-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
}

const light = declarations(':root');
const themes = { clair: light, sombre: { ...light, ...declarations(':root.app-dark') } };

function toChannels(hex) {
  const full = hex.length === 4 ? hex.replaceAll(/[\da-f]/gi, '$&$&') : hex;

  return [1, 3, 5].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
}

function resolve(value, theme) {
  const reference = /^var\((--rm-[\w-]+)\)$/.exec(value);
  if (reference) return resolve(theme[reference[1]], theme);

  const mix = /^color-mix\(in srgb, (var\([^)]+\)) (\d+)%, (var\([^)]+\))\)$/.exec(value);
  if (mix) {
    const [first, second] = [mix[1], mix[3]].map((color) => resolve(color, theme));
    const ratio = Number(mix[2]) / 100;
    return first.map((channel, index) => channel * ratio + second[index] * (1 - ratio));
  }

  assert.match(value, /^#(?:[\da-f]{3}){1,2}$/i, `couleur non prise en charge : ${value}`);
  return toChannels(value);
}

function luminance(channels) {
  const [red, green, blue] = channels
    .map((channel) => channel / 255)
    .map((c) => (c <= 0.040_45 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground, background, theme) {
  const [high, low] = [foreground, background]
    .map((name) => luminance(resolve(`var(--rm-${name})`, theme)))
    .sort((a, b) => b - a);

  return (high + 0.05) / (low + 0.05);
}

const surfaces = ['bg-page', 'bg-surface', 'bg-surface-hover', 'bg-surface-soft', 'bg-sidebar'];
const states = ['success', 'warning', 'danger', 'info'];

// WCAG 2.2 AA : 4,5:1 pour le texte normal.
const textPairs = [
  ...['text-primary', 'text-secondary', 'text-muted'].flatMap((text) => surfaces.map((surface) => [text, surface])),
  ...['accent-primary', 'accent-primary-hover'].flatMap((accent) => [
    ['text-on-accent', accent],
    [accent, 'bg-page'],
    [accent, 'bg-surface'],
  ]),
  ['highlight-text', 'highlight-bg'],
  ...states.flatMap((state) => [
    [`state-${state}`, 'bg-surface'],
    [`state-${state}`, 'bg-page'],
    [`state-${state}`, `state-${state}-bg`],
    ['bg-surface', `state-${state}`],
    ['text-primary', `state-${state}-bg`],
    ['text-secondary', `state-${state}-bg`],
  ]),
];

// WCAG 2.2 AA : 3:1 pour les bordures de champs et l'indicateur de focus.
const uiPairs = ['border-control', 'border-focus'].flatMap((border) => [
  [border, 'bg-page'],
  [border, 'bg-surface'],
]);

for (const [mode, theme] of Object.entries(themes)) {
  describe(`contrastes du thème ${mode}`, () => {
    for (const [pairs, minimum] of [
      [textPairs, 4.5],
      [uiPairs, 3],
    ]) {
      for (const [foreground, background] of pairs) {
        it(`${foreground} sur ${background} ≥ ${minimum}:1`, () => {
          const ratio = contrast(foreground, background, theme);
          assert.ok(ratio >= minimum, `contraste obtenu : ${ratio.toFixed(2)}:1`);
        });
      }
    }
  });
}

describe('source unique des tokens', () => {
  for (const file of ['src/styles/tailwind.css', 'src/app/core/theme/rm-preset.ts']) {
    it(`${file} ne référence que des tokens définis, sans couleur en dur`, () => {
      const content = read(file);
      const unknown = [...content.matchAll(/var\((--rm-[\w-]+)\)/g)]
        .map(([, name]) => name)
        .filter((name) => !(name in light));

      assert.deepEqual(unknown, []);
      assert.doesNotMatch(content, /#[\da-f]{3,8}\b|rgba?\(/i);
    });
  }
});
