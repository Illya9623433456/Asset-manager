import { describe, it, expect } from 'vitest';

const filterSkills = (skills, search) => {
  if (!search) return skills;
  return skills.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
};

describe('Testy Jednostkowe - Logika Kompetencji', () => {
  const mockSkills = [
    { id: 1, name: 'React.js' },
    { id: 2, name: 'Symfony / PHP' },
    { id: 3, name: 'Docker / DevOps' }
  ];

  it('poprawnie filtruje kompetencje po wpisaniu frazy', () => {
    const result = filterSkills(mockSkills, 'react');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('React.js');
  });

  it('zwraca pełną listę dla pustego wyszukiwania', () => {
    const result = filterSkills(mockSkills, '');
    expect(result).toHaveLength(3);
  });
});