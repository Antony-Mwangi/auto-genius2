"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

type Car = {
  _id: string;
  title: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number;
  negotiable: boolean;
  mileage: number;
  fuelType: string;
  transmission: string;
  bodyType: string;
  condition: string;
  availability: "available" | "reserved" | "sold";
  featured: boolean;
  images: Array<{ url: string; isPrimary: boolean }>;
};

export default function CarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [transmission, setTransmission] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [condition, setCondition] = useState("");
  const [maxMileage, setMaxMileage] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const loadCars = async (nextPage = 1) => {
    setLoading(true);
    setLoadError("");
    try {
      const params = new URLSearchParams({ page: String(nextPage), limit: "12", sort });
      if (search) params.set("search", search);
      if (make) params.set("make", make);
      if (model) params.set("model", model);
      if (year) params.set("year", year);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (fuelType) params.set("fuelType", fuelType);
      if (transmission) params.set("transmission", transmission);
      if (bodyType) params.set("bodyType", bodyType);
      if (condition) params.set("condition", condition);
      if (maxMileage) params.set("maxMileage", maxMileage);
      const response = await fetch(`/api/cars?${params}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load vehicles.");
      setCars(data.cars || []);
      setPage(data.pagination?.page || 1);
      setPages(data.pagination?.pages || 1);
    } catch (error) {
      setCars([]);
      setLoadError(error instanceof Error ? error.message : "Unable to load vehicles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadCars(1); }, 0);
    const refreshCars = () => { void loadCars(1); };
    const refreshVisibleCars = () => {
      if (document.visibilityState === "visible") refreshCars();
    };
    const refreshAfterAdminUpdate = (event: StorageEvent) => {
      if (event.key === "carInventoryUpdatedAt") refreshCars();
    };
    window.addEventListener("focus", refreshCars);
    document.addEventListener("visibilitychange", refreshVisibleCars);
    window.addEventListener("storage", refreshAfterAdminUpdate);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refreshCars);
      document.removeEventListener("visibilitychange", refreshVisibleCars);
      window.removeEventListener("storage", refreshAfterAdminUpdate);
    };
  }, [sort]);

  const submitFilters = (event: React.FormEvent) => {
    event.preventDefault();
    loadCars(1);
  };

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-gray-950">
      <Navbar />
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-orange-600">Available import inventory</p>
          <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Search quality Japanese vehicles</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">Browse vehicles available for sourcing and importing. Our team verifies details and manages the full journey from Japan to Kenya.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <form onSubmit={submitFilters} className="mb-10 grid gap-3 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search make, model or keyword" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 lg:col-span-2" />
          <input value={make} onChange={(event) => setMake(event.target.value)} placeholder="Make" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={model} onChange={(event) => setModel(event.target.value)} placeholder="Model" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={year} onChange={(event) => setYear(event.target.value)} type="number" placeholder="Year" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={minPrice} onChange={(event) => setMinPrice(event.target.value)} type="number" min="0" placeholder="Min price" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} type="number" min="0" placeholder="Max price" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={maxMileage} onChange={(event) => setMaxMileage(event.target.value)} type="number" min="0" placeholder="Maximum mileage" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500" />
          {[
            [fuelType, setFuelType, "Fuel type", ["Petrol", "Diesel", "Hybrid", "Electric", "Plug-in Hybrid"]],
            [transmission, setTransmission, "Transmission", ["Automatic", "Manual", "CVT", "DCT"]],
            [bodyType, setBodyType, "Body type", ["SUV", "Sedan", "Hatchback", "Pickup", "Coupe", "Convertible", "Van", "Wagon", "Minivan"]],
            [condition, setCondition, "Condition", ["New", "Used", "Certified Pre-Owned"]],
          ].map(([value, setter, placeholder, options]) => (
            <select key={String(placeholder)} value={value as string} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500">
              <option value="">{String(placeholder)}</option>
              {(options as string[]).map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          ))}
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500">
            <option value="featured">Newest / Featured</option>
            <option value="oldest">Oldest</option>
            <option value="priceAsc">Lowest price</option>
            <option value="priceDesc">Highest price</option>
          </select>
          <button type="submit" className="rounded-full bg-orange-500 px-5 py-3 font-black text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 sm:col-span-2 lg:col-span-2">Apply filters</button>
        </form>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-96 animate-pulse rounded-3xl border border-gray-200 bg-gray-100" />)}</div>
        ) : loadError ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-16 text-center">
            <h2 className="text-xl font-black text-red-800">Vehicles could not be loaded</h2>
            <p className="mt-2 text-red-700">{loadError}</p>
            <button onClick={() => loadCars(page)} className="mt-5 rounded-full bg-orange-500 px-5 py-3 font-bold text-white hover:bg-orange-600">Try again</button>
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-white px-6 py-16 text-center"><h2 className="text-xl font-black">No vehicles found</h2><p className="mt-2 text-gray-500">Try broadening or clearing your filters.</p></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => {
              const cover = car.images.find((image) => image.isPrimary)?.url || car.images[0]?.url;
              const whatsappText = encodeURIComponent(
                `Hello Auto Genius, I'm interested in importing this vehicle:\n\n` +
                `Vehicle: ${car.year} ${car.make} ${car.model}\n` +
                `Listing: ${car.title}\n` +
                `Listed price: KES ${car.price.toLocaleString()}\n\n` +
                `Please share the import quotation, available options and the next steps.`
              );
              return (
                <article key={car._id} className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                  <Link href={`/cars/${car.slug}`} className="block">
                    <div className="relative h-56 bg-gray-100">
                      {cover ? <Image src={cover} alt={car.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-gray-500">No image</div>}
                      {car.featured && <span className="absolute left-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-black text-white">Featured</span>}
                      <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold capitalize text-gray-900 shadow-sm">{car.availability}</span>
                    </div>
                    <div className="p-5">
                      <h2 className="text-xl font-black">{car.title}</h2>
                      <p className="mt-1 text-sm text-gray-500">{car.make} {car.model} · {car.year}</p>
                      <p className="mt-4 text-2xl font-black text-orange-600">KES {car.price.toLocaleString()} {car.negotiable && <span className="text-xs font-bold text-gray-500">Negotiable</span>}</p>
                      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-4 text-xs font-semibold text-gray-600">
                        <span>{car.mileage.toLocaleString()} km</span><span>{car.fuelType}</span><span>{car.transmission}</span>
                      </div>
                    </div>
                  </Link>
                  <div className="px-5 pb-5">
                    <a
                      href={`https://wa.me/254714200500?text=${whatsappText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-full bg-orange-500 px-5 py-3 text-center text-sm font-black text-white hover:bg-orange-600"
                    >
                      Enquire on WhatsApp
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button disabled={page <= 1} onClick={() => loadCars(page - 1)} className="rounded-full border border-gray-200 bg-white px-4 py-2 font-semibold disabled:opacity-40">Previous</button>
            <span className="text-sm text-gray-500">Page {page} of {pages}</span>
            <button disabled={page >= pages} onClick={() => loadCars(page + 1)} className="rounded-full border border-gray-200 bg-white px-4 py-2 font-semibold disabled:opacity-40">Next</button>
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}
