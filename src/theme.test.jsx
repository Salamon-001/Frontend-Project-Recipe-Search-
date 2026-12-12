// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { useTheme } from './context/useTheme.js';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <output aria-label="Current theme">{theme}</output>
      <button type="button" onClick={toggleTheme}>Toggle theme</button>
    </>
  );
}

function renderWithTheme() {
  return render(<ThemeProvider><ThemeProbe /></ThemeProvider>);
}

describe('theme preference', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('toggles between themes and saves the selected theme', async () => {
    const user = userEvent.setup();
    renderWithTheme();
    expect(screen.getByLabelText('Current theme').textContent).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(screen.getByLabelText('Current theme').textContent).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem('recipe-finder-theme')).toBe('dark');
  });

  it('restores a valid saved theme', () => {
    window.localStorage.setItem('recipe-finder-theme', 'dark');
    renderWithTheme();
    expect(screen.getByLabelText('Current theme').textContent).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('uses light theme for invalid stored values', () => {
    window.localStorage.setItem('recipe-finder-theme', '{invalid');
    renderWithTheme();
    expect(screen.getByLabelText('Current theme').textContent).toBe('light');
  });

  it('continues working when localStorage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    const user = userEvent.setup();
    renderWithTheme();

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(screen.getByLabelText('Current theme').textContent).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
