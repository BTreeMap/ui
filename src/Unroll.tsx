import { useState, type ReactNode } from "react";

/** Part whose height is unknown until it is `ready`. Nothing below it is drawn before that, so nothing jumps. `paper` waits as a sheet of paper. */
export function Unroll({ ready, paper = false, children }: { ready: boolean; paper?: boolean; children?: ReactNode }) {
    // Ready from start: no motion.
    const [waited] = useState(!ready);
    if (ready) return <div className={waited ? "unroll waited" : "unroll"}>{children}</div>;
    return (
        <div className="unroll" aria-busy="true">
            <div className={paper ? "paper mono" : undefined} role="status" aria-label="Loading">
                <i className="caret" />
            </div>
        </div>
    );
}
