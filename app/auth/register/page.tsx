import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { AuthForm } from "@/components/auth-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function RegisterPage() {
  const user = await getSession()

  if (user) {
    if (user.role === "teacher") {
      redirect("/teacher")
    } else {
      redirect("/student")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-background to-purple-50 dark:from-slate-900 dark:via-background dark:to-slate-900 flex flex-col">
      <div className="container mx-auto px-4 py-4">
        <Button variant="ghost" asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </div>
      <div className="flex-1 flex items-center justify-center px-4">
        <AuthForm mode="register" />
      </div>
    </div>
  )
}
