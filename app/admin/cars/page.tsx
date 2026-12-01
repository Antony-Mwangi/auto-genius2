"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Car = {
  _id: string; title: string; make: string; model: string; year: number; price: number; negotiable: boolean;
  mileage: number; fuelType: string; transmission: string; engineCapacity?: string; bodyType: string;
  exteriorColor?: string; interiorColor?: string; driveType?: string; doors?: number; seats?: number;
  condition: string; location: string; description: string; features: string[]; registrationInfo?: string;
  referenceNumber: string; featured: boolean; published: boolean; availability: string;
  images: Array<{ url: string; publicId?: string; isPrimary: boolean }>; createdAt: string;
};

const emptyCar = {
  title: "", make: "", model: "", year: new Date().getFullYear(), price: 0, negotiable: false, mileage: 0,
  fuelType: "Petrol", transmission: "Automatic", engineCapacity: "", bodyType: "SUV",
  exteriorColor: "", interiorColor: "", driveType: "AWD", doors: 5, seats: 5,
  condition: "Used", location: "", description: "", features: "", registrationInfo: "",
  referenceNumber: "", featured: false, published: true, availability: "available",
};

function notifyCustomerInventory() {
  window.localStorage.setItem("carInventoryUpdatedAt", String(Date.now()));
}

