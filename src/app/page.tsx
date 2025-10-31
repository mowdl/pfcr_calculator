"use client"

import { useMemo, useState } from "react"

import { BarChartCard } from "@/components/bar-chart"
import { ResultsCard } from "@/components/calculator/results-card"
import { ScenarioSetupCard } from "@/components/calculator/scenario-setup-card"

type CalculatorMode = "profit-target" | "net-profit"

type TradingDay = {
  id: string
  value: string
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function formatCurrency(value: number) {
  if (!Number.isFinite(value)) {
    return currencyFormatter.format(0)
  }

  return currencyFormatter.format(value)
}

function formatPercent(value: number) {
  if (!Number.isFinite(value)) {
    return percentFormatter.format(0)
  }

  return percentFormatter.format(value)
}

function parseAmount(value: string) {
  if (!value.trim()) {
    return 0
  }

  const parsed = Number.parseFloat(value.replace(/,/g, ""))

  if (!Number.isFinite(parsed)) {
    return 0
  }

  return parsed
}

function createTradingDay(): TradingDay {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2),
    value: "",
  }
}

export default function Home() {
  const [mode, setMode] = useState<CalculatorMode>("profit-target")
  const [profitTargetInput, setProfitTargetInput] = useState("3000")
  const [ruleInput, setRuleInput] = useState("30")
  const [days, setDays] = useState<TradingDay[]>(() =>
    Array.from({ length: 5 }, () => createTradingDay())
  )

  const parsedRule = useMemo(() => {
    const raw = parseAmount(ruleInput)
    const normalized = raw > 1 ? raw / 100 : raw
    const clamped = Math.min(Math.max(normalized || 0, 0), 1)

    return clamped
  }, [ruleInput])

  const parsedProfitTarget = useMemo(() => {
    if (mode === "net-profit") {
      return 0
    }

    return Math.max(parseAmount(profitTargetInput), 0)
  }, [mode, profitTargetInput])

  const parsedDayValues = useMemo(() => {
    return days.map((day) => parseAmount(day.value))
  }, [days])

  const netProfit = useMemo(() => {
    return parsedDayValues.reduce((acc, value) => acc + value, 0)
  }, [parsedDayValues])

  const effectiveTarget = mode === "profit-target" ? parsedProfitTarget : Math.max(netProfit, 0)
  const maxAllowed = effectiveTarget * parsedRule
  const highestDay = parsedDayValues.reduce((max, value) => {
    if (value <= 0) {
      return max
    }
    return Math.max(max, value)
  }, 0)
  const actualConsistency = netProfit > 0 ? highestDay / netProfit : 0
  const isCompliant = netProfit <= 0 || highestDay <= maxAllowed || parsedRule === 0

  const chartData = useMemo(
    () =>
      days.map((day, index) => ({
        label: `Day ${index + 1}`,
        value: parseAmount(day.value),
      })),
    [days]
  )

  function updateDayValue(id: string, value: string) {
    setDays((prev) =>
      prev.map((day) => (day.id === id ? { ...day, value } : day))
    )
  }

  function removeDay(id: string) {
    setDays((prev) => {
      if (prev.length <= 1) {
        return prev
      }

      return prev.filter((day) => day.id !== id)
    })
  }

  function addDay() {
    setDays((prev) => [...prev, createTradingDay()])
  }

  return (
    <main className="bg-linear-to-b from-background via-background to-muted/40">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        <section className="space-y-4">
          <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-semibold tracking-wide text-primary">
            Prop Firm Toolkit
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Consistency Rule Calculator
            </h1>
            <p className="text-muted-foreground max-w-3xl text-base">
              Plan your evaluation or audit live results to stay under your prop
              firm&apos;s consistency threshold. Adjust the daily profit
              distribution and instantly spot potential violations.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <BarChartCard
              data={chartData}
              labelKey="label"
              valueKey="value"
              title="Daily Profit Distribution"
              subtitle={`Across ${days.length} trading day${days.length === 1 ? "" : "s"}`}
              seriesLabel="Daily profit"
              threshold={parsedRule > 0 ? maxAllowed : undefined}
              yFormatter={(value) => formatCurrency(value)}
              footer="Hover each bar to see exact profit per day."
              className="shadow-sm"
            />

            <ResultsCard
              isCompliant={isCompliant}
              complianceBadgeClass={
                isCompliant
                  ? "bg-emerald-500/10 text-emerald-600 ring-1 ring-inset ring-emerald-500/20"
                  : "bg-destructive/10 text-destructive ring-1 ring-inset ring-destructive/20"
              }
              parsedRule={parsedRule}
              actualConsistency={actualConsistency}
              netProfit={netProfit}
              maxAllowed={maxAllowed}
              mode={mode}
              highestDay={highestDay}
            />
          </div>

          <ScenarioSetupCard
            mode={mode}
            setMode={setMode}
            profitTargetInput={profitTargetInput}
            setProfitTargetInput={setProfitTargetInput}
            netProfit={netProfit}
            ruleInput={ruleInput}
            setRuleInput={setRuleInput}
            days={days}
            addDay={addDay}
            updateDayValue={updateDayValue}
            removeDay={removeDay}
          />
        </section>
      </div>
    </main>
  )
}
