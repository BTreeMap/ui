import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./Button.tsx";

/** What someone is to say yes to. */
export interface Proposal {
    /** `Tile` or `Avatar` of what it is about. */
    mark: ReactNode;
    title: string;
    /** What it costs. */
    body: string;
    /** Label of the yes button: a verb. */
    action: string;
    /** Cannot be undone: the button is red, and the focus starts on Cancel. */
    danger?: boolean;
    /** Offers "Do not ask again", and runs when someone ticks it and says yes. */
    onStop?: () => void;
}

export function Confirm({ proposal, onAnswer }: { proposal: Proposal; onAnswer: (yes: boolean) => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const stop = useRef<HTMLInputElement>(null);
    const first = useRef<HTMLButtonElement>(null);
    const id = useId();
    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
        first.current?.focus();
    }, []);

    return (
        <dialog ref={dialog} className="confirm" aria-labelledby={`${id}t`} aria-describedby={`${id}b`} onClose={() => onAnswer(false)} onClick={(e) => e.target === e.currentTarget && onAnswer(false)}>
            <div className="group">
                <div className="line center">{proposal.mark}</div>
                <div>
                    <h2 id={`${id}t`} className="serif">
                        {proposal.title}
                    </h2>
                    <p id={`${id}b`} className="soft">
                        {proposal.body}
                    </p>
                </div>
                {proposal.onStop && (
                    <label className="line center">
                        <input ref={stop} type="checkbox" />
                        Do not ask again
                    </label>
                )}
                <div className="pair">
                    <Button ref={proposal.danger ? first : undefined} onClick={() => onAnswer(false)}>
                        Cancel
                    </Button>
                    <Button
                        kind={proposal.danger ? "danger" : "main"}
                        ref={proposal.danger ? undefined : first}
                        onClick={() => {
                            if (stop.current?.checked) proposal.onStop?.();
                            onAnswer(true);
                        }}
                    >
                        {proposal.action}
                    </Button>
                </div>
            </div>
        </dialog>
    );
}
