"use client";

import { useRef, useState } from "react";
import { Coffee, Copy, X } from "lucide-react";

const account = "640005005171694698";

export default function CoffeeButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(account);
      setMessage("Дансны дугаарыг хууллаа.");
    } catch {
      setMessage("Дансны дугаарыг сонгож хуулна уу.");
    }
  }

  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => { setMessage(""); dialog.current?.showModal(); }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e50914] px-2.5 py-1.5 text-xs font-extrabold text-white shadow-[0_2px_14px_#e509144d] hover:bg-[#bc0810] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3.5 sm:py-2">
      <Coffee size={15} aria-hidden="true"/> Кофе авч өгөх
    </button>
    <dialog ref={dialog} aria-labelledby="coffee-heading" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/20 bg-[#16161d] p-6 text-white shadow-2xl backdrop:bg-black/75">
      <div className="flex items-center justify-between gap-4">
        <h2 id="coffee-heading" className="flex items-center gap-2 text-lg font-extrabold">
          <Coffee size={20} className="text-red-400" aria-hidden="true"/> Кофе авч өгөх
        </h2>
        <form method="dialog"><button aria-label="Хаах" className="rounded-full p-2 hover:bg-white/10"><X size={18}/></button></form>
      </div>
      <dl className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4">
        <dt className="text-sm text-white/65">ХААН Банк</dt>
        <dd className="mt-1 select-all break-all font-extrabold tabular-nums">{account}</dd>
      </dl>
      <button type="button" onClick={copyAccount} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20"><Copy size={15} aria-hidden="true"/> Данс хуулах</button>
      <p className="mt-2 min-h-4 text-xs text-white/70" role="status">{message}</p>
    </dialog>
  </>;
}
