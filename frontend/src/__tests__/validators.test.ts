import { describe, it, expect } from 'vitest';
import {
  LoginSchema,
  RegisterSchema,
  StylePreferencesSchema,
  GarmentFilterSchema,
} from '../lib/validators';

describe('Validation Schemas', () => {
  describe('LoginSchema', () => {
    it('accepts valid credentials', () => {
      const result = LoginSchema.safeParse({
        email: 'alex.riviere@luxuryatelier.com',
        password: 'Password123!',
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid email formats', () => {
      const result = LoginSchema.safeParse({
        email: 'not-an-email',
        password: 'Password123!',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('valid email');
      }
    });

    it('rejects passwords shorter than 6 characters', () => {
      const result = LoginSchema.safeParse({
        email: 'user@test.com',
        password: '123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('at least 6 characters');
      }
    });
  });

  describe('RegisterSchema', () => {
    const validData = {
      name: 'Eleanor Vance',
      email: 'eleanor@hautecouture.fr',
      password: 'Couture2026Mastery',
      confirmPassword: 'Couture2026Mastery',
      agreeToTerms: true,
    };

    it('validates correct registration inputs', () => {
      const result = RegisterSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('requires password confirmation to match', () => {
      const result = RegisterSchema.safeParse({
        ...validData,
        confirmPassword: 'MismatchPassword123',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Passwords do not match');
      }
    });

    it('requires uppercase letter and number in password', () => {
      const noNumber = RegisterSchema.safeParse({
        ...validData,
        password: 'alllettersnocounter',
        confirmPassword: 'alllettersnocounter',
      });
      expect(noNumber.success).toBe(false);

      const noUpper = RegisterSchema.safeParse({
        ...validData,
        password: 'lower12345678',
        confirmPassword: 'lower12345678',
      });
      expect(noUpper.success).toBe(false);
    });

    it('rejects if terms are not accepted', () => {
      const result = RegisterSchema.safeParse({
        ...validData,
        agreeToTerms: false,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('StylePreferencesSchema', () => {
    it('applies default budget and fit preferences', () => {
      const parsed = StylePreferencesSchema.parse({
        styles: ['Minimalist', 'Monochrome'],
        occasions: ['Gala', 'Runway'],
        colors: ['Obsidian Black', 'Chalk White'],
      });

      expect(parsed.budgetMin).toBe(0);
      expect(parsed.budgetMax).toBe(2000);
      expect(parsed.fitPreference).toBe('fitted');
      expect(parsed.avoidedColors).toEqual([]);
    });

    it('requires at least one style, occasion, and color', () => {
      const invalid = StylePreferencesSchema.safeParse({
        styles: [],
        occasions: [],
        colors: [],
      });
      expect(invalid.success).toBe(false);
    });
  });

  describe('GarmentFilterSchema', () => {
    it('sets appropriate default pagination and sort order', () => {
      const filter = GarmentFilterSchema.parse({});
      expect(filter.sort).toBe('newest');
      expect(filter.page).toBe(1);
      expect(filter.limit).toBe(24);
    });

    it('accepts valid category and price filters', () => {
      const filter = GarmentFilterSchema.parse({
        category: 'OUTERWEAR',
        priceMin: 500,
        priceMax: 3500,
        sort: 'price_desc',
      });
      expect(filter.category).toBe('OUTERWEAR');
      expect(filter.priceMin).toBe(500);
      expect(filter.priceMax).toBe(3500);
      expect(filter.sort).toBe('price_desc');
    });
  });
});
