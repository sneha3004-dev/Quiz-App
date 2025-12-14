import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Header } from "@/components/header"
import { StudentDashboard } from "@/components/student/student-dashboard"

export default async function StudentPage() {
  const user = await getSession()

  if (!user || user.role !== "student") {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-background">
      <Header userName={user.name} userRole={user.role} />
      <main className="container mx-auto px-4 py-8">
        <StudentDashboard userId={user.id} />
      </main>
    </div>
  )
}
