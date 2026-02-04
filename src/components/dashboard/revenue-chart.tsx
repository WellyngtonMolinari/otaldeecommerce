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

const chartConfig = {
  revenue: {
    label: "Vendas",
    color: "hsl(var(--primary))",
  },
}

interface SalesTrendChartProps {
  period: string;
}

const generateData = (period: string) => {
  const days = parseInt(period, 10);
  const baseRevenue = 12500;
  
  if (days <= 30) {
    return Array.from({ length: days }, (_, i) => {
      const date = subDays(new Date(), days - 1 - i);
      const fluctuation = (Math.random() - 0.4) * 4000;
      return {
        date: format(date, "dd/MM"),
        revenue: baseRevenue + fluctuation,
      };
    });
  } else { 
      const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"].slice(new Date().getMonth() - 5);
      return months.map(month => ({
        date: month,
        revenue: baseRevenue * 25 + (Math.random() - 0.5) * 80000
      }))
  }
};


export function SalesTrendChart({ period }: SalesTrendChartProps) {
  const [data, setData] = useState(() => generateData(period));

  useEffect(() => {
    setData(generateData(period));
  }, [period]);

  const periodDescription = {
    "7": "Tendência dos últimos 7 dias",
    "30": "Tendência dos últimos 30 dias",
    "180": "Tendência dos últimos 6 meses",
  }[period] || "Tendência de vendas";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendência de Vendas</CardTitle>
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
                tickFormatter={(value) => `R$${Math.round(value / 1000)}k`}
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
