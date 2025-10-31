"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

export const description = "Configurable bar chart card"

export interface BarChartCardProps<TData extends Record<string, unknown>> {
  data: TData[]
  labelKey: keyof TData & string
  valueKey: keyof TData & string
  title: React.ReactNode
  subtitle?: React.ReactNode
  seriesLabel?: React.ReactNode
  color?: string
  footer?: React.ReactNode
  className?: string
  threshold?: number
  yFormatter?: (value: number) => string
}

export function BarChartCard<TData extends Record<string, unknown>>({
  data,
  labelKey,
  valueKey,
  title,
  subtitle,
  seriesLabel,
  color,
  footer,
  className,
  threshold,
  yFormatter,
}: BarChartCardProps<TData>) {
  const hasData = React.useMemo(() => {
    return data.some((item) => {
      const rawValue = item[valueKey]
      const numericValue =
        typeof rawValue === "number"
          ? rawValue
          : typeof rawValue === "string"
            ? Number.parseFloat(rawValue)
            : Number.NaN

      return Number.isFinite(numericValue) && numericValue !== 0
    })
  }, [data, valueKey])

  const chartConfig = React.useMemo(() => {
    return {
      [valueKey]: {
        label: seriesLabel || title,
        color: color || "var(--chart-1)",
      },
    } satisfies ChartConfig
  }, [color, seriesLabel, title, valueKey])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle ? <CardDescription>{subtitle}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        {hasData ? (
          <ChartContainer className="aspect-auto h-[260px]" config={chartConfig}>
            <BarChart accessibilityLayer data={data}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey={labelKey}
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis
                width={48}
                tickLine={false}
                axisLine={false}
                tickFormatter={(tick) =>
                  typeof tick === "number"
                    ? (yFormatter ? yFormatter(tick) : tick.toLocaleString())
                    : tick
                }
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar
                dataKey={valueKey}
                fill={`var(--color-${valueKey})`}
                radius={6}
              >
                {data.map((item, index) => {
                  const rawValue = item[valueKey]
                  const numericValue =
                    typeof rawValue === "number"
                      ? rawValue
                      : typeof rawValue === "string"
                        ? Number.parseFloat(rawValue)
                        : Number.NaN

                  const exceeds =
                    threshold !== undefined &&
                    Number.isFinite(numericValue) &&
                    numericValue > threshold

                  return (
                    <Cell
                      key={`${valueKey}-${index}`}
                      fill={
                        exceeds
                          ? "var(--color-destructive)"
                          : `var(--color-primary)`
                      }
                      style={{ transition: "fill 300ms ease" }}
                    />
                  )
                })}
              </Bar>
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="border-border/50 text-muted-foreground flex min-h-[220px] items-center justify-center rounded-lg border border-dashed p-6 text-sm">
            Add trading days with profit to unlock the chart.
          </div>
        )}
      </CardContent>
      {footer ? (
        <CardFooter className="text-muted-foreground text-sm">{footer}</CardFooter>
      ) : null}
    </Card>
  )
}
