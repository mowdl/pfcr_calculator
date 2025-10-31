"use client"

import { ComponentProps } from "react"
import NumberFlow from "@number-flow/react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type CalculatorMode = "profit-target" | "net-profit"

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function formatPercent(value: number) {
  if (!Number.isFinite(value)) {
    return percentFormatter.format(0)
  }

  return percentFormatter.format(value)
}

type NumberFlowProps = ComponentProps<typeof NumberFlow>

type MetricCardProps = {
  title: string
  value: number
  description: string
  format?: NumberFlowProps["format"]
  locales?: NumberFlowProps["locales"]
  suffix?: NumberFlowProps["suffix"]
}

function MetricCard({
  title,
  value,
  description,
  format,
  locales = "en-US",
  suffix,
}: MetricCardProps) {
  const safeValue = Number.isFinite(value) ? value : 0

  return (
    // <div className="rounded-lg border border-[#2c3832] bg-linear-to-b from-[#191f1c] to-[#0f0a0a] p-4 shadow-sm">
    <div className="rounded-lg bg-black shadow-glow-green p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <p className="text-lg font-semibold">
        <NumberFlow value={safeValue} format={format} locales={locales} suffix={suffix} />
      </p>
      <p className="text-muted-foreground mt-1 text-xs">{description}</p>
    </div>
  )
}

export type ResultsCardProps = {
  isCompliant: boolean
  complianceBadgeClass: string
  parsedRule: number
  actualConsistency: number
  netProfit: number
  maxAllowed: number
  mode: CalculatorMode
  highestDay: number
}

export function ResultsCard({
  isCompliant,
  complianceBadgeClass,
  parsedRule,
  actualConsistency,
  netProfit,
  maxAllowed,
  mode,
  highestDay,
}: ResultsCardProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle>Results &amp; Analysis</CardTitle>
        <CardDescription>
          Key metrics update in real time as you adjust the plan.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Compliance Status
            </p>
            <div
              className={
                "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium" +
                " " +
                complianceBadgeClass
              }
            >
              {isCompliant ? "Within rule" : "Violation detected"}
            </div>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            Rule threshold: {formatPercent(parsedRule)} of total profit
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <MetricCard
            title="Actual Consistency %"
            value={actualConsistency}
            format={{
              style: "percent",
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            }}
            description="Highest day as a share of net profit."
          />
          <MetricCard
            title="Net Profit"
            value={netProfit}
            format={{
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 2,
            }}
            description="Sum of all entered trading days."
          />
          <MetricCard
            title="Max Allowed"
            value={maxAllowed}
            format={{
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 2,
            }}
            description={
              mode === "profit-target"
                ? "Target × consistency rule."
                : "Current profit × consistency rule."
            }
          />
          <MetricCard
            title="Highest Day Profit"
            value={highestDay}
            format={{
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 2,
            }}
            description="Maximum positive day in your distribution."
          />
        </div>
      </CardContent>
    </Card>
  )
}
