import * as answers from "./answers.ts";
import { Button } from "./Button.tsx";
import { Empty, type Emblem } from "./Emblem.tsx";
import { alone } from "./words.ts";

/** Says what could not be read. Its button asks again for all that failed on the screen, or does `onRetry`. */
export function Unread({ emblem, busy, onRetry = answers.retry, children }: { emblem: Emblem; busy: boolean; onRetry?: () => void; children: string }) {
    return (
        <div className="unread" role="status">
            <Empty emblem={emblem}>{alone(children)}</Empty>
            <Button busy={busy} onClick={onRetry}>
                Try again
            </Button>
        </div>
    );
}
