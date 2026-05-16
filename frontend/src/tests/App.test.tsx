import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders dashboard with Add Candidate button', () => {
  render(<App />);
  expect(screen.getByText(/LTI Talent Tracking/i)).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /add candidate/i }),
  ).toBeInTheDocument();
});
