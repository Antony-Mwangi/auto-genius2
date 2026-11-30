"use client";

import { useState } from "react";

type Props = {
  car: { _id: string; title: string; make: string; model: string; year: number; price: number; referenceNumber: string };
  whatsappNumber?: string;
};

export default function VehicleActions({ car, whatsappNumber }: Props) {
  const [activeForm, setActiveForm] = useState<"drive" | "callback" | null>(null);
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

  const whatsappText = encodeURIComponent(
    `Hello Auto Genius, I'm interested in importing this vehicle:\n\n` +
    `Vehicle: ${car.year} ${car.make} ${car.model}\n` +
    `Listing: ${car.title}\n` +
    `Reference: ${car.referenceNumber}\n` +
    `Listed price: KES ${car.price.toLocaleString()}\n\n` +
    `Please share the import quotation, available options and the next steps.`
  );
  const cleanWhatsAppNumber = "254714200500";

  return (
    <div className="mt-5 space-y-3">
      {message && <div className={`rounded-xl border px-4 py-3 text-sm ${isError ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>{message}</div>}
      <a href={`https://wa.me/${cleanWhatsAppNumber}?text=${whatsappText}`} target="_blank" rel="noopener noreferrer" className="block w-full rounded-full bg-orange-500 px-5 py-3.5 text-center font-black text-white shadow-lg shadow-orange-200 hover:bg-orange-600">Enquire about this car on WhatsApp</a>
      <button onClick={() => { setMessage(""); setActiveForm("drive"); }} className="w-full rounded-full border border-orange-200 bg-white px-5 py-3.5 font-bold text-gray-900 hover:border-orange-500">Request an inspection</button>
      <button onClick={() => { setMessage(""); setActiveForm("callback"); }} className="w-full rounded-full border border-gray-200 bg-white px-5 py-3.5 font-bold text-gray-900 hover:border-orange-500">Request a call back</button>
      <a href={`https://wa.me/${cleanWhatsAppNumber}`} target="_blank" rel="noopener noreferrer" className="block w-full rounded-full bg-green-600 px-5 py-3.5 text-center font-black text-white hover:bg-green-700">WhatsApp an import specialist</a>
      <a href={`tel:+${cleanWhatsAppNumber}`} className="block w-full rounded-full border border-gray-200 bg-white px-5 py-3.5 text-center font-bold text-gray-900 hover:border-orange-500">Call the import team</a>

      {activeForm === "drive" && (
        <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); submit("/api/test-drives", { fullName: String(data.get("fullName")), phone: String(data.get("phone")), email: String(data.get("email")), preferredDate: String(data.get("preferredDate")), preferredTime: String(data.get("preferredTime")), notes: String(data.get("notes")) }); }} className="space-y-3 rounded-3xl border border-gray-200 bg-white p-5 shadow-lg">
          <h2 className="font-black text-gray-950">Book a test drive</h2>
          <p className="text-xs text-gray-500">Appointments require administrator confirmation.</p>
          <input name="fullName" required maxLength={100} placeholder="Full name" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <input name="phone" required maxLength={30} placeholder="Phone number" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <input name="email" required type="email" maxLength={160} placeholder="Email address" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <input name="preferredDate" required type="date" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <input name="preferredTime" required maxLength={20} placeholder="Preferred time, e.g. 10:30 AM" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <textarea name="notes" maxLength={3000} placeholder="Additional notes" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <button disabled={loading} className="w-full rounded-full bg-orange-500 py-3 font-black text-white disabled:opacity-50">{loading ? "Submitting..." : "Request test drive"}</button>
        </form>
      )}

      {activeForm === "callback" && (
        <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); submit("/api/callback-requests", { fullName: String(data.get("fullName")), phone: String(data.get("phone")), preferredTime: String(data.get("preferredTime")) }); }} className="space-y-3 rounded-3xl border border-gray-200 bg-white p-5 shadow-lg">
          <h2 className="font-black text-gray-950">Request a call back</h2>
          <input name="fullName" maxLength={100} placeholder="Full name (optional)" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <input name="phone" required maxLength={30} placeholder="Phone number" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <input name="preferredTime" required maxLength={100} placeholder="Preferred contact time" className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-950 outline-none focus:border-orange-500" />
          <button disabled={loading} className="w-full rounded-full bg-orange-500 py-3 font-black text-white disabled:opacity-50">{loading ? "Submitting..." : "Request call back"}</button>
        </form>
      )}
    </div>
  );
}
