import { Link, Navigate, useSearchParams } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { AppLoading } from "@/components/AppLoading"
import { AuthCard } from "@/components/AuthCard"

export function GitHubConnectedPage() {
  const { user, loading } = useAuth()
  const [params] = useSearchParams()
  const failed = params.has("githubError")

  if (loading) {
    return <AppLoading />
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthCard
      title={failed ? "Não foi possível conectar" : "GitHub conectado"}
      description={
        failed
          ? "Volte ao app do Astra e tente conectar de novo."
          : "Volte ao app do Astra. Você já pode fechar esta aba."
      }
    >
      <p className="text-center text-sm text-muted-foreground">
        <Link to="/login" className="underline underline-offset-4">
          Entrar no Astra pelo navegador
        </Link>
      </p>
    </AuthCard>
  )
}
