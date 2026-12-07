import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TagInput } from '../src/components/TagInput';

describe('TagInput component', () => {
  it('adds normalized tags and removes them on click', async () => {
    const user = userEvent.setup();
    const Wrapper = () => {
      const [tags, setTags] = useState<string[]>(['q4']);
      return <TagInput tags={tags} onChange={setTags} />;
    };
    render(<Wrapper />);

    await user.type(screen.getByLabelText('Tag input'), 'Roadmap{Enter}');
    expect(screen.getByText('#roadmap')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove tag q4' }));
    expect(screen.queryByText('#q4')).not.toBeInTheDocument();
  });
});
