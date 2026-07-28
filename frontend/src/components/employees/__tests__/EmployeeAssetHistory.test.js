import { describe, it, expect } from 'vitest';

const categorizeEmployeeAssets = (assetsHistory) => {
  const current = assetsHistory.filter(a => a.isCurrentlyAssigned);
  const past = assetsHistory.filter(a => !a.isCurrentlyAssigned);

  return {
    currentCount: current.length,
    pastCount: past.length,
    hasHistory: assetsHistory.length > 0
  };
};

describe('Testy Jednostkowe - Historia Sprzętu Pracownika', () => {
  it('poprawnie rozdziela aktualnie przypisany sprzęt od wycofanego/historycznego', () => {
    const mockHistory = [
      { id: 1, name: 'MacBook Pro', isCurrentlyAssigned: true },
      { id: 2, name: 'Dell Monitor', isCurrentlyAssigned: true },
      { id: 3, name: 'Stary ThinkPad', isCurrentlyAssigned: false } 
    ];

    const result = categorizeEmployeeAssets(mockHistory);

    expect(result.currentCount).toBe(2);
    expect(result.pastCount).toBe(1);
    expect(result.hasHistory).toBe(true);
  });

  it('zwraca zerowe wartości dla pracownika bez historii sprzętu', () => {
    const result = categorizeEmployeeAssets([]);
    expect(result.currentCount).toBe(0);
    expect(result.pastCount).toBe(0);
    expect(result.hasHistory).toBe(false);
  });
});