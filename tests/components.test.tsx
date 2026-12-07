import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable } from '../src/components/DataTable';

interface SampleRow {
  id: string;
  name: string;
  count: number;
}

describe('Reusable UI Components', () => {
  it('DataTable sorts columns and manages multi-row selection', async () => {
    const user = userEvent.setup();
    const rows: SampleRow[] = [
      { id: '1', name: 'Zeta', count: 10 },
      { id: '2', name: 'Alpha', count: 2 },
    ];

    const Wrapper = () => {
      const [selected, setSelected] = useState<string[]>([]);
      return (
        <div>
          <span data-testid="sel-count">{selected.length}</span>
          <DataTable
            rows={rows}
            getRowKey={(r) => r.id}
            selectable
            selectedKeys={selected}
            onSelectionChange={setSelected}
            columns={[
              { key: 'name', header: 'Name', sortable: true, sortValue: (r) => r.name, render: (r) => r.name },
              { key: 'count', header: 'Count', sortable: true, sortValue: (r) => r.count, render: (r) => r.count },
            ]}
          />
        </div>
      );
    };

    render(<Wrapper />);
    await user.click(screen.getByRole('button', { name: /Name/i }));
    const cells = screen.getAllByRole('cell');
    expect(cells[1].textContent).toBe('Alpha');

    await user.click(screen.getByLabelText('Select all rows'));
    expect(screen.getByTestId('sel-count').textContent).toBe('2');
  });
});
