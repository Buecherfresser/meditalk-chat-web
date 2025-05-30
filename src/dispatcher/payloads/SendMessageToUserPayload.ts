/*
meditalk file
*/

import { Action } from "../actions";

export interface SendMessageToUserPayload {
    action: Action.SendMessageToUser;
    userId: string;
    message: string;
    htmlMessage?: string;
} 