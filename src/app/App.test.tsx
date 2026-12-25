// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  configured: true,
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signInWithPassword: vi.fn(),
  },
}));

vi.mock('../services/supabase', () => ({
  get supabase() {
    return mocks.configured ? { auth: mocks.auth } : null;
  },
}));

import { App } from './App';

describe('App sign-in', () => {
  beforeEach(() => {
    mocks.configured = true;
    mocks.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mocks.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
    mocks.auth.signInWithPassword.mockResolvedValue({
      error: { message: 'Invalid login credentials' },
    });
  });

  afterEach(cleanup);

  it('shows a configuration error when Supabase is missing', () => {
    mocks.configured = false;
    render(<App />);
    expect(screen.getByText(/Supabase is not configured/)).toBeInTheDocument();
  });

  it('shows the CMR staff login without a public sign-up option', async () => {
    render(<App />);
    expect(await screen.findByText('CMR RICE MILL · STAFF PORTAL')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'CMR Rice Mill logo' })).toBeInTheDocument();
    expect(screen.getByText(/Public sign-up is not available/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /sign up/i })).not.toBeInTheDocument();
  });

  it('submits staff credentials and displays authentication failures', async () => {
    render(<App />);
    const email = await screen.findByLabelText(/Email/);
    fireEvent.change(email, { target: { value: 'staff@example.com' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'temporary-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Invalid login credentials')).toBeInTheDocument();
    expect(mocks.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'staff@example.com',
      password: 'temporary-password',
    });
  });
});
