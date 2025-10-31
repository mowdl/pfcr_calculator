"use client"

import { useState, type ComponentProps } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as z from "zod"
import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { motion } from "motion/react"

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export function LoginForm({
  className,
  ...props
}: ComponentProps<"form">) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await authClient.signIn.email(
          {
            email: value.email,
            password: value.password,
          },
          {
            onRequest: () => {
              setIsSubmitting(true)
            },
            onSuccess: () => {
              toast.success("Logged in successfully")
              router.push("/")
            },
            onError: ({ error }) => {
              toast.error(error?.message ?? "Unable to log in")
            },
          }
        )
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to log in")
      } finally {
        setIsSubmitting(false)
      }
    },
  })

  return (
    <form
      noValidate
      className={cn("flex flex-col gap-6", className)}
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Enter your credentials to access your account
          </p>
        </div>
        <form.Field name="email">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="m@example.com"
                  autoComplete="email"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>
        <form.Field name="password">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  aria-invalid={isInvalid}
                  autoComplete="current-password"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>
        <Field>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </Field>
        <Field>
          <Button
            type="button"
            variant="outline"
            asChild
            className="group relative overflow-hidden"
          >
            <Link href="/signup" className="relative flex items-center">
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 bg-primary transition-transform duration-200 ease-out rotate-30 scale-y-800 scale-x-220 translate-x-[-130%] translate-y-full group-hover:translate-x-0 group-hover:translate-y-0"
              />
              <span className="relative z-10 transition-colors duration-800 group-hover:text-black">
                Need an account? Sign up
              </span>
            </Link>
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}

