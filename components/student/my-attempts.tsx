"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Attempt {
  id: number
  score: number
  total_questions: number
  percentage: number
  completed_at: string
  question_set_title: string
}

interface MyAttemptsProps {
  userId: number
}

export function MyAttempts({ userId }: MyAttemptsProps) {
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAttempts()
  }, [])

  async function fetchAttempts() {
    try {
      const res = await fetch("/api/attempts")
      const data = await res.json()
      const normalizedAttempts = data.attempts.map((attempt: any) => ({
        ...attempt,
        percentage: Number(attempt.percentage),
      }))
      setAttempts(normalizedAttempts)
    } catch (err) {
      console.error("Fetch attempts error:", err)
    } finally {
      setLoading(false)
    }
  }

  function getScoreBadge(percentage: number) {
    if (percentage >= 80) return <Badge className="bg-green-600 hover:bg-green-700">Excellent</Badge>
    if (percentage >= 60) return <Badge className="bg-blue-600 hover:bg-blue-700">Good</Badge>
    if (percentage >= 40) return <Badge className="bg-yellow-600 hover:bg-yellow-700">Average</Badge>
    return <Badge variant="destructive">Needs Improvement</Badge>
  }

  if (loading) {
    return <div className="text-center py-8">Loading attempts...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Attempts</h2>
        <p className="text-sm text-muted-foreground">Review your quiz history and scores</p>
      </div>

      {attempts.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p>No attempts yet. Take your first quiz to get started!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {attempts.map((attempt) => (
            <Card key={attempt.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="text-balance text-base">{attempt.question_set_title}</CardTitle>
                  {getScoreBadge(attempt.percentage)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-muted-foreground">Score</p>
                    <p className="text-lg font-semibold">
                      {attempt.score}/{attempt.total_questions}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Percentage</p>
                    <p className="text-lg font-semibold">{attempt.percentage.toFixed(1)}%</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Completed</p>
                    <p className="font-medium">{new Date(attempt.completed_at).toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
