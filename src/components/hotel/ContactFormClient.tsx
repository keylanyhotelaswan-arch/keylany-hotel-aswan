"use client";

import React, { useState } from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import type { TranslationBundle } from "@/features/localization/dictionary";

export function ContactFormClient({
  t,
  whatsappNumber,
}: {
  t: TranslationBundle;
  whatsappNumber: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = `Hello KEYLANY HOTEL ASWAN,\nName: ${name}\nPhone: ${phone}\nInquiry: ${message}`;
    window.open(buildWhatsAppUrl(text, whatsappNumber), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={handleSend} className="card-hotel p-6 space-y-4">
      <h2 className="font-serif text-2xl font-semibold text-navy-900">
        {t.nav.contact}
      </h2>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-navy-900">
          {t.booking.fullName}
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input-hotel"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-navy-900">
          {t.booking.phone}
        </label>
        <input
          type="tel"
          required
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="input-hotel"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-navy-900">
          {t.booking.notes}
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="input-hotel"
        />
      </div>
      <button type="submit" className="btn-gold w-full">
        <MessageCircle className="h-4 w-4" />
        {t.tours.inquireWhatsApp}
      </button>
    </form>
  );
}
