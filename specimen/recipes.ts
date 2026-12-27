import { answers, Invalid, pages, SIZE, tooLong, type Pages, type Source } from "../src/index.ts";

export interface Recipe {
    readonly id: string;
    readonly name: string;
    readonly by: string;
    readonly at: number;
}

export const ME = "9c41e07b-5d2f-4a86-b1c3-7e0f4d9a2b68";
const JOAN = "2f80ab16-7c3d-4e52-9a01-c64d5be7f390";
const DAY = 86_400_000;
const PAGE = 4;

// Server in memory. It can be slow, and it can fail. Tests reach it from outside.
export const server = { slow: false, fails: false, reads: 0 };
Object.assign(window, { server });
const reach = (signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => (server.fails ? reject(new Error("No response")) : resolve()), server.slow ? 2000 : 150);
        signal?.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)));
    });

const cook = (name: string, by: string, days: number): Recipe => ({ id: name.toLowerCase().replaceAll(/\W+/g, "-"), name, by, at: Date.now() - days * DAY });
let book: readonly Recipe[] = [
    cook("Miso soup", ME, 1),
    cook("Rye bread", JOAN, 4),
    cook("Apple cake", ME, 9),
    cook("Mushroom risotto with thyme", JOAN, 16),
    cook("Lentil stew", ME, 23),
    cook("Oat pancakes", JOAN, 400),
];

export interface Filters {
    readonly q: string;
    readonly by?: string;
}

const page = async ({ q, by }: Filters, from: number, signal?: AbortSignal): Promise<Pages<Recipe>> => {
    server.reads++;
    await reach(signal);
    const found = book.filter((recipe) => recipe.name.toLowerCase().includes(q.toLowerCase()) && (!by || recipe.by === by));
    return { items: found.slice(from, from + PAGE), next: found.length > from + PAGE ? String(from + PAGE) : null };
};
const id = (recipe: Recipe) => recipe.id;

export const recipes = (filters: Filters): Source<Pages<Recipe>> => ({
    key: `recipes:${filters.by ?? ""}:${filters.q}`,
    read: (signal) => page(filters, 0, signal),
    join: (before, now) => pages.renew(before, now, id),
});

export async function more(filters: Filters, next: string): Promise<void> {
    const more = await page(filters, Number(next));
    answers.extend(recipes(filters), (list) => pages.append(list, next, more, id));
}

export async function create(typed: string): Promise<Recipe> {
    const name = typed.trim();
    const problem = tooLong(name, SIZE.name) ?? (book.some((recipe) => recipe.name === name) ? "Already in the book" : undefined);
    if (problem) throw new Invalid("name", problem);
    await reach();
    const recipe = cook(name, ME, 0);
    book = [recipe, ...book];
    answers.changed("recipes");
    return recipe;
}

export async function remove(recipe: Recipe): Promise<void> {
    await reach();
    book = book.filter((other) => other !== recipe);
    answers.changed("recipes");
}
