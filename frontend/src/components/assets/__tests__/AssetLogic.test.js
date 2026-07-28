import { describe, it, expect } from 'vitest';

const getAssetDisplayStatus = (asset) => {
  if (asset.isDeleted) return 'Zutylizowany';
  if (asset.employeeId) return 'Przypisany';
  return 'Dostępny w magazynie';
};

describe('Testy Jednostkowe - Logika Sprzętu', () => {
  it('oznacza sprzęt z ID pracownika jako Przypisany', () => {
    const asset = { name: 'Dell XPS', employeeId: 5, isDeleted: false };
    expect(getAssetDisplayStatus(asset)).toBe('Przypisany');
  });

  it('oznacza sprzęt bez pracownika jako Dostępny w magazynie', () => {
    const asset = { name: 'ThinkPad T14', employeeId: null, isDeleted: false };
    expect(getAssetDisplayStatus(asset)).toBe('Dostępny w magazynie');
  });
});