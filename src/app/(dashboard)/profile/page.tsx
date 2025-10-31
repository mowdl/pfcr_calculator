"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormState = {
  name: string;
  email: string;
  currentPassword: string;
  newPassword: string;
  autoSaveEnabled: boolean;
};

const emptyState: FormState = {
  name: "",
  email: "",
  currentPassword: "",
  newPassword: "",
  autoSaveEnabled: false,
};

export default function ProfileSettingsPage() {
  const router = useRouter();
  const session = useSession();
  const [form, setForm] = useState<FormState>(emptyState);
  const [initial, setInitial] = useState<FormState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAuthenticated = useMemo(() => !!session.data?.user, [session.data]);

  useEffect(() => {
    let ignore = false;

    async function load() {
      if (!isAuthenticated) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const response = await fetch("/api/profile/settings", {
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          if (response.status === 401) {
            toast.error("Sign in to manage profile");
            router.push("/login");
          } else {
            toast.error("Failed to load profile settings");
          }
          return;
        }

        const data = (await response.json()) as {
          user: { name: string; email: string };
          autoSaveEnabled: boolean;
        };

        if (ignore) return;

        setForm((prev) => ({
          ...prev,
          name: data.user.name,
          email: data.user.email,
          autoSaveEnabled: data.autoSaveEnabled,
        }));
        setInitial({
          name: data.user.name,
          email: data.user.email,
          autoSaveEnabled: data.autoSaveEnabled,
          currentPassword: "",
          newPassword: "",
        });
      } catch {
        if (!ignore) {
          toast.error("Unexpected error loading profile");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    if (!session.isPending) {
      load();
    }

    return () => {
      ignore = true;
    };
  }, [isAuthenticated, router, session.isPending]);

  const pendingChanges = useMemo(() => {
    if (!initial) return false;

    return (
      form.name !== initial.name ||
      form.email !== initial.email ||
      form.newPassword.length > 0 ||
      form.autoSaveEnabled !== initial.autoSaveEnabled
    );
  }, [form, initial]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!initial) {
      toast.error("Profile not ready yet");
      return;
    }

    const payload: Record<string, unknown> = {};

    if (form.name.trim() && form.name.trim() !== initial.name) {
      payload.name = form.name.trim();
    }

    if (form.email.trim() && form.email.trim() !== initial.email) {
      payload.email = form.email.trim();
    }

    if (form.newPassword) {
      if (!form.currentPassword) {
        toast.error("Enter current password");
        return;
      }

      payload.newPassword = form.newPassword;
      payload.currentPassword = form.currentPassword;
    }

    if (form.autoSaveEnabled !== initial.autoSaveEnabled) {
      payload.autoSaveEnabled = form.autoSaveEnabled;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("Nothing to update");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/profile/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        toast.error(result?.message ?? "Failed to update profile");
        return;
      }

      toast.success("Profile updated");

      if (result?.user) {
        setInitial((prev) =>
          prev
            ? {
                ...prev,
                name: result.user.name,
                email: result.user.email,
                autoSaveEnabled:
                  typeof result.autoSaveEnabled === "boolean"
                    ? result.autoSaveEnabled
                    : prev.autoSaveEnabled,
              }
            : null,
        );
        setForm((prev) => ({
          ...prev,
          name: result.user.name,
          email: result.user.email,
          autoSaveEnabled:
            typeof result.autoSaveEnabled === "boolean"
              ? result.autoSaveEnabled
              : prev.autoSaveEnabled,
          currentPassword: "",
          newPassword: "",
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
        }));
      }

      session.refetch();
    } catch {
      toast.error("Unexpected error updating profile");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (session.isPending || isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="text-muted-foreground text-sm">Loading profile…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="text-muted-foreground text-sm">
          Sign in to manage your profile.
        </span>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl space-y-6 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Profile settings</CardTitle>
          <CardDescription>
            Update your account details and auto save preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Full name</FieldLabel>
                <FieldContent>
                  <Input
                    id="name"
                    name="name"
                    value={form.name}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        name: event.target.value,
                      }))
                    }
                    autoComplete="name"
                  />
                  <FieldDescription>
                    This name appears across the app.
                  </FieldDescription>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <FieldContent>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        email: event.target.value,
                      }))
                    }
                    autoComplete="email"
                  />
                  <FieldDescription>
                    Changing your email may require re-verification.
                  </FieldDescription>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
                <FieldContent>
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    value={form.currentPassword}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        currentPassword: event.target.value,
                      }))
                    }
                    autoComplete="current-password"
                  />
                  <FieldDescription>
                    Required only when updating your password.
                  </FieldDescription>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                <FieldContent>
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    value={form.newPassword}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        newPassword: event.target.value,
                      }))
                    }
                    autoComplete="new-password"
                  />
                  <FieldDescription>
                    Use at least 8 characters.
                  </FieldDescription>
                </FieldContent>
              </Field>

              {/* <Field orientation="responsive">
                <FieldLabel htmlFor="autoSaveEnabled">
                  Auto save scenarios
                </FieldLabel>
                <FieldContent>
                  <label className="flex items-center gap-3 text-sm">
                    <input
                      id="autoSaveEnabled"
                      name="autoSaveEnabled"
                      type="checkbox"
                      className="size-4 rounded border"
                      checked={form.autoSaveEnabled}
                      disabled={isSubmitting}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          autoSaveEnabled: event.target.checked,
                        }))
                      }
                    />
                    <span>Enable automatic saving of calculator inputs.</span>
                  </label>
                </FieldContent>
              </Field> */}
            </FieldGroup>

            <CardFooter className="px-0">
              <div className="flex w-full items-center justify-between">
                <span className="text-muted-foreground text-xs">
                  {pendingChanges
                    ? "Unsaved changes"
                    : "All changes saved"}
                </span>
                <Button type="submit" disabled={isSubmitting || !pendingChanges}>
                  {isSubmitting ? "Saving" : "Save changes"}
                </Button>
              </div>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

