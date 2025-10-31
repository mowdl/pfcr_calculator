"use client"

import { Plus, Trash2 } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type CalculatorMode = "profit-target" | "net-profit"

type TradingDay = {
  id: string
  value: string
}

export type ScenarioSetupCardProps = {
  mode: CalculatorMode
  setMode: (mode: CalculatorMode) => void
  profitTargetInput: string
  setProfitTargetInput: (value: string) => void
  netProfit: number
  ruleInput: string
  setRuleInput: (value: string) => void
  days: TradingDay[]
  addDay: () => void
  updateDayValue: (id: string, value: string) => void
  removeDay: (id: string) => void
}

export function ScenarioSetupCard({
  mode,
  setMode,
  profitTargetInput,
  setProfitTargetInput,
  netProfit,
  ruleInput,
  setRuleInput,
  days,
  addDay,
  updateDayValue,
  removeDay,
}: ScenarioSetupCardProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle>Scenario Setup</CardTitle>
        <CardDescription>
          Toggle between planning (Profit Target) and review (Net Profit)
          modes, then outline each trading day.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-border/60 bg-background p-4 shadow-sm space-y-3">
                <Label
                  htmlFor="profit-target"
                  className="text-xs uppercase tracking-wide text-muted-foreground"
                >
                  {mode === "profit-target" ? "Evaluation Profit Target" : "Total Net Profit"}
                </Label>
                <Input
                  id="profit-target"
                  type="number"
                  min="0"
                  step="0.01"
                  value={
                    mode === "profit-target"
                      ? profitTargetInput
                      : Number.isFinite(netProfit)
                        ? netProfit.toFixed(2)
                        : "0"
                  }
                  onChange={(event) => {
                    if (mode === "net-profit") {
                      return
                    }
                    setProfitTargetInput(event.target.value)
                  }}
                  disabled={mode === "net-profit"}
                  inputMode="decimal"
                  className="h-14 md:text-xl font-semibold text-center py-1"
                />
                <p className="text-muted-foreground text-xs">
                  {mode === "profit-target"
                    ? "Set the dollar target needed to pass the evaluation."
                    : "Auto-calculated from your entered trading days."}
                </p>
              </div>

              <div className="rounded-lg border border-border/60 bg-background p-4 shadow-sm space-y-3">
                <Label
                  htmlFor="consistency-rule"
                  className="text-xs uppercase tracking-wide text-muted-foreground"
                >
                  Consistency Rule %
                </Label>
                <Input
                  id="consistency-rule"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={ruleInput}
                  onChange={(event) => setRuleInput(event.target.value)}
                  inputMode="decimal"
                  className="h-14 md:text-xl font-semibold text-center py-1"
                />
                <p className="text-muted-foreground text-xs">
                  Most prop firms sit between 25% and 50% for the highest single day.
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-border/60 bg-background p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Mode</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button
                  className="w-full"
                  type="button"
                  variant={mode === "profit-target" ? "default" : "outline"}
                  onClick={() => setMode("profit-target")}
                >
                  Profit Target
                </Button>
                <Button
                  className="w-full"
                  type="button"
                  variant={mode === "net-profit" ? "default" : "outline"}
                  onClick={() => setMode("net-profit")}
                >
                  Net Profit
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border/60 bg-background p-4 shadow-sm flex h-full flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold">Trading Days</h3>
                <p className="text-muted-foreground text-xs">
                  Enter profit or loss for each completed or planned day.
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Days</p>
                <p className="text-lg font-semibold">{days.length}</p>
              </div>
            </div>

            <div className="mt-4 flex-1 overflow-hidden">
              <div className="space-y-3 overflow-y-auto pr-1 h-[360px]">
                {days.map((day, index) => (
                  <div
                    key={day.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2"
                  >
                    <Label
                      htmlFor={`day-${day.id}`}
                      className="text-xs font-medium uppercase tracking-wide text-muted-foreground min-w-[72px]"
                    >
                      Day {index + 1}
                    </Label>
                    <Input
                      id={`day-${day.id}`}
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      className="h-10"
                      value={day.value}
                      onChange={(event) => updateDayValue(day.id, event.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeDay(day.id)}
                      disabled={days.length <= 1}
                      aria-label={`Remove day ${index + 1}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <Button type="button" size="sm" onClick={addDay} className="mt-4 self-start">
              <Plus className="size-4" />
              Add trading day
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
