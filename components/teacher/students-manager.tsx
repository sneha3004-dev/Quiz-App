"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Users, TrendingUp } from "lucide-react"

interface Student {
  id: number
  name: string
  email: string
  total_attempts: number
  average_score: number
  created_at: string
}

interface QuizPerformance {
  student_id: number
  student_name: string
  quiz_title: string
  quiz_id: number
  attempt_count: number
  avg_score: number
  best_score: number
  last_attempt: string
}

export function StudentsManager() {
  const [students, setStudents] = useState<Student[]>([])
  const [quizPerformance, setQuizPerformance] = useState<QuizPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [performanceLoading, setPerformanceLoading] = useState(true)

  useEffect(() => {
    fetchStudents()
    fetchQuizPerformance()
  }, [])

  async function fetchStudents() {
    try {
      const res = await fetch("/api/teacher/students")
      const data = await res.json()
      setStudents(data.students)
    } catch (err) {
      console.error("[v0] Fetch students error:", err)
    } finally {
      setLoading(false)
    }
  }

  async function fetchQuizPerformance() {
    try {
      const res = await fetch("/api/teacher/quiz-performance")
      const data = await res.json()
      setQuizPerformance(data.performance)
    } catch (err) {
      console.error("[v0] Fetch performance error:", err)
    } finally {
      setPerformanceLoading(false)
    }
  }

  function getScoreBadge(score: number) {
    if (score >= 90) return <Badge className="bg-green-500">Excellent</Badge>
    if (score >= 70) return <Badge className="bg-blue-500">Good</Badge>
    if (score >= 50) return <Badge className="bg-yellow-500">Average</Badge>
    return <Badge variant="destructive">Needs Improvement</Badge>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Students Management</h2>
        <p className="text-sm text-muted-foreground">View student details and track their quiz performance</p>
      </div>

      <Tabs defaultValue="students" className="space-y-4">
        <TabsList>
          <TabsTrigger value="students" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Student Details
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Quiz Performance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="students">
          {loading ? (
            <div className="text-center py-8">Loading students...</div>
          ) : students.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                <p>No students registered yet.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>All Students</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell className="text-right">
                          {new Date(student.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="performance">
          {performanceLoading ? (
            <div className="text-center py-8">Loading performance data...</div>
          ) : quizPerformance.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                <p>No quiz attempts yet.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Quiz Performance by Student</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Quiz</TableHead>
                      <TableHead className="text-right">Attempts</TableHead>
                      <TableHead className="text-right">Avg Score</TableHead>
                      <TableHead className="text-right">Best Score</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {quizPerformance.map((perf, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{perf.student_name}</TableCell>
                        <TableCell>{perf.quiz_title}</TableCell>
                        <TableCell className="text-right">{perf.attempt_count}</TableCell>
                        <TableCell className="text-right">{Number(perf.avg_score).toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{Number(perf.best_score).toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{getScoreBadge(Number(perf.avg_score))}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
