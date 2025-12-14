"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, Pie, PieChart, Cell, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { TrendingUp, Target, Award } from "lucide-react"

interface AnalyticsProps {
  userId: number
}

interface AnalyticsData {
  totalAttempts: number
  avgScore: number
  goodScores: number
  badScores: number
  attempts: Array<{
    id: number
    score: number
    totalQuestions: number
    percentage: number
    completedAt: string
    quizTitle: string
  }>
  quizPerformance: Array<{
    title: string
    attemptCount: number
    avgPercentage: number
    bestPercentage: number
  }>
}

export function Analytics({ userId }: AnalyticsProps) {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  async function fetchAnalytics() {
    try {
      const res = await fetch("/api/students/analytics")
      const analyticsData = await res.json()
      setData(analyticsData)
    } catch (err) {
      console.error("[v0] Fetch analytics error:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>
  }

  if (!data || data.totalAttempts === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          <p>No data available yet. Take some quizzes to see your analytics!</p>
        </CardContent>
      </Card>
    )
  }

  const chartColors = {
    primary: "#3b82f6",
    secondary: "#10b981",
    tertiary: "#8b5cf6",
    quaternary: "#f59e0b",
    quinary: "#ef4444",
  }

  // Prepare chart data
  const attemptsChartData = data.attempts.slice(-10).map((attempt, index) => ({
    name: `#${index + 1}`,
    score: attempt.percentage,
    date: new Date(attempt.completedAt).toLocaleDateString(),
  }))

  const pieChartData = [
    { name: "Good Scores (≥70%)", value: data.goodScores, color: chartColors.primary },
    { name: "Need Improvement (<70%)", value: data.badScores, color: chartColors.secondary },
  ]

  const quizPerformanceData = data.quizPerformance.slice(0, 5).map((quiz) => ({
    name: quiz.title.length > 20 ? quiz.title.substring(0, 20) + "..." : quiz.title,
    attempts: quiz.attemptCount,
    avgScore: Number(quiz.avgPercentage.toFixed(1)),
  }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Performance Analytics</h2>
        <p className="text-sm text-muted-foreground">Track your progress and performance over time</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalAttempts}</div>
            <p className="text-xs text-muted-foreground">Quizzes completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.avgScore}%</div>
            <p className="text-xs text-muted-foreground">Across all attempts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Good Scores</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.goodScores}</div>
            <p className="text-xs text-muted-foreground">Scores above 70%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Performance</CardTitle>
            <CardDescription>Your last 10 quiz attempts</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                score: {
                  label: "Score",
                  color: chartColors.primary,
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attemptsChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis domain={[0, 100]} className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="score" fill={chartColors.primary} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Score Distribution</CardTitle>
            <CardDescription>Good vs needs improvement</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ChartContainer
              config={{
                good: {
                  label: "Good Scores",
                  color: chartColors.primary,
                },
                bad: {
                  label: "Need Improvement",
                  color: chartColors.secondary,
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill={chartColors.primary}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {data.quizPerformance.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Quiz Performance Summary</CardTitle>
            <CardDescription>Your top 5 most attempted quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                attempts: {
                  label: "Attempts",
                  color: chartColors.tertiary,
                },
                avgScore: {
                  label: "Avg Score",
                  color: chartColors.quaternary,
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizPerformanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="name" type="category" width={150} className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="attempts" fill={chartColors.tertiary} name="Attempts" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
