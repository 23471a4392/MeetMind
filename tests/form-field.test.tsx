import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormField } from '../src/components/FormField';

describe('FormField component', () => {
  it('binds label, aria-invalid, and error alert message', () => {
    render(
      <FormField id="title-input" label="Meeting Title" error="Title is required" required>
        <input className="input" />
      </FormField>
    );
    const input = screen.getByLabelText('Meeting Title *');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'title-input-error');
    expect(screen.getByRole('alert')).toHaveTextContent('Title is required');
  });
});