export default function AdminCarsPage() {
  const [tab, setTab] = useState<"cars" | "enquiries" | "drives" | "callbacks">("cars");
  const [cars, setCars] = useState<Car[]>([]);
  const [enquiries, setEnquiries] = useState<Array<Record<string, unknown>>>([]);
  const [drives, setDrives] = useState<Array<Record<string, unknown>>>([]);
  const [callbacks, setCallbacks] = useState<Array<Record<string, unknown>>>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [form, setForm] = useState(emptyCar);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<Car["images"]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const [carsRes, statsRes, enquiriesRes, drivesRes, callbacksRes] = await Promise.all([
      fetch("/api/admin/cars", { cache: "no-store" }), fetch("/api/admin/car-stats"), fetch("/api/admin/car-enquiries"),
      fetch("/api/admin/test-drives"), fetch("/api/admin/callback-requests"),
    ]);
    if (carsRes.ok) setCars((await carsRes.json()).cars || []);
    if (statsRes.ok) setStats((await statsRes.json()).stats || {});
    if (enquiriesRes.ok) setEnquiries((await enquiriesRes.json()).enquiries || []);
    if (drivesRes.ok) setDrives((await drivesRes.json()).requests || []);
    if (callbacksRes.ok) setCallbacks((await callbacksRes.json()).requests || []);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const editCar = (car: Car) => {
    setEditingId(car._id);
    setForm({
      title: car.title, make: car.make, model: car.model, year: car.year, price: car.price, negotiable: car.negotiable,
      mileage: car.mileage, fuelType: car.fuelType, transmission: car.transmission, engineCapacity: car.engineCapacity || "",
      bodyType: car.bodyType, exteriorColor: car.exteriorColor || "", interiorColor: car.interiorColor || "",
      driveType: car.driveType || "AWD", doors: car.doors || 5, seats: car.seats || 5, condition: car.condition,
      location: car.location, description: car.description, features: car.features?.join(", ") || "",
      registrationInfo: car.registrationInfo || "", referenceNumber: car.referenceNumber, featured: car.featured,
      published: car.published ?? true, availability: car.availability,
    });
    setExistingImages(car.images || []);
    setNewFiles([]);
    setTab("cars");
  };

  const resetForm = () => {
    setEditingId(null); setForm(emptyCar); setExistingImages([]); setNewFiles([]); setPrimaryIndex(0);
  };

  const submitCar = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setMessage("");
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.set(key, String(value)));
    data.set("existingImages", JSON.stringify(existingImages.map((image, index) => ({ ...image, isPrimary: index === primaryIndex }))));
    data.set("primaryImageIndex", String(primaryIndex));
    newFiles.forEach((file) => data.append("images", file));
    try {
      const response = await fetch(editingId ? `/api/cars/${editingId}` : "/api/cars", { method: editingId ? "PATCH" : "POST", body: data });
      const result = await response.json();
      setMessage(result.message || "Vehicle saved.");
      if (response.ok) {
        notifyCustomerInventory();
        resetForm();
        await load();
      }
    } catch {
      setMessage("Unable to save vehicle.");
    } finally {
      setBusy(false);
    }
  };

  const removeCar = async (car: Car) => {
    if (!window.confirm(`Delete ${car.title}? This cannot be undone.`)) return;
    const response = await fetch(`/api/cars/${car._id}`, { method: "DELETE" });
    if (response.ok) {
      notifyCustomerInventory();
      await load();
    }
  };

  const patchRecord = async (endpoint: string, id: string, body: Record<string, string>) => {
    await fetch(`${endpoint}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    await load();
  };

  const field = (key: keyof typeof form, label: string, type = "text", options?: string[]) => (
    <label className="space-y-1 text-xs font-bold uppercase text-gray-400">
      <span>{label}</span>
      {options ? (
        <select value={String(form[key])} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 w-full rounded-xl border border-white/10 bg-[#1a1f2e] px-3 py-3 text-sm font-normal text-white">
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input type={type} value={String(form[key])} onChange={(event) => setForm((current) => ({ ...current, [key]: type === "number" ? Number(event.target.value) : event.target.value }))} className="mt-1 w-full rounded-xl border border-white/10 bg-[#1a1f2e] px-3 py-3 text-sm font-normal text-white" />
      )}
    </label>
  );

  const carRecord = (car: Car) => (
    <article key={car._id} className="grid gap-4 rounded-2xl border border-white/10 bg-[#111827] p-4 md:grid-cols-[140px_1fr_auto]">
      <div className="h-24 overflow-hidden rounded-xl bg-black/20">
        {car.images?.[0] && <img src={car.images.find((image) => image.isPrimary)?.url || car.images[0].url} alt={car.title} className="h-full w-full object-cover" />}
      </div>
      <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{car.title}</h3>{car.featured && <span className="rounded-full bg-orange-500 px-2 py-1 text-xs">Featured</span>}</div><p className="mt-1 text-sm text-gray-400">{car.make} {car.model} · {car.year} · KES {car.price.toLocaleString()}</p><p className="mt-2 text-xs text-gray-500">{car.referenceNumber} · {car.availability} · {(car.published ?? true) ? "Published" : "Unpublished"}</p></div>
      <div className="flex items-start gap-2"><button onClick={() => editCar(car)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-bold hover:border-orange-500">Edit</button><button onClick={() => removeCar(car)} className="rounded-lg border border-red-500/30 px-3 py-2 text-xs font-bold text-red-400">Delete</button></div>
    </article>
  );

  return (
    <main className="min-h-screen bg-[#090b10] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-widest text-orange-500">Admin terminal</p><h1 className="mt-1 text-3xl font-black">Vehicle Import Management</h1></div>
          <div className="flex flex-wrap gap-2">
            <Link href="/cars" className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600">View customer inventory</Link>
            <Link href="/admin/dashboard" className="rounded-xl border border-white/10 px-4 py-2 text-sm">Spare parts dashboard</Link>
          </div>
        </div>
        <p className="mt-3 text-sm text-gray-400">Vehicles saved here appear on the customer inventory when Published is enabled and availability is not Sold. Spare-parts products are managed separately.</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {[
            ["Total", stats.total], ["Available", stats.available], ["Reserved", stats.reserved], ["Sold", stats.sold],
            ["Enquiries", stats.totalEnquiries], ["New", stats.newEnquiries], ["Test drives", stats.pendingTestDrives], ["Callbacks", stats.pendingCallbacks],
          ].map(([label, value]) => <div key={String(label)} className="rounded-xl border border-white/10 bg-[#111827] p-3"><p className="text-xs text-gray-400">{label}</p><p className="mt-1 text-2xl font-black">{Number(value || 0)}</p></div>)}
        </div>

        <nav className="mt-6 flex flex-wrap gap-2">
          {([["cars", "Import inventory"], ["enquiries", "Import quotations"], ["drives", "Inspections"], ["callbacks", "Callbacks"]] as const).map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`rounded-lg px-4 py-2 text-sm font-bold ${tab === key ? "bg-orange-500" : "border border-white/10 bg-[#111827]"}`}>{label}</button>)}
        </nav>

        {tab === "cars" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
            <form onSubmit={submitCar} className="space-y-3 rounded-2xl border border-white/10 bg-[#111827] p-5">
              <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{editingId ? "Edit import vehicle" : "Add import vehicle"}</h2>{editingId && <button type="button" onClick={resetForm} className="text-xs text-gray-400">Cancel</button>}</div>
              {message && <p className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-2 text-sm">{message}</p>}
              <div className="grid grid-cols-2 gap-3">
                {field("title", "Vehicle title")} {field("make", "Make")} {field("model", "Model")} {field("year", "Year", "number")}
                {field("price", "Selling price", "number")} {field("mileage", "Mileage", "number")}
                {field("fuelType", "Fuel type", "text", ["Petrol", "Diesel", "Hybrid", "Electric", "Plug-in Hybrid"])}
                {field("transmission", "Transmission", "text", ["Automatic", "Manual", "CVT", "DCT"])}
                {field("engineCapacity", "Engine capacity")} {field("bodyType", "Body type", "text", ["SUV", "Sedan", "Hatchback", "Pickup", "Coupe", "Convertible", "Van", "Wagon", "Minivan"])}
                {field("exteriorColor", "Exterior colour")} {field("interiorColor", "Interior colour")}
                {field("driveType", "Drive type", "text", ["FWD", "RWD", "AWD", "4WD"])}
                {field("doors", "Doors", "number")} {field("seats", "Seats", "number")}
                {field("condition", "Condition", "text", ["New", "Used", "Certified Pre-Owned"])}
              </div>
              {field("location", "Location")}
              {field("referenceNumber", "Reference number")}
              {field("registrationInfo", "Registration information")}
              {field("features", "Features (comma separated)")}
              <label className="block space-y-1 text-xs font-bold uppercase text-gray-400"><span>Description</span><textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required maxLength={10000} className="mt-1 min-h-28 w-full rounded-xl border border-white/10 bg-[#1a1f2e] px-3 py-3 text-sm font-normal text-white" /></label>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <label><input type="checkbox" checked={form.negotiable} onChange={(event) => setForm((current) => ({ ...current, negotiable: event.target.checked }))} /> Negotiable</label>
                <label><input type="checkbox" checked={form.featured} onChange={(event) => setForm((current) => ({ ...current, featured: event.target.checked }))} /> Featured</label>
                <label><input type="checkbox" checked={form.published} onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))} /> Published</label>
                <select value={form.availability} onChange={(event) => setForm((current) => ({ ...current, availability: event.target.value }))} className="rounded-lg border border-white/10 bg-[#1a1f2e] px-2 py-2"><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select>
              </div>
              <label className="block text-xs font-bold uppercase text-gray-400">Vehicle photographs<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setNewFiles(Array.from(event.target.files || []))} className="mt-2 w-full text-xs text-gray-400" /></label>
              {(existingImages.length > 0 || newFiles.length > 0) && <div className="grid grid-cols-4 gap-2">{existingImages.map((image, index) => <div key={image.publicId || image.url} className="relative"><img src={image.url} alt="" className="h-20 w-full rounded-lg object-cover" /><button type="button" onClick={() => setExistingImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="absolute right-1 top-1 rounded bg-red-600 px-1 text-xs">×</button><button type="button" onClick={() => setPrimaryIndex(index)} className={`mt-1 w-full rounded text-[10px] ${primaryIndex === index ? "bg-orange-500" : "bg-white/10"}`}>Cover</button></div>)}</div>}
              <button disabled={busy} className="w-full rounded-xl bg-orange-500 py-3 font-bold disabled:opacity-50">{busy ? "Saving..." : editingId ? "Update vehicle" : "Add vehicle"}</button>
            </form>
            <div className="space-y-3">{cars.map(carRecord)}</div>
          </div>
        )}

        {tab === "enquiries" && <div className="mt-6 space-y-3">{enquiries.map((item) => { const car = item.car as Record<string, string> | undefined; return <article key={String(item._id)} className="rounded-2xl border border-white/10 bg-[#111827] p-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-bold">{String(item.fullName)}</h3><p className="text-sm text-gray-400">{String(item.email)} · {String(item.phone)}</p><p className="mt-1 text-xs text-orange-400">{car?.title || "Vehicle unavailable"}</p></div><select defaultValue={String(item.status)} onChange={(event) => patchRecord("/api/admin/car-enquiries", String(item._id), { status: event.target.value })} className="h-fit rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2 text-sm"><option value="new">New</option><option value="contacted">Contacted</option><option value="negotiating">Negotiating</option><option value="converted">Converted</option><option value="closed">Closed</option></select></div><p className="mt-4 text-sm text-gray-300">{String(item.message)}</p><textarea defaultValue={String(item.adminNotes || "")} onBlur={(event) => patchRecord("/api/admin/car-enquiries", String(item._id), { adminNotes: event.target.value })} placeholder="Internal admin notes" className="mt-4 min-h-20 w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2 text-sm" /></article>; })}</div>}

        {tab === "drives" && <div className="mt-6 space-y-3">{drives.map((item) => { const car = item.car as Record<string, string> | undefined; return <article key={String(item._id)} className="rounded-2xl border border-white/10 bg-[#111827] p-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-bold">{String(item.fullName)}</h3><p className="text-sm text-gray-400">{String(item.email)} · {String(item.phone)}</p><p className="mt-1 text-sm text-orange-400">{car?.title || "Vehicle unavailable"} · {new Date(String(item.preferredDate)).toLocaleDateString()} · {String(item.preferredTime)}</p></div><select defaultValue={String(item.status)} onChange={(event) => patchRecord("/api/admin/test-drives", String(item._id), { status: event.target.value })} className="h-fit rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2 text-sm"><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="rescheduled">Rescheduled</option><option value="rejected">Rejected</option><option value="completed">Completed</option></select></div><p className="mt-4 text-sm text-gray-300">{String(item.notes || "")}</p><textarea defaultValue={String(item.adminNotes || "")} onBlur={(event) => patchRecord("/api/admin/test-drives", String(item._id), { adminNotes: event.target.value })} placeholder="Internal admin notes" className="mt-4 min-h-20 w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2 text-sm" /></article>; })}</div>}

        {tab === "callbacks" && <div className="mt-6 space-y-3">{callbacks.map((item) => { const car = item.car as Record<string, string> | undefined; return <article key={String(item._id)} className="rounded-2xl border border-white/10 bg-[#111827] p-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-bold">{String(item.fullName || "Customer")}</h3><p className="text-sm text-gray-400">{String(item.phone)} · Preferred: {String(item.preferredTime)}</p><p className="mt-1 text-sm text-orange-400">{car?.title || "General callback"}</p></div><select defaultValue={String(item.status)} onChange={(event) => patchRecord("/api/admin/callback-requests", String(item._id), { status: event.target.value })} className="h-fit rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2 text-sm"><option value="pending">Pending</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div><textarea defaultValue={String(item.adminNotes || "")} onBlur={(event) => patchRecord("/api/admin/callback-requests", String(item._id), { adminNotes: event.target.value })} placeholder="Internal admin notes" className="mt-4 min-h-20 w-full rounded-lg border border-white/10 bg-[#1a1f2e] px-3 py-2 text-sm" /></article>; })}</div>}
      </div>
    </main>
  );
}
