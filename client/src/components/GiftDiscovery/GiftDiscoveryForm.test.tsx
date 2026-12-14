import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GiftDiscoveryForm } from './GiftDiscoveryForm';

const initial = {
  recipientName: '',
  relationship: '',
  occasion: 'Christmas',
  budget: 2500,
  currency: 'INR' as const,
  interests: [],
  needs: '',
  emotionalImpact: '',
  additionalContext: '',
};

describe('GiftDiscoveryForm', () => {
  it('shows validation error when advancing without recipient name', () => {
    render(<GiftDiscoveryForm initialValue={initial} isSubmitting={false} onSubmit={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/who this gift is for/i);
  });

  it('advances through steps and submits valid data', () => {
    const onSubmit = vi.fn();
    render(<GiftDiscoveryForm initialValue={initial} isSubmitting={false} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/recipient’s name/i), { target: { value: 'Maya' } });
    fireEvent.change(screen.getByLabelText(/your relationship/i), { target: { value: 'Sister' } });
    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    // Step 2: select interest
    fireEvent.click(screen.getByRole('button', { name: 'Photography' }));
    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    // Step 3: emotional impact
    fireEvent.click(screen.getByRole('button', { name: 'Deeply seen & understood' }));
    fireEvent.click(screen.getByRole('button', { name: /consult santa/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].recipientName).toBe('Maya');
    expect(onSubmit.mock.calls[0][0].interests).toContain('Photography');
  });
});
