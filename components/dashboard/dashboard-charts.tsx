"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const monthlyData = [
  { month: "Jan", entries: 120, exits: 85 },
  { month: "Fév", entries: 98, exits: 102 },
  { month: "Mar", entries: 156, exits: 124 },
  { month: "Avr", entries: 134, exits: 108 },
  { month: "Mai", entries: 178, exits: 142 },
  { month: "Juin", entries: 145, exits: 138 },
]

const categoryData = [
  { name: "Électronique", value: 35, color: "#0f766e" },
  { name: "Fournitures", value: 25, color: "#14b8a6" },
  { name: "Informatique", value: 20, color: "#5eead4" },
  { name: "Mobilier", value: 12, color: "#99f6e4" },
  { name: "Consommables", value: 8, color: "#ccfbf1" },
]

export function DashboardCharts() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyse des Mouvements</CardTitle>
        <CardDescription>Évolution des entrées et sorties de stock</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="bar">
          <TabsList className="mb-4">
            <TabsTrigger value="bar">Barres</TabsTrigger>
            <TabsTrigger value="line">Ligne</TabsTrigger>
            <TabsTrigger value="pie">Répartition</TabsTrigger>
          </TabsList>

          <TabsContent value="bar" className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="entries" name="Entrées" fill="#0f766e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="exits" name="Sorties" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="line" className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="entries"
                  name="Entrées"
                  stroke="#0f766e"
                  strokeWidth={2}
                  dot={{ fill: "#0f766e" }}
                />
                <Line
                  type="monotone"
                  dataKey="exits"
                  name="Sorties"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  dot={{ fill: "#14b8a6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </TabsContent>

          <TabsContent value="pie" className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
