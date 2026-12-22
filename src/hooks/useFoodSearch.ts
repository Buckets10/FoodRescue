import { useEffect, useState } from 'react';
import { BehaviorSubject, combineLatest, from } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { FoodItem } from '../types';

export const normalizeQuery = (q: string) => q.trim().toLowerCase();

/** Titik ganti ke API pencarian remote; saat ini async lokal. */
export async function searchItems(query: string, items: readonly FoodItem[]): Promise<FoodItem[]> {
    if (!query) return [...items];
    return items.filter(
        (i) => i.name.toLowerCase().includes(query) || i.donorName.toLowerCase().includes(query)
    );
}

/**
 * Pipeline reaktif:  ketikan -> debounceTime(300) -> distinctUntilChanged
 *                    -> combineLatest(items) -> switchMap(search)
 * switchMap membatalkan pencarian lama bila ada ketikan baru (tidak ada hasil usang).
 */
export function useFoodSearch(items: readonly FoodItem[], debounceMs = 300) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<FoodItem[]>(() => [...items]);
    const [query$] = useState(() => new BehaviorSubject<string>(''));
    const [items$] = useState(() => new BehaviorSubject<readonly FoodItem[]>(items));

    useEffect(() => { query$.next(query); }, [query, query$]);
    useEffect(() => { items$.next(items); }, [items, items$]);

    useEffect(() => {
        const sub = combineLatest([
            query$.pipe(debounceTime(debounceMs), map(normalizeQuery), distinctUntilChanged()),
            items$,
        ])
            .pipe(switchMap(([q, list]) => from(searchItems(q, list))))
            .subscribe(setResults);
        return () => sub.unsubscribe(); // zero leak
    }, [query$, items$, debounceMs]);

    return { query, setQuery, results };
}
