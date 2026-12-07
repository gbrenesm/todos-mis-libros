"use client";

import { signIn, signOut } from "next-auth/react";

export function LoginButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("github")}
      className="font-mono text-[11px] uppercase tracking-widest text-text-muted hover:text-primary transition-colors"
    >
      Admin
    </button>
  );
}

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut()}
      className="font-mono text-[11px] uppercase tracking-widest text-text-muted hover:text-primary transition-colors"
    >
      Salir
    </button>
  );
}
