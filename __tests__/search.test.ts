import { normalizeQuery, searchItems } from '../src/hooks/useFoodSearch';
import { makeDummyFood } from '../src/data/dummyFood';

it('menormalisasi pencarian dan menyaring nama makanan/donatur', async () => {
    const items = makeDummyFood();
    expect(normalizeQuery('  Resto  ')).toBe('resto');
    await expect(searchItems('resto', items)).resolves.toEqual([items[0]]);
    await expect(searchItems('', items)).resolves.toEqual(items);
});
