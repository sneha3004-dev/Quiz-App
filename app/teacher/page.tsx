import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Header } from "@/components/header"
import { TeacherDashboard } from "@/components/teacher/teacher-dashboard"

export default async function TeacherPage() {
  const user = await getSession()

  if (!user || user.role !== "teacher") {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-background">
      <Header userName={user.name} userRole={user.role} />
      <main className="container mx-auto px-4 py-8">
        <TeacherDashboard userId={user.id} />
      </main>
    </div>
  )
}
