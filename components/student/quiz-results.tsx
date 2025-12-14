"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, XCircle } from "lucide-react"

interface QuizResultsProps {
  result: {
    id: number
    score: number
    totalQuestions: number
    percentage: number
    completedAt: string
  }
  questionSetTitle: string
  onClose: () => void
}

export function QuizResults({ result, questionSetTitle, onClose }: QuizResultsProps) {
  const isPassing = result.percentage >= 60

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="text-center">
        <CardHeader className="space-y-4 pb-8">
          <div className="mx-auto">
            {isPassing ? (
              <CheckCircle2 className="h-20 w-20 text-green-600" />
            ) : (
              <XCircle className="h-20 w-20 text-red-600" />
            )}
          </div>
          <CardTitle className="text-balance text-3xl">{isPassing ? "Congratulations!" : "Quiz Complete"}</CardTitle>
          <p className="text-pretty text-muted-foreground">{questionSetTitle}</p>
        </CardHeader>
        <CardContent className="space-y-6 pb-8">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="space-y-2 rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground">Score</p>
              <p className="text-3xl font-bold">
                {result.score}/{result.totalQuestions}
              </p>
            </div>
            <div className="space-y-2 rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground">Percentage</p>
              <p className="text-3xl font-bold">{result.percentage.toFixed(1)}%</p>
            </div>
            <div className="space-y-2 rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="text-xl font-bold">{isPassing ? "Passed" : "Failed"}</p>
            </div>
          </div>

          <div className="rounded-lg border-2 border-dashed p-6">
            <p className="text-pretty text-sm text-muted-foreground">
              {isPassing
                ? "Great job! You've successfully completed this quiz. Keep up the excellent work!"
                : "Don't worry! You can retake this quiz as many times as you need. Practice makes perfect!"}
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex gap-4 justify-center">
          <Button variant="outline" onClick={onClose}>
            Back to Dashboard
          </Button>
          <Button onClick={() => window.location.reload()}>Retake Quiz</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
