/** Thrown when a typed value is turned down. `field` is the name that its form gives it. */
export class Invalid extends Error {
    readonly field: string;

    constructor(field: string, message: string) {
        super(message);
        this.field = field;
    }
}
