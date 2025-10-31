import { NextResponse } from "next/server";
import { APIError } from "better-auth";
import { z } from "zod";
import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/drizzle";
import { profileSettings } from "@/drizzle/db/schema";

const patchSchema = z
  .object({
    name: z.string().trim().min(1).max(191).optional(),
    email: z.string().trim().email().optional(),
    currentPassword: z.string().min(1).optional(),
    newPassword: z.string().min(8).optional(),
    autoSaveEnabled: z.boolean().optional(),
  })
  .refine(
    (data) =>
      (!data.currentPassword && !data.newPassword) ||
      (data.currentPassword && data.newPassword),
    {
      message: "Provide current and new password",
      path: ["newPassword"],
    },
  );

async function requireSession(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return null;
  }
  return session;
}

export async function GET(request: Request) {
  const session = await requireSession(request);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const settings = await db
    .select()
    .from(profileSettings)
    .where(eq(profileSettings.userId, session.user.id))
    .limit(1);

  return NextResponse.json({
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      emailVerified: session.user.emailVerified,
    },
    autoSaveEnabled: settings[0]?.autoSaveEnabled ?? false,
  });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const validation = patchSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        message: "Invalid payload",
        errors: validation.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  }

  const payload = validation.data;

  if (
    payload.name === undefined &&
    payload.email === undefined &&
    payload.newPassword === undefined &&
    payload.autoSaveEnabled === undefined
  ) {
    return NextResponse.json(
      { message: "No changes provided" },
      { status: 400 },
    );
  }

  const session = await requireSession(request);
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const updateResults: string[] = [];

  try {
    if (payload.name && payload.name !== session.user.name) {
      await auth.api.updateUser({
        headers: request.headers,
        body: { name: payload.name },
      });
      updateResults.push("name");
    }

    if (payload.email && payload.email !== session.user.email) {
      await auth.api.changeEmail({
        headers: request.headers,
        body: { newEmail: payload.email },
      });
      updateResults.push("email");
    }

    if (payload.newPassword) {
      await auth.api.changePassword({
        headers: request.headers,
        body: {
          currentPassword: payload.currentPassword!,
          newPassword: payload.newPassword,
        },
      });
      updateResults.push("password");
    }

    if (payload.autoSaveEnabled !== undefined) {
      await db
        .insert(profileSettings)
        .values({
          userId: session.user.id,
          autoSaveEnabled: payload.autoSaveEnabled,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: profileSettings.userId,
          set: {
            autoSaveEnabled: payload.autoSaveEnabled,
            updatedAt: new Date(),
          },
        });
      updateResults.push("autoSaveEnabled");
    }
  } catch (error) {
    if (error instanceof APIError) {
      const status = typeof error.status === "number" ? error.status : 400;
      return NextResponse.json({ message: error.message }, { status });
    }

    return NextResponse.json(
      { message: "Unable to update profile" },
      { status: 500 },
    );
  }

  const refreshed = await auth.api.getSession({ headers: request.headers });

  const settings = await db
    .select()
    .from(profileSettings)
    .where(eq(profileSettings.userId, session.user.id))
    .limit(1);

  return NextResponse.json({
    updated: updateResults,
    user: refreshed?.user ?? session.user,
    autoSaveEnabled:
      settings[0]?.autoSaveEnabled ?? payload.autoSaveEnabled ?? false,
  });
}

