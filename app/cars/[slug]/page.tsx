import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Car from "@/models/Car";
import VehicleActions from "./VehicleActions";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const car = await Car.findOne({ slug, published: true }).lean();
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
  const car = await Car.findOne({ slug, published: true, availability: { $ne: "sold" } }).lean();
  if (!car) notFound();
  const related = await Car.find({ _id: { $ne: car._id }, published: true, availability: { $ne: "sold" }, $or: [{ make: car.make }, { bodyType: car.bodyType }] }).sort({ featured: -1, createdAt: -1 }).limit(3).lean();
  const coverImages = car.images?.length ? car.images : [];
  const primary = coverImages.find((image: { isPrimary: boolean }) => image.isPrimary) || coverImages[0];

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
    <main className="min-h-screen bg-[#090b10] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/cars" className="text-sm font-semibold text-gray-400 hover:text-orange-400">← Back to vehicles</Link>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <div className="relative h-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[#111827] sm:h-[520px]">
              {primary ? <Image src={primary.url} alt={car.title} fill priority sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-gray-500">No image available</div>}
              {car.featured && <span className="absolute left-4 top-4 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold">Featured</span>}
              <span className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold capitalize">{car.availability}</span>
            </div>
            {coverImages.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {coverImages.slice(0, 8).map((image: { _id?: string; url: string }, index: number) => (
                  <div key={image._id?.toString() || index} className="relative h-20 overflow-hidden rounded-lg border border-white/10 sm:h-28">
                    <Image src={image.url} alt={`${car.title} view ${index + 1}`} fill sizes="25vw" className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside>
            <p className="text-sm font-bold uppercase tracking-widest text-orange-500">{car.referenceNumber}</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">{car.title}</h1>
            <p className="mt-2 text-gray-400">{car.make} {car.model} · {car.year}</p>
            <div className="mt-6 rounded-2xl border border-orange-500/20 bg-[#111827] p-5">
              <p className="text-3xl font-black text-orange-400">KES {car.price.toLocaleString()}</p>
              {car.negotiable && <p className="mt-1 text-sm text-gray-400">Price negotiable</p>}
            </div>
            <VehicleActions car={{ _id: car._id.toString(), title: car.title, price: car.price, referenceNumber: car.referenceNumber }} whatsappNumber={process.env.ADMIN_WHATSAPP_NUMBER} />
          </aside>
        </div>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="text-2xl font-bold">Vehicle overview</h2>
            <p className="mt-4 whitespace-pre-line leading-7 text-gray-300">{car.description}</p>
            {car.features?.length > 0 && (
              <div className="mt-8">
                <h2 className="text-2xl font-bold">Features</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {car.features.map((feature: string) => <div key={feature} className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm text-gray-200">✓ {feature}</div>)}
                </div>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-white/10 bg-[#111827] p-5">
            <h2 className="text-xl font-bold">Key specifications</h2>
            <dl className="mt-4 divide-y divide-white/10">
              {specs.map(([label, value]) => <div key={String(label)} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-gray-400">{label}</dt><dd className="text-right font-semibold">{String(value)}</dd></div>)}
              {car.registrationInfo && <div className="flex justify-between gap-4 py-3 text-sm"><dt className="text-gray-400">Registration</dt><dd className="text-right font-semibold">{car.registrationInfo}</dd></div>}
            </dl>
          </aside>
        </section>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold">Similar vehicles</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const itemCover = item.images?.find((image: { isPrimary: boolean }) => image.isPrimary)?.url || item.images?.[0]?.url;
                return (
                  <Link key={item._id.toString()} href={`/cars/${item.slug}`} className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
                    <div className="relative h-48">{itemCover && <Image src={itemCover} alt={item.title} fill sizes="33vw" className="object-cover" />}</div>
                    <div className="p-4"><h3 className="font-bold">{item.title}</h3><p className="mt-2 text-orange-400 font-bold">KES {item.price.toLocaleString()}</p></div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
