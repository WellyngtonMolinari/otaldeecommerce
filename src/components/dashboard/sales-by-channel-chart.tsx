"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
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
import type { Seller } from "@/types"

const chartConfig = {
  revenue: {
    label: "Faturamento",
    color: "hsl(var(--primary))",
  },
}

interface RevenueBySellerChartProps {
  sellers: Seller[];
  period: string;
}

const generateData = (sellers: Seller[], period: string) => {
    const periodMultiplier = parseInt(period, 10) / 30;
    return sellers.map(seller => ({
        sellerName: seller.sellerName,
        revenue: (seller.platform === 'shopee' ? 280000 : 200000) * periodMultiplier * (1 + (Math.random() - 0.2) * 0.2)
    }));
}


export function RevenueBySellerChart({ sellers, period }: RevenueBySellerChartProps) {
  const [data, setData] = React.useState(() => generateData(sellers, period));

  React.useEffect(() => {
    setData(generateData(sellers, period));
  }, [sellers, period]);

  const periodDescription = {
    "7": "Faturamento dos últimos 7 dias",
    "30": "Faturamento dos últimos 30 dias",
    "180": "Faturamento dos últimos 6 meses",
  }[period] || "Faturamento do período";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Faturamento por Conta</CardTitle>
        <CardDescription>{periodDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <BarChart
                data={data}
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                    dataKey="sellerName" 
                    tickLine={false} 
                    axisLine={false} 
                    tickMargin={8} 
                    tickFormatter={(value) => value.length > 15 ? `${value.substring(0, 12)}...` : value}
                />
                <YAxis 
                    tickFormatter={(value) => `R$${Math.round(value / 1000)}k`}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    width={70}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent 
                        indicator="dot"
                        formatter={(value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value as number)}
                    />}
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
            </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
