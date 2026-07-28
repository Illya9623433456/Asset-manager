import { describe, it, expect } from 'vitest';

const validateEmployee = (data) => {
  const errors = {};
  if (!data.firstName || data.firstName.trim() === '') {
    errors.firstName = 'Imię jest wymagane';
  }
  if (!data.lastName || data.lastName.trim() === '') {
    errors.lastName = 'Nazwisko jest wymagane';
  }
  if (!data.email || !data.email.includes('@')) {
    errors.email = 'Niepoprawny adres e-mail';
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

describe('Testy Jednostkowe - Walidacja Pracowników', () => {
  it('odrzuca puste dane pracownika', () => {
    const result = validateEmployee({ firstName: '', lastName: '', email: '' });
    expect(result.isValid).toBe(false);
    expect(result.errors.firstName).toBe('Imię jest wymagane');
  });

  it('odrzuca błędny format e-mail', () => {
    const result = validateEmployee({ firstName: 'Jan', lastName: 'Kowalski', email: 'jankowalski.pl' });
    expect(result.isValid).toBe(false);
    expect(result.errors.email).toBe('Niepoprawny adres e-mail');
  });

  it('akceptuje poprawne dane pracownika', () => {
    const result = validateEmployee({ firstName: 'Jan', lastName: 'Kowalski', email: 'jan@firma.pl' });
    expect(result.isValid).toBe(true);
  });
});