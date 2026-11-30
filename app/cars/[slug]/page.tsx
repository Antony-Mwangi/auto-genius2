import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Car from "@/models/Car";
import VehicleActions from "./VehicleActions";
import VehicleGallery from "./VehicleGallery";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const car = await Car.findOne({ slug, published: { $ne: false } }).lean();
  if (!car) return { title: "Vehicle Not Found" };
  const description = `${car.make} ${car.model} ${car.year} at KES ${car.price.toLocaleString()} - ${car.description.slice(0, 150)}`;
  const cover = car.images?.find((image: { isPrimary: boolean }) => image.isPrimary)?.url || car.images?.[0]?.url;
  return {
    title: `${car.title} | Auto Genius Motors`,
    description,
    openGraph: { title: car.title, description, images: cover ? [cover] : [] },
  };
}

export default async function CarDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const car = await Car.findOne({ slug, published: { $ne: false }, availability: { $ne: "sold" } }).lean();
  if (!car) notFound();
  const related = await Car.find({ _id: { $ne: car._id }, published: { $ne: false }, availability: { $ne: "sold" }, $or: [{ make: car.make }, { bodyType: car.bodyType }] }).sort({ featured: -1, createdAt: -1 }).limit(3).lean();
  const coverImages = car.images?.length ? car.images : [];
  const specs = [
    ["Make", car.make], ["Model", car.model], ["Year", car.year], ["Mileage", `${car.mileage.toLocaleString()} km`],
    ["Fuel", car.fuelType], ["Transmission", car.transmission], ["Engine", car.engineCapacity || "Not specified"],
    ["Body", car.bodyType], ["Condition", car.condition], ["Exterior", car.exteriorColor || "Not specified"],
    ["Interior", car.interiorColor || "Not specified"], ["Drive", car.driveType || "Not specified"],
    ["Doors", car.doors || "Not specified"], ["Seats", car.seats || "Not specified"], ["Location", car.location],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: car.title,
    brand: car.make,
    model: car.model,
    vehicleModelDate: car.year,
    mileageFromOdometer: { "@type": "QuantitativeValue", value: car.mileage, unitCode: "KMT" },
    fuelType: car.fuelType,
    vehicleTransmission: car.transmission,
    offers: { "@type": "Offer", priceCurrency: "KES", price: car.price, availability: car.availability === "available" ? "https://schema.org/InStock" : "https://schema.org/PreOrder" },
  };

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-gray-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-500" aria-label="Breadcrumb">
          <Link href="/cars" className="hover:text-orange-600">Cars</Link>
          <span>/</span>
          <span className="truncate text-gray-900">{car.title}</span>
        </nav>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_380px]">
          <div>
            <div className="relative">
              {car.featured && <span className="absolute left-5 top-5 z-10 rounded-full bg-orange-500 px-4 py-1.5 text-xs font-bold text-white">Featured</span>}
              <VehicleGallery title={car.title} images={coverImages} />
            </div>
          </div>

          <aside className="lg:sticky lg:top-36 lg:self-start">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-orange-600">{car.referenceNumber}</p>
            <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{car.title}</h1>
            <p className="mt-3 font-medium text-gray-500">{car.make} {car.model} · {car.year}</p>
            <div className="mt-6 rounded-3xl border border-orange-200 bg-orange-50 p-6">
              <p className="text-3xl font-black text-gray-950">KES {car.price.toLocaleString()}</p>
              {car.negotiable && <p className="mt-1 text-sm font-semibold text-orange-700">Price negotiable</p>}
            </div>
            <VehicleActions car={{ _id: car._id.toString(), title: car.title, make: car.make, model: car.model, year: car.year, price: car.price, referenceNumber: car.referenceNumber }} whatsappNumber="254714200500" />
          </aside>
        </div>

        <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-orange-600">Vehicle details</p>
            <h2 className="mt-2 text-2xl font-black">Vehicle overview</h2>
            <p className="mt-5 whitespace-pre-line leading-7 text-gray-600">{car.description}</p>
            {car.features?.length > 0 && (
              <div className="mt-8">
                <h2 className="text-xl font-black">Key features</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {car.features.map((feature: string) => <div key={feature} className="rounded-xl border border-orange-100 bg-orange-50/60 px-4 py-3 text-sm font-semibold text-gray-700">✓ {feature}</div>)}
                </div>
              </div>
            )}
          </div>

          <aside className="rounded-3xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-black">Key specifications</h2>
            <dl className="mt-4 divide-y divide-gray-100">
              {specs.map(([label, value]) => <div key={String(label)} className="flex justify-between gap-4 py-3.5 text-sm"><dt className="text-gray-500">{label}</dt><dd className="text-right font-bold text-gray-900">{String(value)}</dd></div>)}
              {car.registrationInfo && <div className="flex justify-between gap-4 py-3.5 text-sm"><dt className="text-gray-500">Registration</dt><dd className="text-right font-bold text-gray-900">{car.registrationInfo}</dd></div>}
            </dl>
          </aside>
        </section>

        {related.length > 0 && (
          <section className="mt-16">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-orange-600">You may also like</p>
            <h2 className="mt-2 text-3xl font-black">Similar vehicles</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const itemCover = item.images?.find((image: { isPrimary: boolean }) => image.isPrimary)?.url || item.images?.[0]?.url;
                return (
                  <Link key={item._id.toString()} href={`/cars/${item.slug}`} className="group overflow-hidden rounded-3xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="relative h-52 bg-gray-100">{itemCover && <Image src={itemCover} alt={item.title} fill sizes="33vw" className="object-cover transition duration-500 group-hover:scale-105" />}</div>
                    <div className="p-5"><h3 className="font-black">{item.title}</h3><p className="mt-2 font-black text-orange-600">KES {item.price.toLocaleString()}</p></div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
      <Footer />
    </main>
  );
}
