"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export default function LoginForm() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if(!url||!key){setMessage("Нэвтрэх систем тохируулагдаагүй байна.");setBusy(false);return;}
    const supabase=createClient(url,key);
    const {error}=await supabase.auth.signInWithPassword({email,password});
    if(error){setMessage("Имэйл эсвэл нууц үг буруу байна.");setBusy(false);return;}
    window.location.assign("/");
  }
  async function register() {
    setBusy(true);setMessage("");
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if(!url||!key){setMessage("Нэвтрэх систем тохируулагдаагүй байна.");setBusy(false);return;}
    const supabase=createClient(url,key);
    const {error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+"/auth/callback"}});
    setMessage(error ? "Бүртгэл үүсгэхэд алдаа гарлаа." : "Баталгаажуулах холбоосыг имэйл рүү илгээлээ.");
    setBusy(false);
  }
  return <form onSubmit={submit} className="mt-8 space-y-4">
    <label className="block text-sm text-white/65">Имэйл<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#111319] px-4 py-3 text-white outline-none focus:border-[#d6ad68]" placeholder="name@example.com"/></label>
    <label className="block text-sm text-white/65">Нууц үг<input type="password" required minLength={8} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#111319] px-4 py-3 text-white outline-none focus:border-[#d6ad68]" placeholder="8-аас дээш тэмдэгт"/></label>
    {message&&<p role="status" className="text-sm text-[#e8c78f]">{message}</p>}
    <button disabled={busy} className="w-full rounded-xl bg-[#d6ad68] px-5 py-3 font-bold text-black disabled:opacity-50">{busy?"Түр хүлээнэ үү…":"Нэвтрэх"}</button>
    <button type="button" disabled={busy} onClick={register} className="w-full rounded-xl border border-white/15 px-5 py-3 font-semibold text-white/80 disabled:opacity-50">Шинэ бүртгэл үүсгэх</button>
    <p className="text-center text-xs text-white/35"><Link href="/" className="hover:text-white">Нүүр хуудас руу буцах</Link></p>
  </form>;
}
