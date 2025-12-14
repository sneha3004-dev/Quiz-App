"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Trash2, Edit, Pencil } from "lucide-react"
import { QuestionManager } from "./question-manager"

interface QuestionSet {
  id: number
  title: string
  description: string
  teacher_name: string
  question_count: number
  created_at: string
}

interface QuestionSetsManagerProps {
  userId: number
}

export function QuestionSetsManager({ userId }: QuestionSetsManagerProps) {
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedSet, setSelectedSet] = useState<number | null>(null)
  const [editingSet, setEditingSet] = useState<QuestionSet | null>(null)

  useEffect(() => {
    fetchQuestionSets()
  }, [])

  async function fetchQuestionSets() {
    try {
      const res = await fetch("/api/question-sets")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      setQuestionSets(data.questionSets)
    } catch (err) {
      console.error("[v0] Get question sets error:", err)
      setError("Failed to load question sets")
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateSet(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title") as string
    const description = formData.get("description") as string

    try {
      const res = await fetch("/api/question-sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to create question set")
        return
      }

      setDialogOpen(false)
      fetchQuestionSets()
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError("An error occurred")
    }
  }

  async function handleEditSet(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")

    if (!editingSet) return

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title") as string
    const description = formData.get("description") as string

    try {
      const res = await fetch(`/api/question-sets/${editingSet.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Failed to update question set")
        return
      }

      setEditDialogOpen(false)
      setEditingSet(null)
      fetchQuestionSets()
    } catch (err) {
      setError("An error occurred")
    }
  }

  async function handleDeleteSet(id: number) {
    if (!confirm("Are you sure you want to delete this question set?")) return

    try {
      const res = await fetch(`/api/question-sets/${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchQuestionSets()
      }
    } catch (err) {
      console.error("[v0] Delete error:", err)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading question sets...</div>
  }

  if (selectedSet) {
    return (
      <QuestionManager
        questionSetId={selectedSet}
        onBack={() => {
          setSelectedSet(null)
          fetchQuestionSets()
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Question Sets</h2>
          <p className="text-sm text-muted-foreground">Create and manage your quiz question sets</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Question Set
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Question Set</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSet} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="Enter question set title" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Enter description (optional)" rows={3} />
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
                <Button type="submit">Create</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Question Set</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSet} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                name="title"
                placeholder="Enter question set title"
                defaultValue={editingSet?.title}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                name="description"
                placeholder="Enter description (optional)"
                defaultValue={editingSet?.description}
                rows={3}
              />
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
                  setEditingSet(null)
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Update</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {questionSets.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p>No question sets yet. Create your first one to get started!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {questionSets.map((set) => (
            <Card key={set.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-balance flex-1">{set.title}</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => {
                      setEditingSet(set)
                      setEditDialogOpen(true)
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription className="text-pretty">{set.description || "No description"}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="text-sm text-muted-foreground">
                  <p>{set.question_count} questions</p>
                  <p>Created {new Date(set.created_at).toLocaleDateString()}</p>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setSelectedSet(set.id)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Manage
                </Button>
                <Button variant="destructive" size="icon" onClick={() => handleDeleteSet(set.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
