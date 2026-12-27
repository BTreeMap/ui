import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { IconButton } from "./Button.tsx";

/** What someone just made, the next step with it as children, and a button to make another. */
export function Made({ mark, name, sub, again, onAgain, children }: { mark: ReactNode; name: string; sub?: string; again: string; onAgain: () => void; children: ReactNode }) {
    return (
        <section className="paper made" role="status">
            {mark}
            <div>
                <h1>{name}</h1>
                {sub && <p className="soft cut">{sub}</p>}
            </div>
            {children}
            <span className="again">
                <IconButton label={again} icon={Plus} onClick={onAgain} />
            </span>
        </section>
    );
}
