"use client"

import { Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts"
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
} from "@/components/ui/chart"
import { useEffect, useState } from "react"
import { subDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";

const chartConfig = {
  revenue: {
    label: "Receita",
    color: "hsl(var(--primary))",
  },
}

interface RevenueChartProps {
  sellerId: string;
  period: string;
}

const generateData = (period: string, sellerId: string) => {
  const days = parseInt(period, 10);
  const baseRevenue = sellerId === 'all' ? 1500 : sellerId === 'mock_seller_1' ? 800 : 700;
  
  if (days <= 30) { // Daily data for 7 or 30 days
    return Array.from({ length: days }, (_, i) => {
      const date = subDays(new Date(), days - 1 - i);
      return {
        date: format(date, "dd/MM"),
        revenue: baseRevenue * (days / 1.5) + Math.floor(Math.random() * (baseRevenue / 2)) - (baseRevenue / 4),
      };
    });
  } else { // Monthly data for 6 months (180 days)
      const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"].slice(new Date().getMonth() - 5);
      return months.map(month => ({
        date: month,
        revenue: baseRevenue * 20 + Math.floor(Math.random() * 5000) - 2500
      }))
  }
};


export function RevenueChart({ sellerId, period }: RevenueChartProps) {
  const [data, setData] = useState(() => generateData(period, sellerId));

  useEffect(() => {
    setData(generateData(period, sellerId));
  }, [sellerId, period]);

  const periodDescription = {
    "7": "Receita dos últimos 7 dias",
    "30": "Receita dos últimos 30 dias",
    "180": "Receita dos últimos 6 meses",
  }[period] || "Receita do período";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Visão Geral da Receita</CardTitle>
        <CardDescription>{periodDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <LineChart
              data={data}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickFormatter={(value) => `R$${value / 1000}k`}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={70}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
                formatter={(value) =>
                  new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(value as number)
                }
              />
              <Line
                dataKey="revenue"
                type="monotone"
                stroke="var(--color-revenue)"
                strokeWidth={2}
                dot={true}
              />
            </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
