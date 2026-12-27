import type { ReactNode } from "react";
import { Asleep, type Emblem } from "./Emblem.tsx";

/** Screen with one thing to do, such as sign in. The emblem opens its eyes when someone reaches for the button. */
export function Gate({ emblem, foot, children }: { emblem: Emblem; foot?: ReactNode; children?: ReactNode }) {
    return (
        <main className="gate">
            <div className="name">
                <Asleep emblem={emblem} size={80} />
                <h1>{emblem.name}</h1>
            </div>
            {children}
            {foot && <div className="foot">{foot}</div>}
        </main>
    );
}
