import { useState } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Modal } from '../src/components/Modal';

function ModalHarness() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Launch Dialog
      </button>
      <Modal open={open} title="Sample Dialog" onClose={() => setOpen(false)}>
        <input
          aria-label="Dialog Field"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="button" onClick={() => setOpen(false)}>
          Save
        </button>
      </Modal>
    </div>
  );
}

describe('Modal focus management (MM-88)', () => {
  afterEach(() => cleanup());

  it('moves focus into modal, preserves input focus across re-renders, and restores trigger focus on close', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    const trigger = screen.getByRole('button', { name: /Launch Dialog/i });
    await user.click(trigger);

    expect(screen.getByRole('dialog', { name: /Sample Dialog/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Close modal/i })).toHaveFocus();

    const field = screen.getByLabelText(/Dialog Field/i);
    await user.type(field, 'MeetMind Focus Fix');
    expect(field).toHaveValue('MeetMind Focus Fix');
    expect(field).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
