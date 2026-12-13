import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WinBadge } from '@/app/components/WinBadge';

const noop = () => {};

describe('WinBadge', () => {
  it('renders nothing while not visible', () => {
    const { container } = render(
      <WinBadge visible={false} onClose={noop} title="Puzzle Complete!" />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the title when visible', () => {
    render(<WinBadge visible onClose={noop} title="Puzzle Complete!" />);
    expect(screen.getByText('Puzzle Complete!')).toBeInTheDocument();
  });

  // The badge is mounted only on a win, so without a live region a screen
  // reader is told nothing when it appears. All nine games win through this
  // component, so this assertion covers every one of them.
  it('announces itself as a polite live region', () => {
    render(<WinBadge visible onClose={noop} title="Puzzle Complete!" />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
  });

  it('includes the score and the saved-score message in the announcement', () => {
    render(
      <WinBadge
        visible
        onClose={noop}
        title="Puzzle Complete!"
        score={42}
        moves={7}
        message="Score saved for Mason!"
      />
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('42');
    expect(status).toHaveTextContent('Score saved for Mason!');
  });

  it('exposes a labelled close control', async () => {
    const onClose = vi.fn();
    const { default: userEvent } = await import('@testing-library/user-event');
    render(<WinBadge visible onClose={onClose} title="Puzzle Complete!" />);
    await userEvent.click(screen.getByRole('button', { name: 'Close results' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
