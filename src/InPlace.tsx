import type { ReactNode } from "react";
import { useBrief } from "./useBrief.ts";
import { alone } from "./words.ts";

/** `error` lies over the children for as long as reading takes, `note` for as long as it is given. The children keep their room, their focus and what was typed. */
export function InPlace({ error, note, children }: { error: string | undefined; note?: string; children?: ReactNode }) {
    const [shown, hide] = useBrief(error && alone(error));
    const words = shown ?? note;
    // Key, click or tap brings children back at once. Scroll does not.
    // Class, not `:has(> .over)`: with that, Chromium computes styles of whole section again at each change in it.
    return (
        <span className={words ? "in-place covered" : "in-place"} onKeyDown={hide} onInput={hide} onClick={hide}>
            {children}
            {words && (
                <span role={shown ? "alert" : "status"} className={shown ? "over bad" : "over"}>
                    {words}
                </span>
            )}
        </span>
    );
}
