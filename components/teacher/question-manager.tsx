"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Plus, Trash2, Pencil } from "lucide-react"

interface Question {
  id: number
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer?: string
}

interface QuestionSet {
  id: number
  title: string
  description: string
  teacher_name: string
}

interface QuestionManagerProps {
  questionSetId: number
  onBack: () => void
}

export function QuestionManager({ questionSetId, onBack }: QuestionManagerProps) {
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)

  useEffect(() => {
    fetchQuestions()
  }, [questionSetId])

  async function fetchQuestions() {
    try {
      const res = await fetch(`/api/question-sets/${questionSetId}`)
      const data = await res.json()
      setQuestionSet(data.questionSet)
      setQuestions(data.questions)
    } catch (err) {
      setError("Failed to load questions")
    } finally {
      setLoading(false)
    }
  }

  async function handleAddQuestion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionSetId,
          questionText: formData.get("questionText"),
          optionA: formData.get("optionA"),
          optionB: formData.get("optionB"),
          optionC: formData.get("optionC"),
          optionD: formData.get("optionD"),
          correctAnswer: formData.get("correctAnswer"),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to add question")
        return
      }

      setDialogOpen(false)
      fetchQuestions()
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError("An error occurred")
    }
  }

  async function handleEditQuestion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    if (!editingQuestion) return

    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch(`/api/questions/${editingQuestion.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: formData.get("questionText"),
          optionA: formData.get("optionA"),
          optionB: formData.get("optionB"),
          optionC: formData.get("optionC"),
          optionD: formData.get("optionD"),
          correctAnswer: formData.get("correctAnswer"),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to update question")
        return
      }

      setEditDialogOpen(false)
      setEditingQuestion(null)
      fetchQuestions()
    } catch (err) {
      setError("An error occurred")
    }
  }

  async function handleDeleteQuestion(id: number) {
    if (!confirm("Are you sure you want to delete this question?")) return

    try {
      const res = await fetch(`/api/questions/${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchQuestions()
      }
    } catch (err) {
      console.error("[v0] Delete error:", err)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading questions...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{questionSet?.title}</h2>
          <p className="text-sm text-muted-foreground">{questionSet?.description || "No description"}</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Question
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Question</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddQuestion} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="questionText">Question</Label>
                <Textarea id="questionText" name="questionText" placeholder="Enter your question" rows={3} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="optionA">Option A</Label>
                  <Input id="optionA" name="optionA" placeholder="Enter option A" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="optionB">Option B</Label>
                  <Input id="optionB" name="optionB" placeholder="Enter option B" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="optionC">Option C</Label>
                  <Input id="optionC" name="optionC" placeholder="Enter option C" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="optionD">Option D</Label>
                  <Input id="optionD" name="optionD" placeholder="Enter option D" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Correct Answer</Label>
                <RadioGroup defaultValue="A" name="correctAnswer" className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="A" id="answerA" />
                    <Label htmlFor="answerA" className="font-normal">
                      A
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="B" id="answerB" />
                    <Label htmlFor="answerB" className="font-normal">
                      B
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="C" id="answerC" />
                    <Label htmlFor="answerC" className="font-normal">
                      C
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="D" id="answerD" />
                    <Label htmlFor="answerD" className="font-normal">
                      D
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Question</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Question</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditQuestion} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-questionText">Question</Label>
              <Textarea
                id="edit-questionText"
                name="questionText"
                placeholder="Enter your question"
                defaultValue={editingQuestion?.question_text}
                rows={3}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-optionA">Option A</Label>
                <Input
                  id="edit-optionA"
                  name="optionA"
                  placeholder="Enter option A"
                  defaultValue={editingQuestion?.option_a}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-optionB">Option B</Label>
                <Input
                  id="edit-optionB"
                  name="optionB"
                  placeholder="Enter option B"
                  defaultValue={editingQuestion?.option_b}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-optionC">Option C</Label>
                <Input
                  id="edit-optionC"
                  name="optionC"
                  placeholder="Enter option C"
                  defaultValue={editingQuestion?.option_c}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-optionD">Option D</Label>
                <Input
                  id="edit-optionD"
                  name="optionD"
                  placeholder="Enter option D"
                  defaultValue={editingQuestion?.option_d}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Correct Answer</Label>
              <RadioGroup
                defaultValue={editingQuestion?.correct_answer || "A"}
                name="correctAnswer"
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="A" id="edit-answerA" />
                  <Label htmlFor="edit-answerA" className="font-normal">
                    A
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="B" id="edit-answerB" />
                  <Label htmlFor="edit-answerB" className="font-normal">
                    B
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="C" id="edit-answerC" />
                  <Label htmlFor="edit-answerC" className="font-normal">
                    C
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="D" id="edit-answerD" />
                  <Label htmlFor="edit-answerD" className="font-normal">
                    D
                  </Label>
                </div>
              </RadioGroup>
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditDialogOpen(false)
                  setEditingQuestion(null)
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Update Question</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {questions.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p>No questions yet. Add your first question to get started!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {questions.map((question, index) => (
            <Card key={question.id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <CardTitle className="text-balance text-base font-medium flex-1">
                  {index + 1}. {question.question_text}
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setEditingQuestion(question)
                      setEditDialogOpen(true)
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteQuestion(question.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="text-sm">
                    <span className="font-medium">A:</span> {question.option_a}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">B:</span> {question.option_b}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">C:</span> {question.option_c}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">D:</span> {question.option_d}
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
