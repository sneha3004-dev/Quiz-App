"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { Suspense } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { QuizBrowser } from "./quiz-browser"
import { MyAttempts } from "./my-attempts"
import { Analytics } from "./analytics"
import { BookOpen, History, BarChart3 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface StudentDashboardProps {
  userId: number
}

function StudentDashboardContent({ userId }: StudentDashboardProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tab = searchParams.get("tab") || "quizzes"

  const handleTabChange = (value: string) => {
    router.push(`/student?tab=${value}`, { scroll: false })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-balance text-3xl font-bold">Student Dashboard</h1>
        <p className="text-pretty text-muted-foreground">Browse quizzes and track your progress</p>
      </div>

      <Tabs value={tab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="quizzes" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Available Quizzes
          </TabsTrigger>
          <TabsTrigger value="attempts" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            My Attempts
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quizzes">
          <QuizBrowser userId={userId} />
        </TabsContent>

        <TabsContent value="attempts">
          <MyAttempts userId={userId} />
        </TabsContent>

        <TabsContent value="analytics">
          <Analytics userId={userId} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export function StudentDashboard({ userId }: StudentDashboardProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <StudentDashboardContent userId={userId} />
    </Suspense>
  )
}
