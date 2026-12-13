"use client";

import { useFormState, useFormStatus } from "react-dom";
import { login, type LoginState } from "@/lib/admin/actions/session";

function Submit() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="a-btn a-btn-gold w-full">{pending ? "Giriş yapılıyor…" : "Giriş yap"}</button>;
}

export function LoginForm() {
  const [state, action] = useFormState<LoginState, FormData>(login, {});
  const field = "mt-1.5 w-full border border-ivory/30 bg-transparent px-3 py-2.5 font-light text-ivory placeholder:text-stone focus:border-gold focus:outline-none";
  return (
    <form action={action} className="mt-8 grid gap-5">
      {state.error && <p role="alert" className="border border-[#d98c8c] px-4 py-3 text-[0.9rem] text-[#f0b4b4]">{state.error}</p>}
      <div>
        <label htmlFor="email" className="text-[0.85rem]">E-posta</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <div>
        <label htmlFor="password" className="text-[0.85rem]">Şifre</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
      </div>
      <Submit />
    </form>
  );
}
