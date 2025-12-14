"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play } from "lucide-react"

interface QuestionSet {
  id: number
  title: string
  description: string
  teacher_name: string
  question_count: number
  created_at: string
}

interface QuizBrowserProps {
  userId: number
}

export function QuizBrowser({ userId }: QuizBrowserProps) {
  const router = useRouter()
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuestionSets()
  }, [])

  async function fetchQuestionSets() {
    try {
      const res = await fetch("/api/question-sets")
      const data = await res.json()
      // Filter out question sets with no questions
      const validSets = data.questionSets.filter((set: QuestionSet) => set.question_count > 0)
      setQuestionSets(validSets)
    } catch (err) {
      console.error("[v0] Fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  function handleStartQuiz(id: number) {
    router.push(`/student/quiz/${id}`)
  }

  if (loading) {
    return <div className="text-center py-8">Loading quizzes...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Available Quizzes</h2>
        <p className="text-sm text-muted-foreground">Choose a quiz to test your knowledge</p>
      </div>

      {questionSets.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p>No quizzes available yet. Check back later!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {questionSets.map((set) => (
            <Card key={set.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-balance">{set.title}</CardTitle>
                  <Badge variant="secondary">{set.question_count} Q</Badge>
                </div>
                <CardDescription className="text-pretty">{set.description || "No description"}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="text-sm text-muted-foreground">
                  <p>Created by {set.teacher_name}</p>
                  <p>{new Date(set.created_at).toLocaleDateString()}</p>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => handleStartQuiz(set.id)}>
                  <Play className="mr-2 h-4 w-4" />
                  Start Quiz
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
