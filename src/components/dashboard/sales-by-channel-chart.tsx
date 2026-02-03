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

interface SalesByChannelChartProps {
  sellerId: string;
  period: string;
}

const generateData = (period: string, sellerId: string) => {
    const periodMultiplier = parseInt(period, 10) / 30; // Simple multiplier based on 30 days
    const baseSales = 20000 * periodMultiplier;

    if (sellerId === 'all') {
        return [
            { channel: "shopee", sales: baseSales * 1.375 + (Math.random() * 1000), fill: "var(--color-shopee)" },
            { channel: "mercadolivre", sales: baseSales + (Math.random() * 1000), fill: "var(--color-mercadolivre)" },
        ]
    }
    if (sellerId === 'mock_seller_1') {
        return [
            { channel: "shopee", sales: baseSales * 1.375 + (Math.random() * 1000), fill: "var(--color-shopee)" },
        ]
    }
    if (sellerId === 'mock_seller_2') {
        return [
            { channel: "mercadolivre", sales: baseSales + (Math.random() * 1000), fill: "var(--color-mercadolivre)" },
        ]
    }
    return [];
}


export function SalesByChannelChart({ sellerId, period }: SalesByChannelChartProps) {
  const [data, setData] = React.useState(() => generateData(period, sellerId));

  React.useEffect(() => {
    setData(generateData(period, sellerId));
  }, [sellerId, period]);

  const periodDescription = {
    "7": "Distribuição dos últimos 7 dias",
    "30": "Distribuição dos últimos 30 dias",
    "180": "Distribuição dos últimos 6 meses",
  }[period] || "Distribuição do período";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vendas por Canal</CardTitle>
        <CardDescription>{periodDescription}</CardDescription>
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
                data={data}
                dataKey="sales"
                nameKey="channel"
                innerRadius={60}
                strokeWidth={5}
              >
                  {data.map((entry, index) => (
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
