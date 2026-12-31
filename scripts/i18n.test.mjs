import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const readTranslations = (language) =>
  JSON.parse(readFileSync(new URL(`../public/i18n/${language}.json`, import.meta.url), 'utf8'));

function translationShape(value) {
  if (Array.isArray(value)) return value.map(() => 'string');
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, translationShape(child)]));
  }

  return typeof value;
}

describe('parité des traductions', () => {
  it('conserve les mêmes clés et types en français et en anglais', () => {
    assert.deepEqual(translationShape(readTranslations('fr')), translationShape(readTranslations('en')));
  });
});
