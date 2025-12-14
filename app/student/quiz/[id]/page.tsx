import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Header } from "@/components/header"
import { QuizInterface } from "@/components/student/quiz-interface"

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSession()
  const { id } = await params

  if (!user || user.role !== "student") {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-background">
      <Header userName={user.name} userRole={user.role} />
      <main className="container mx-auto px-4 py-8">
        <QuizInterface questionSetId={Number.parseInt(id)} userId={user.id} />
      </main>
    </div>
  )
}
