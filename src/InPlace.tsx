import type { ReactNode } from "react";
import { useBrief } from "./useBrief.ts";
import { alone } from "./words.ts";

/** `error` lies over the children for as long as reading takes, `note` for as long as it is given. The children keep their room, their focus and what was typed. */
export function InPlace({ error, note, children }: { error: string | undefined; note?: string; children?: ReactNode }) {
    const [shown, hide] = useBrief(error && alone(error));
    // Key, click or tap brings children back at once. Scroll does not.
    return (
        <span className="in-place" onKeyDown={hide} onInput={hide} onClick={hide}>
            {children}
            {(shown ?? note) && (
                <span role={shown ? "alert" : "status"} className={shown ? "over bad" : "over"}>
                    {shown ?? note}
                </span>
            )}
        </span>
    );
}
