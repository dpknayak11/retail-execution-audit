// FILE: src/tests/TemplateWizard.test.js
import { render, screen, fireEvent } from '@testing-library/react';
import TemplateWizard from '../pages/TemplateWizard';
import { BrowserRouter } from 'react-router-dom';

test('can create template wizard flow', () => {
  render(<BrowserRouter><TemplateWizard /></BrowserRouter>);
  // step 1
  fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: 'Test Template' } });
  fireEvent.change(screen.getByLabelText(/Desc/i), { target: { value: 'desc' } });
  fireEvent.click(screen.getByText(/Next/i));
  // step 2
  fireEvent.click(screen.getByText(/Add Section/i));
  fireEvent.click(screen.getByText(/Next/i));
  // step 3
  fireEvent.click(screen.getByText(/Add Question/i));
  fireEvent.change(screen.getByLabelText(/Question/i), { target: { value: 'Q1' } });
  fireEvent.change(screen.getByLabelText(/Type/i), { target: { value: 'text' } });
  fireEvent.click(screen.getByText(/Next/i));
  // step 4
  expect(screen.getByText(/Test Template/)).toBeInTheDocument();
});
// short: test wizard flow
