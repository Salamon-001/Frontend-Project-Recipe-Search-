// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Modal from './Modal.jsx';

function renderOpenModal(onClose = vi.fn()) {
  render(
    <Modal isOpen onClose={onClose}>
      <Modal.Title>Delete this recipe?</Modal.Title>
      <Modal.Description>Confirm removal of Garden pasta.</Modal.Description>
      <Modal.Actions>
        <button type="button">Cancel</button>
        <button type="button">Delete</button>
      </Modal.Actions>
    </Modal>,
  );
  return onClose;
}

describe('Modal', () => {
  afterEach(cleanup);

  it('connects the dialog to its title and description', () => {
    renderOpenModal();
    const dialog = screen.getByRole('dialog', { name: 'Delete this recipe?' });
    const titleId = dialog.getAttribute('aria-labelledby');
    const descriptionId = dialog.getAttribute('aria-describedby');

    expect(document.getElementById(titleId)?.textContent).toBe('Delete this recipe?');
    expect(document.getElementById(descriptionId)?.textContent).toBe('Confirm removal of Garden pasta.');
  });

  it('renders nothing while closed', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()}>
        <Modal.Title>Closed dialog</Modal.Title>
        <Modal.Description>This should not be visible.</Modal.Description>
      </Modal>,
    );

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText('Closed dialog')).toBeNull();
  });

  it('closes when Escape is pressed', async () => {
    const user = userEvent.setup();
    const onClose = renderOpenModal();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes when the backdrop is clicked', async () => {
    const user = userEvent.setup();
    const onClose = renderOpenModal();

    await user.click(screen.getByRole('presentation'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps keyboard focus within the dialog', async () => {
    const user = userEvent.setup();
    renderOpenModal();
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    const deleteButton = screen.getByRole('button', { name: 'Delete' });

    expect(document.activeElement).toBe(cancelButton);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(deleteButton);
    await user.tab();
    expect(document.activeElement).toBe(cancelButton);
  });
});
