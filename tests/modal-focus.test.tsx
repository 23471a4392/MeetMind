import { useState } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Modal } from '../src/components/Modal';

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Launch Dialog
      </button>
      <Modal open={open} title="Sample Dialog" onClose={() => setOpen(false)}>
        <input aria-label="Dialog Field" />
        <button type="button" onClick={() => setOpen(false)}>
          Save
        </button>
      </Modal>
    </div>
  );
}

describe('Modal focus management (MM-88)', () => {
  afterEach(() => cleanup());

  it('moves focus into modal and restores trigger focus on close', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    const trigger = screen.getByRole('button', { name: /Launch Dialog/i });
    await user.click(trigger);

    expect(screen.getByRole('dialog', { name: /Sample Dialog/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Close modal/i })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
