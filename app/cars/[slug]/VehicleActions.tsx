"use client";

import { useState } from "react";

type Props = {
  car: { _id: string; title: string; price: number; referenceNumber: string };
  whatsappNumber?: string;
};

export default function VehicleActions({ car, whatsappNumber }: Props) {
  const [activeForm, setActiveForm] = useState<"enquiry" | "drive" | "callback" | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const submit = async (endpoint: string, body: Record<string, string>) => {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ carId: car._id, ...body }) });
      const data = await response.json();
      setIsError(!response.ok);
      setMessage(data.message || (response.ok ? "Request submitted." : "Unable to submit request."));
      if (response.ok) setTimeout(() => setActiveForm(null), 1800);
    } catch {
      setIsError(true);
      setMessage("Unable to submit request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const whatsappText = encodeURIComponent(`Hello Auto Genius, I am interested in ${car.title}. Price: KES ${car.price.toLocaleString()}, Reference: ${car.referenceNumber}`);
  const cleanWhatsAppNumber = whatsappNumber?.replace(/\D/g, "");

  return (
    <div className="mt-5 space-y-3">
      {message && <div className={`rounded-xl border px-4 py-3 text-sm ${isError ? "border-red-500/30 bg-red-500/10 text-red-300" : "border-green-500/30 bg-green-500/10 text-green-300"}`}>{message}</div>}
      <button onClick={() => { setMessage(""); setActiveForm("enquiry"); }} className="w-full rounded-xl bg-orange-500 px-5 py-3 font-bold hover:bg-orange-600">Enquire about this car</button>
      <button onClick={() => { setMessage(""); setActiveForm("drive"); }} className="w-full rounded-xl border border-white/15 bg-[#111827] px-5 py-3 font-bold hover:border-orange-500/50">Book a test drive</button>
      <button onClick={() => { setMessage(""); setActiveForm("callback"); }} className="w-full rounded-xl border border-white/15 bg-[#111827] px-5 py-3 font-bold hover:border-orange-500/50">Request a call back</button>
      {cleanWhatsAppNumber && <a href={`https://wa.me/${cleanWhatsAppNumber}?text=${whatsappText}`} target="_blank" rel="noopener noreferrer" className="block w-full rounded-xl bg-green-600 px-5 py-3 text-center font-bold hover:bg-green-700">WhatsApp enquiry</a>}
      {cleanWhatsAppNumber && <a href={`tel:+${cleanWhatsAppNumber}`} className="block w-full rounded-xl border border-white/15 px-5 py-3 text-center font-bold hover:border-orange-500/50">Call the dealer</a>}

      {activeForm === "enquiry" && (
        <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); submit("/api/car-enquiries", { fullName: String(data.get("fullName")), phone: String(data.get("phone")), email: String(data.get("email")), message: String(data.get("message")) }); }} className="space-y-3 rounded-2xl border border-white/10 bg-[#111827] p-5">
          <h2 className="font-bold">Vehicle enquiry</h2>
          <input name="fullName" required maxLength={100} placeholder="Full name" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="phone" required maxLength={30} placeholder="Phone number" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="email" required type="email" maxLength={160} placeholder="Email address" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <textarea name="message" required maxLength={3000} placeholder="How can we help?" className="min-h-28 w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <button disabled={loading} className="w-full rounded-lg bg-orange-500 py-2.5 font-bold disabled:opacity-50">{loading ? "Submitting..." : "Send enquiry"}</button>
        </form>
      )}

      {activeForm === "drive" && (
        <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); submit("/api/test-drives", { fullName: String(data.get("fullName")), phone: String(data.get("phone")), email: String(data.get("email")), preferredDate: String(data.get("preferredDate")), preferredTime: String(data.get("preferredTime")), notes: String(data.get("notes")) }); }} className="space-y-3 rounded-2xl border border-white/10 bg-[#111827] p-5">
          <h2 className="font-bold">Book a test drive</h2>
          <p className="text-xs text-gray-400">Appointments require administrator confirmation.</p>
          <input name="fullName" required maxLength={100} placeholder="Full name" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="phone" required maxLength={30} placeholder="Phone number" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="email" required type="email" maxLength={160} placeholder="Email address" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="preferredDate" required type="date" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="preferredTime" required maxLength={20} placeholder="Preferred time, e.g. 10:30 AM" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <textarea name="notes" maxLength={3000} placeholder="Additional notes" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <button disabled={loading} className="w-full rounded-lg bg-orange-500 py-2.5 font-bold disabled:opacity-50">{loading ? "Submitting..." : "Request test drive"}</button>
        </form>
      )}

      {activeForm === "callback" && (
        <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); submit("/api/callback-requests", { fullName: String(data.get("fullName")), phone: String(data.get("phone")), preferredTime: String(data.get("preferredTime")) }); }} className="space-y-3 rounded-2xl border border-white/10 bg-[#111827] p-5">
          <h2 className="font-bold">Request a call back</h2>
          <input name="fullName" maxLength={100} placeholder="Full name (optional)" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="phone" required maxLength={30} placeholder="Phone number" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <input name="preferredTime" required maxLength={100} placeholder="Preferred contact time" className="w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2.5" />
          <button disabled={loading} className="w-full rounded-lg bg-orange-500 py-2.5 font-bold disabled:opacity-50">{loading ? "Submitting..." : "Request call back"}</button>
        </form>
      )}
    </div>
  );
}
