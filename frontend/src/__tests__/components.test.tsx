import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Input } from '../components/ui/Input';

describe('UI Design System Components', () => {
  describe('Button', () => {
    it('renders button label and handles click', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>Explore Atelier</Button>);
      
      const button = screen.getByRole('button', { name: /explore atelier/i });
      expect(button).toBeInTheDocument();
      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('renders in disabled state when disabled is set', () => {
      render(<Button disabled>Disabled Action</Button>);
      const button = screen.getByRole('button', { name: /disabled action/i });
      expect(button).toBeDisabled();
    });

    it('displays loading spinner and disables interaction when isLoading is true', () => {
      const handleClick = vi.fn();
      render(<Button isLoading onClick={handleClick}>Generating Fitting</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      fireEvent.click(button);
      expect(handleClick).not.toHaveBeenCalled();
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
  });

  describe('Badge', () => {
    it('renders badge text and custom variants', () => {
      const { rerender } = render(<Badge variant="accent">Silk Satin</Badge>);
      expect(screen.getByText('Silk Satin')).toBeInTheDocument();

      rerender(<Badge variant="muted">Archive 2025</Badge>);
      expect(screen.getByText('Archive 2025')).toBeInTheDocument();
    });
  });

  describe('ProgressBar', () => {
    it('renders clamped percentage correctly', () => {
      render(<ProgressBar progress={75.4} label="Synthesizing Silhouette" showPercentage />);
      expect(screen.getByText('Synthesizing Silhouette')).toBeInTheDocument();
      expect(screen.getByText('75%')).toBeInTheDocument();
    });

    it('clamps negative and excessive values safely', () => {
      const { rerender } = render(<ProgressBar progress={150} showPercentage />);
      expect(screen.getByText('100%')).toBeInTheDocument();

      rerender(<ProgressBar progress={-20} showPercentage />);
      expect(screen.getByText('0%')).toBeInTheDocument();
    });
  });

  describe('Input', () => {
    it('renders label, placeholder, and triggers onChange', () => {
      const handleChange = vi.fn();
      render(
        <Input
          label="Email Address"
          placeholder="name@couture.com"
          onChange={handleChange}
        />
      );

      expect(screen.getByText('Email Address')).toBeInTheDocument();
      const input = screen.getByPlaceholderText('name@couture.com');
      fireEvent.change(input, { target: { value: 'client@atelier.com' } });
      expect(handleChange).toHaveBeenCalled();
    });

    it('renders error message in error state', () => {
      render(
        <Input
          label="Password"
          error="Password must contain at least 8 characters"
        />
      );
      expect(screen.getByText('Password must contain at least 8 characters')).toBeInTheDocument();
    });
  });
});
