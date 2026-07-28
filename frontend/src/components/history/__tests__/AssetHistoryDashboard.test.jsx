import { describe, it, expect } from 'vitest';

const parseHistoryStatus = (entry) => {
  const isAssigned = Boolean(entry.employeeName && entry.employeeName !== 'Nieprzypisany');
  const isDeleted = entry.isDeleted;

  if (isDeleted) {
    return 'Usunięty / Zutylizowany';
  } else if (isAssigned) {
    return entry.status || 'W użyciu';
  }
  return 'Wolny w magazynie';
};

describe('Testy Jednostkowe - Logika Widoku Historii Sprzętu', () => {
  it('poprawnie wylicza status dla sprzętu zutylizowanego (Soft Delete)', () => {
    const mockEntry = {
      id: 1,
      assetName: 'MacBook Pro M1',
      employeeName: 'Tomasz Mazur',
      status: 'W użyciu',
      isDeleted: true
    };

    expect(parseHistoryStatus(mockEntry)).toBe('Usunięty / Zutylizowany');
  });

  it('poprawnie rozpoznaje sprzęt wolny w magazynie', () => {
    const mockEntry = {
      id: 2,
      assetName: 'Dell Monitor 27"',
      employeeName: 'Nieprzypisany',
      status: 'dostępny',
      isDeleted: false
    };

    expect(parseHistoryStatus(mockEntry)).toBe('Wolny w magazynie');
  });

  it('poprawnie wylicza status dla sprzętu w użyciu', () => {
    const mockEntry = {
      id: 3,
      assetName: 'iPhone 15 Pro',
      employeeName: 'Karolina Kowalska',
      status: 'W użyciu',
      isDeleted: false
    };

    expect(parseHistoryStatus(mockEntry)).toBe('W użyciu');
  });
});