"use client";

import { useState } from "react";
import { Coffee, Copy } from "lucide-react";

const account = "640005005171694698";

export default function DonationFooter() {
  const [message, setMessage] = useState("");
  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(account);
      setMessage("Дансны дугаарыг хууллаа.");
    } catch {
      setMessage("Дансны дугаарыг сонгож хуулна уу.");
    }
  }

  return <footer className="border-t border-white/10 bg-[#101014]">
    <div className="mx-auto flex max-w-[1440px] flex-col gap-7 px-5 py-8 md:flex-row md:items-start md:justify-between md:px-8">
      <div>
        <p className="text-sm font-bold">Created by Boro 2026</p>
        <p className="mt-2 max-w-lg text-xs leading-5 text-white/55">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </div>
      <section id="coffee-support" aria-labelledby="coffee-heading" tabIndex={-1} className="max-w-full scroll-mt-24 rounded-lg outline-none target:outline-2 target:outline-offset-8 target:outline-red-400 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-red-400">
        <h2 id="coffee-heading" className="flex items-center gap-2 text-base font-bold">
          <Coffee size={18} className="text-red-400" aria-hidden="true"/> Кофе авч өгөх
        </h2>
        <dl className="mt-2 text-sm">
          <dt className="text-white/65">ХААН Банк</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-3">
            <span className="select-all break-all font-semibold tabular-nums">{account}</span>
            <button type="button" onClick={copyAccount} className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-2.5 py-1.5 text-xs hover:bg-white/10 focus-visible:outline-2">
              <Copy size={14} aria-hidden="true"/> Хуулах
            </button>
          </dd>
        </dl>
        <p className="mt-1 min-h-4 text-xs text-white/65" role="status">{message}</p>
      </section>
    </div>
  </footer>;
}
