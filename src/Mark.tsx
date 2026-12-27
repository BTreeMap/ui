import type { LucideIcon } from "lucide-react";
import { tone, tones } from "./tone.ts";

/** Mark of a thing: its icon, or the first letter of its name, on one tone of its ID. Without an ID it has no tone. `by` is the user who made it. */
export function Tile({ id, name = id ?? "", icon: Icon, large = false, by }: { id?: string; name?: string; icon?: LucideIcon; large?: boolean; by?: string }) {
    return (
        <span className={large ? "tile large" : "tile"} data-tone={id === undefined ? undefined : tone(id)}>
            {Icon ? <Icon size={large ? 28 : 20} aria-hidden /> : <b aria-hidden>{[...name.trim()][0]?.toUpperCase()}</b>}
            {by && <Avatar id={by} />}
        </span>
    );
}

/** Mark of a person: two tones of the user ID. */
export function Avatar({ id, large = false }: { id: string; large?: boolean }) {
    const [from, to] = tones(id, 2);
    return (
        <span className={large ? "avatar large" : "avatar"} data-tone={from} role="img" aria-label={`User ${id}`} title={id}>
            <i data-tone={to} />
        </span>
    );
}

/** Mark of content: four tones of its hash or address. The same content has the same patches. `by` is the user who made it. */
export function Patches({ id, by }: { id: string; by?: string }) {
    return (
        <span className="patches">
            {tones(id, 4).map((t) => (
                <i key={t} data-tone={t} />
            ))}
            {by && <Avatar id={by} />}
        </span>
    );
}
