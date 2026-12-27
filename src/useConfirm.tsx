import { useRef, useState, type ReactNode } from "react";
import { Confirm, type Proposal } from "./Confirm.tsx";

/** Asks before what cannot be taken back. Draw the first value on the screen, and await the second. Escape, Cancel and a click beside the dialog mean no. */
export function useConfirm(): [dialog: ReactNode, confirm: (proposal: Proposal) => Promise<boolean>] {
    const [proposal, setProposal] = useState<Proposal | null>(null);
    const answer = useRef<(yes: boolean) => void>(() => {});
    const confirm = (next: Proposal) => {
        setProposal(next);
        return new Promise<boolean>((resolve) => {
            answer.current = resolve;
        });
    };
    const finish = (yes: boolean) => {
        setProposal(null);
        answer.current(yes);
    };
    return [proposal && <Confirm proposal={proposal} onAnswer={finish} />, confirm];
}
