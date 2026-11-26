"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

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
    const response = await fetch(`/api/cars?${params}`);
    const data = await response.json();
    setCars(data.cars || []);
    setPage(data.pagination?.page || 1);
    setPages(data.pagination?.pages || 1);
    setLoading(false);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadCars(1); }, 0);
    return () => window.clearTimeout(timer);
  }, [sort]);

  const submitFilters = (event: React.FormEvent) => {
    event.preventDefault();
    loadCars(1);
  };

  return (
    <main className="min-h-screen bg-[#090b10] text-white">
      <section className="border-b border-white/10 bg-[linear-gradient(135deg,#111827,#090b10)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-orange-500">Auto Genius Motor Hub</p>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">Find your next vehicle</h1>
          <p className="mt-4 max-w-2xl text-gray-400">Explore quality vehicles available from Auto Genius Spare Parts LTD.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <form onSubmit={submitFilters} className="mb-8 grid gap-3 rounded-2xl border border-white/10 bg-[#111827] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search make, model or keyword" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500 lg:col-span-2" />
          <input value={make} onChange={(event) => setMake(event.target.value)} placeholder="Make" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={model} onChange={(event) => setModel(event.target.value)} placeholder="Model" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={year} onChange={(event) => setYear(event.target.value)} type="number" placeholder="Year" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={minPrice} onChange={(event) => setMinPrice(event.target.value)} type="number" min="0" placeholder="Min price" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} type="number" min="0" placeholder="Max price" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500" />
          <input value={maxMileage} onChange={(event) => setMaxMileage(event.target.value)} type="number" min="0" placeholder="Maximum mileage" className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500" />
          {[
            [fuelType, setFuelType, "Fuel type", ["Petrol", "Diesel", "Hybrid", "Electric", "Plug-in Hybrid"]],
            [transmission, setTransmission, "Transmission", ["Automatic", "Manual", "CVT", "DCT"]],
            [bodyType, setBodyType, "Body type", ["SUV", "Sedan", "Hatchback", "Pickup", "Coupe", "Convertible", "Van", "Wagon", "Minivan"]],
            [condition, setCondition, "Condition", ["New", "Used", "Certified Pre-Owned"]],
          ].map(([value, setter, placeholder, options]) => (
            <select key={String(placeholder)} value={value as string} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500">
              <option value="">{String(placeholder)}</option>
              {(options as string[]).map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          ))}
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-white/10 bg-[#1a1f2e] px-4 py-3 text-sm outline-none focus:border-orange-500">
            <option value="featured">Newest / Featured</option>
            <option value="oldest">Oldest</option>
            <option value="priceAsc">Lowest price</option>
            <option value="priceDesc">Highest price</option>
          </select>
          <button type="submit" className="rounded-xl bg-orange-500 px-5 py-3 font-bold transition hover:bg-orange-600 sm:col-span-2 lg:col-span-2">Apply filters</button>
        </form>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-96 animate-pulse rounded-2xl border border-white/10 bg-white/5" />)}</div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111827] px-6 py-16 text-center"><h2 className="text-xl font-bold">No vehicles found</h2><p className="mt-2 text-gray-400">Try broadening or clearing your filters.</p></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => {
              const cover = car.images.find((image) => image.isPrimary)?.url || car.images[0]?.url;
              return (
                <article key={car._id} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111827] transition hover:-translate-y-1 hover:border-orange-500/40">
                  <Link href={`/cars/${car.slug}`} className="block">
                    <div className="relative h-56 bg-[#1a1f2e]">
                      {cover ? <Image src={cover} alt={car.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-gray-500">No image</div>}
                      {car.featured && <span className="absolute left-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold">Featured</span>}
                      <span className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-bold capitalize">{car.availability}</span>
                    </div>
                    <div className="p-5">
                      <h2 className="text-xl font-bold">{car.title}</h2>
                      <p className="mt-1 text-sm text-gray-400">{car.make} {car.model} · {car.year}</p>
                      <p className="mt-4 text-2xl font-black text-orange-400">KES {car.price.toLocaleString()} {car.negotiable && <span className="text-xs font-semibold text-gray-400">Negotiable</span>}</p>
                      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-xs text-gray-300">
                        <span>{car.mileage.toLocaleString()} km</span><span>{car.fuelType}</span><span>{car.transmission}</span>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {pages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button disabled={page <= 1} onClick={() => loadCars(page - 1)} className="rounded-lg border border-white/10 px-4 py-2 disabled:opacity-40">Previous</button>
            <span className="text-sm text-gray-400">Page {page} of {pages}</span>
            <button disabled={page >= pages} onClick={() => loadCars(page + 1)} className="rounded-lg border border-white/10 px-4 py-2 disabled:opacity-40">Next</button>
          </div>
        )}
      </section>
    </main>
  );
}
