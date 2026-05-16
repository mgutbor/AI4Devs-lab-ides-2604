import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CandidateForm from '../components/CandidateForm';

jest.mock('../api/candidates', () => ({
  createCandidate: jest.fn(),
  ApiError: class ApiError extends Error {
    constructor(
      public status: number,
      message: string,
    ) {
      super(message);
    }
  },
}));

describe('CandidateForm', () => {
  it('renders required personal information fields', () => {
    render(<CandidateForm onCancel={jest.fn()} onSuccess={jest.fn()} />);

    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/CV \(PDF or DOCX\)/i),
    ).toBeInTheDocument();
  });

  it('shows validation error for invalid email on change', async () => {
    render(<CandidateForm onCancel={jest.fn()} onSuccess={jest.fn()} />);

    userEvent.type(screen.getByLabelText(/^email/i), 'bad-email');

    await waitFor(() => {
      expect(screen.getByText(/invalid email format/i)).toBeInTheDocument();
    });
  });

  it('disables submit when required fields are empty', () => {
    render(<CandidateForm onCancel={jest.fn()} onSuccess={jest.fn()} />);

    expect(
      screen.getByRole('button', { name: /create candidate/i }),
    ).toBeDisabled();
  });
});
