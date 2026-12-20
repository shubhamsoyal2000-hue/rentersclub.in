"use client";

import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  propertyId: string;
  propertyTitle: string;
  phoneNumber: string;
  campaign?: string;
}

export default function WhatsAppButton({
  propertyId,
  propertyTitle,
  phoneNumber,
  campaign = "",
}: WhatsAppButtonProps) {
  const message = encodeURIComponent(
    `Hi, I'd like to schedule a visit for property ${propertyId} — ${propertyTitle}. Please let me know the available slots.${campaign}`
  );

  const href = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" />
      Schedule a Visit via WhatsApp
    </a>
  );
}
