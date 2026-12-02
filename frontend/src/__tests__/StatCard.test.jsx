import React from 'react';
import { render, screen } from '@testing-library/react';
import StatCard from '../components/StatCard';

test('renders StatCard title, value, and subtitle', () => {
  render(<StatCard title="Active Learners" value={420} subtitle="Across Branches" icon={<span />} />);
  expect(screen.getByText('Active Learners')).toBeInTheDocument();
  expect(screen.getByText('420')).toBeInTheDocument();
  expect(screen.getByText('Across Branches')).toBeInTheDocument();
});
