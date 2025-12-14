"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { QuizResults } from "./quiz-results"

interface Question {
  id: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
}

interface QuestionSet {
  id: number
  title: string
  description: string
  teacher_name: string
}

interface QuizInterfaceProps {
  questionSetId: number
  userId: number
}

export function QuizInterface({ questionSetId, userId }: QuizInterfaceProps) {
  const router = useRouter()
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<any>(null)

  useEffect(() => {
    fetchQuiz()
  }, [questionSetId])

  async function fetchQuiz() {
    try {
      const res = await fetch(`/api/question-sets/${questionSetId}`)
      const data = await res.json()

      if (!res.ok) {
        setError("Failed to load quiz")
        return
      }

      setQuestionSet(data.questionSet)
      setQuestions(data.questions)
      // Initialize answers array
      setAnswers(new Array(data.questions.length).fill(""))
    } catch (err) {
      setError("An error occurred")
    } finally {
      setLoading(false)
    }
  }

  function handleAnswerChange(value: string) {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = value
    setAnswers(newAnswers)
  }

  function goToNext() {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  function goToPrevious() {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  async function handleSubmit() {
    // Check if all questions are answered
    if (answers.some((answer) => !answer)) {
      setError("Please answer all questions before submitting")
      return
    }

    setSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionSetId,
          answers,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Failed to submit quiz")
        return
      }

      setResult(data.attempt)
    } catch (err) {
      setError("An error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading quiz...</div>
  }

  if (error && !questions.length) {
    return (
      <Card>
        <CardContent className="py-10">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button className="mt-4" onClick={() => router.back()}>
            Go Back
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (result) {
    return (
      <QuizResults
        result={result}
        questionSetTitle={questionSet?.title || ""}
        onClose={() => router.push("/student")}
      />
    )
  }

  const answeredCount = answers.filter((a) => a).length
  const progress = (answeredCount / questions.length) * 100
  const currentQ = questions[currentQuestion]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="text-sm text-muted-foreground">
          {answeredCount}/{questions.length} answered
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-2">
            <CardTitle className="text-balance">{questionSet?.title}</CardTitle>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-pretty text-lg font-medium leading-relaxed">{currentQ.question_text}</h3>
          </div>

          <RadioGroup value={answers[currentQuestion]} onValueChange={handleAnswerChange}>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 rounded-lg border p-4 hover:bg-accent">
                <RadioGroupItem value="A" id="option-a" />
                <Label htmlFor="option-a" className="flex-1 cursor-pointer font-normal">
                  <span className="font-medium">A.</span> {currentQ.option_a}
                </Label>
              </div>
              <div className="flex items-center space-x-3 rounded-lg border p-4 hover:bg-accent">
                <RadioGroupItem value="B" id="option-b" />
                <Label htmlFor="option-b" className="flex-1 cursor-pointer font-normal">
                  <span className="font-medium">B.</span> {currentQ.option_b}
                </Label>
              </div>
              <div className="flex items-center space-x-3 rounded-lg border p-4 hover:bg-accent">
                <RadioGroupItem value="C" id="option-c" />
                <Label htmlFor="option-c" className="flex-1 cursor-pointer font-normal">
                  <span className="font-medium">C.</span> {currentQ.option_c}
                </Label>
              </div>
              <div className="flex items-center space-x-3 rounded-lg border p-4 hover:bg-accent">
                <RadioGroupItem value="D" id="option-d" />
                <Label htmlFor="option-d" className="flex-1 cursor-pointer font-normal">
                  <span className="font-medium">D.</span> {currentQ.option_d}
                </Label>
              </div>
            </div>
          </RadioGroup>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={goToPrevious} disabled={currentQuestion === 0}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentQuestion === questions.length - 1 ? (
            <Button onClick={handleSubmit} disabled={submitting || answers.some((a) => !a)}>
              <Check className="mr-2 h-4 w-4" />
              {submitting ? "Submitting..." : "Submit Quiz"}
            </Button>
          ) : (
            <Button onClick={goToNext}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </CardFooter>
      </Card>

      <Card className="bg-muted/50">
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-2">
            {questions.map((_, index) => (
              <Button
                key={index}
                variant={currentQuestion === index ? "default" : answers[index] ? "secondary" : "outline"}
                size="sm"
                className="h-10 w-10 p-0"
                onClick={() => setCurrentQuestion(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
