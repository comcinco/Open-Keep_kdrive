// Copyright (c) 2026. Licensed under AGPLv3.

/**
 * An error whose message is already written for the user, in the app's language.
 * Sync shows it as is, instead of the provider's generic "sync failed".
 */
export class UserFacingError extends Error {
    constructor(message: string, options?: ErrorOptions) {
        super(message, options);
        this.name = "UserFacingError";
    }
}
