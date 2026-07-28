import { describe, it, expect } from 'vitest';

const isExpiringSoonOrExpired = (expiryDate) => {
  if (expiryDate === 'bezterminowa' || expiryDate === '2099-12-31') {
    return false;
  }
  const today = new Date();
  const expDate = new Date(expiryDate);
  const diffDays = (expDate - today) / (1000 * 3600 * 24);
  return diffDays <= 30;
};

describe('Testy Jednostkowe - Logika Licencji', () => {
  it('nie oznacza licencji bezterminowej jako wygasającej', () => {
    expect(isExpiringSoonOrExpired('bezterminowa')).toBe(false);
    expect(isExpiringSoonOrExpired('2099-12-31')).toBe(false);
  });

  it('poprawnie wykrywa licencję wygasającą w ciągu 30 dni', () => {
    const soonDate = new Date();
    soonDate.setDate(soonDate.getDate() + 10);
    const dateStr = soonDate.toISOString().split('T')[0];

    expect(isExpiringSoonOrExpired(dateStr)).toBe(true);
  });
});