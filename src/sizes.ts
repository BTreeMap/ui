// Unit of `length` is 3 bytes at most, and server takes four times as many bytes: what fits here fits there.
/** How long a text can be, as `length` counts it. */
export const SIZE = { name: 64, line: 256, note: 4096, link: 16_384, text: 2_097_152 } as const;

/** What to say about a text that is too long. `maxLength` would cut what someone pastes, and say nothing. */
export function tooLong(text: string, most: number): string | undefined {
    const over = text.length - most;
    return over > 0 ? `${over.toLocaleString("en")} ${over === 1 ? "character" : "characters"} too long` : undefined;
}
