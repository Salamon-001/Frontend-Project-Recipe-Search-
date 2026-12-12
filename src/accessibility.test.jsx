// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MainNavigation from './components/MainNavigation.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AppLayout from './layouts/AppLayout.jsx';

function renderLayout(path = '/recipes') {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/recipes" element={<h1>Recipes page</h1>} />
          </Route>
        </Routes>
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('accessibility landmarks and navigation', () => {
  afterEach(() => cleanup());

  it('places the skip link first in the tab order and points it to main content', async () => {
    const user = userEvent.setup();
    renderLayout();
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });

    expect(skipLink.getAttribute('href')).toBe('#main-content');
    await user.tab();
    expect(document.activeElement).toBe(skipLink);
  });

  it('marks the current navigation page with aria-current', () => {
    render(
      <MemoryRouter initialEntries={['/recipes']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <MainNavigation />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Recipes' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Home' }).hasAttribute('aria-current')).toBe(false);
  });
});
