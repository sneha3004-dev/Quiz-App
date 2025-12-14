"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { Suspense } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { QuestionSetsManager } from "./question-sets-manager"
import { StudentsManager } from "./students-manager"
import { BookOpen, Users } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface TeacherDashboardProps {
  userId: number
}

function TeacherDashboardContent({ userId }: TeacherDashboardProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tab = searchParams.get("tab") || "question-sets"

  const handleTabChange = (value: string) => {
    router.push(`/teacher?tab=${value}`, { scroll: false })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-balance text-3xl font-bold">Teacher Dashboard</h1>
        <p className="text-pretty text-muted-foreground">Manage your question sets and track student progress</p>
      </div>

      <Tabs value={tab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="question-sets" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Question Sets
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Students
          </TabsTrigger>
        </TabsList>

        <TabsContent value="question-sets">
          <QuestionSetsManager userId={userId} />
        </TabsContent>

        <TabsContent value="students">
          <StudentsManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export function TeacherDashboard({ userId }: TeacherDashboardProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <TeacherDashboardContent userId={userId} />
    </Suspense>
  )
}
