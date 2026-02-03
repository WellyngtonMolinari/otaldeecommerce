"use client"

import * as React from "react"
import { Pie, PieChart, Cell } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"

const chartData = [
  { channel: "shopee", sales: 27500, fill: "var(--color-shopee)" },
  { channel: "mercadolivre", sales: 20000, fill: "var(--color-mercadolivre)" },
]

const chartConfig = {
  sales: {
    label: "Vendas",
  },
  shopee: {
    label: "Shopee",
    color: "hsl(var(--chart-1))",
  },
  mercadolivre: {
    label: "Mercado Livre",
    color: "hsl(var(--chart-2))",
  },
}

export function SalesByChannelChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vendas por Canal</CardTitle>
        <CardDescription>Distribuição de vendas nos seus canais</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 items-center pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square h-[250px]"
        >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent
                    hideLabel
                    formatter={(value, name) => [`${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value as number)}`, chartConfig[name as keyof typeof chartConfig]?.label]}
                />}
              />
              <Pie
                data={chartData}
                dataKey="sales"
                nameKey="channel"
                innerRadius={60}
                strokeWidth={5}
              >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="channel" />}
                className="mt-4"
              />
            </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
