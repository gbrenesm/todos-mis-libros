import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginButton, LogoutButton } from "@/components/AuthButton";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    return (
      <main className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-11 pb-16">
        <p className="font-body text-sm text-text mb-4">
          Sesión activa como <strong>{session.user.name}</strong>
        </p>
        <LogoutButton />
      </main>
    );
  }

  return (
    <main className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-11 pb-16">
      <LoginButton />
    </main>
  );
}
