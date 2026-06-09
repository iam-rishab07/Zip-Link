import { render, screen } from '@testing-library/react';
import App from './App';

test('renders ZipLink heading', () => {
  render(<App />);
  const headingElement = screen.getByRole('heading', { name: /ZipLink/i });
  expect(headingElement).toBeInTheDocument();
});
