import type { ReactNode } from "react";
import { Check, CircleAlert } from "lucide-react";
import { alone } from "./words.ts";

// Screen reader: bad interrupts, good waits, advice waits to be found.
const ROLE = { ok: "status", warn: "note", bad: "alert" } as const;

/** Message with a place of its own. `warn` is advice, `bad` is what failed. */
export function Note({ kind = "bad", id, children }: { kind?: keyof typeof ROLE; id?: string; children: ReactNode }) {
    const Icon = kind === "ok" ? Check : CircleAlert;
    // Bad follows field or button it is about, which shows that already: no icon.
    return (
        <div id={id} role={ROLE[kind]} className={`note ${kind}`}>
            {kind !== "bad" && <Icon size={20} aria-hidden />}
            <div className="grow">{typeof children === "string" ? alone(children) : children}</div>
        </div>
    );
}
