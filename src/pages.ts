/** List as far as it was read. `next` leads to the following page, and is null at the end. */
export interface Pages<T> {
    readonly items: readonly T[];
    readonly next: string | null;
}

/** Adds a page, if the list still ends where that page was asked for. */
export function append<T>(list: Pages<T>, at: string, page: Pages<T>, id: (item: T) => string): Pages<T> {
    if (list.next !== at) return list;
    const here = new Set(list.items.map(id));
    return { items: [...list.items, ...page.items.filter((item) => !here.has(id(item)))], next: page.next };
}

/** Takes a new first page and keeps the older ones, so that a reader keeps the place. */
export function renew<T>(list: Pages<T>, first: Pages<T>, id: (item: T) => string): Pages<T> {
    // No overlap: news may hide between, only new page is true.
    const last = first.items.at(-1);
    if (first.next === null || last === undefined) return first;
    const meet = list.items.findIndex((item) => id(item) === id(last));
    const now = new Set(first.items.map(id));
    const rest = meet < 0 ? [] : list.items.slice(meet + 1).filter((item) => !now.has(id(item)));
    return rest.length ? { items: [...first.items, ...rest], next: list.next } : first;
}
