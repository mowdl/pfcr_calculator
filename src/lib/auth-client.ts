"use client";

import { createAuthClient } from "better-auth/react";

const client = createAuthClient();

export const authClient = client;
export const useSession = client.useSession;

