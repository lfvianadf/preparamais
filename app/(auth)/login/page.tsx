import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { LoginForm } from './login-form'
import { SignupForm } from './signup-form'

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm rounded-lg border border-brand-300 bg-white p-8">
      <div className="mb-8 text-center">
        <p className="text-xl font-bold tracking-tight text-brand-950">Prepara+</p>
        <p className="mt-1 text-sm text-brand-500">Entre ou crie sua conta</p>
      </div>

      <Tabs defaultValue="entrar">
        <TabsList className="mb-6 justify-center">
          <TabsTrigger value="entrar">Entrar</TabsTrigger>
          <TabsTrigger value="criar-conta">Criar conta</TabsTrigger>
        </TabsList>

        <TabsContent value="entrar" className="pt-0">
          <LoginForm />
        </TabsContent>

        <TabsContent value="criar-conta" className="pt-0">
          <SignupForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
