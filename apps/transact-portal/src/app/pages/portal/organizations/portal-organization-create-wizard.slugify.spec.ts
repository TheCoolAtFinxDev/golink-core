import { slugify } from './portal-organization-create-wizard.component';

describe('slugify', () => {
  it('transliterates accents and collapses separators', () => {
    expect(slugify('Test Café & Co. Ltd')).toBe('test-cafe-and-co-ltd');
  });
  it('trims and never produces double or edge hyphens', () => {
    expect(slugify('  --Ña  Lelefa   Holdings!! ')).toBe('na-lelefa-holdings');
  });
  it('is empty for nothing usable', () => {
    expect(slugify('???')).toBe('');
  });
});
