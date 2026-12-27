import { TestBed } from '@angular/core/testing';

import { Theme } from './theme';

describe('Theme', () => {
  const root = document.documentElement;

  afterEach(() => {
    root.classList.remove('app-dark');
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('reads the mode applied before the application started', () => {
    root.classList.add('app-dark');

    expect(TestBed.inject(Theme).isDark()).toBe(true);
  });

  it('toggles the dark class and remembers the choice', () => {
    const theme = TestBed.inject(Theme);

    theme.toggle();

    expect(theme.isDark()).toBe(true);
    expect(root.classList.contains('app-dark')).toBe(true);
    expect(localStorage.getItem('rm-theme')).toBe('dark');

    theme.toggle();

    expect(theme.isDark()).toBe(false);
    expect(root.classList.contains('app-dark')).toBe(false);
    expect(localStorage.getItem('rm-theme')).toBe('light');
  });

  it('still toggles when the storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const theme = TestBed.inject(Theme);

    theme.toggle();

    expect(root.classList.contains('app-dark')).toBe(true);
  });
});
