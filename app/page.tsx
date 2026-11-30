"use client";

import Image from "next/image";
import Link from "next/link";
import { FaArrowRight, FaPhoneAlt, FaShip, FaSearch, FaTools, FaWarehouse, FaKey } from "react-icons/fa";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

const processSteps = [
  { icon: FaSearch, title: "Sourcing", text: "Find a vehicle that matches your preferred model, specifications and budget." },
  { icon: FaTools, title: "Inspection", text: "Every shortlisted vehicle is checked before purchase and supported by available reports." },
  { icon: FaShip, title: "Shipping", text: "We arrange insured, documented and trackable transportation from Japan." },
  { icon: FaWarehouse, title: "Clearance", text: "Our team manages customs, duties, taxes, compliance and registration." },
  { icon: FaKey, title: "Delivery", text: "Your registered and inspected vehicle is delivered ready for handover." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f7f7f5] text-gray-950">
      <Navbar />

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_.9fr] lg:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-orange-600">Trusted car import specialists</p>
            <h1 className="mt-4 max-w-3xl text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Import your dream car with confidence
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
              We source, inspect, ship, clear and deliver premium vehicles from Japan to Kenya with a transparent, end-to-end process.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/inventory" className="inline-flex items-center justify-center gap-3 rounded-full bg-orange-500 px-7 py-4 font-black text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600">
                Available cars <FaArrowRight />
              </Link>
              <a href="tel:+254714200500" className="inline-flex items-center justify-center gap-3 rounded-full border border-gray-300 bg-white px-7 py-4 font-black text-gray-950 transition hover:border-orange-500">
                <FaPhoneAlt className="text-orange-600" /> Talk to an import specialist
              </a>
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[2rem] bg-gray-100 shadow-2xl sm:min-h-[480px]">
            <Image src="/logo1.jpeg" alt="Auto Genius car import specialists" fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-600">What we do</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">A complete import journey</h2>
          <p className="mt-5 text-lg leading-8 text-gray-600">One team manages sourcing, inspections, shipping, customs clearance and final delivery with clear updates at every stage.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {processSteps.map((step, index) => (
            <article key={step.title} className="rounded-3xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center justify-between">
                <step.icon className="text-2xl text-orange-600" />
                <span className="text-xs font-black text-gray-300">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-xl font-black">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-600">Why import from Japan?</p>
            <h2 className="mt-3 text-4xl font-black">More choice. More transparency.</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              ["More choice", "Access thousands of vehicles beyond the local market."],
              ["Know what you buy", "Review available auction records, mileage and inspection details."],
              ["One team", "We handle the difficult work from purchase to delivery."],
            ].map(([title, text]) => (
              <div key={title}>
                <h3 className="font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] bg-gray-950 text-white lg:grid-cols-[.85fr_1.15fr]">
          <div className="p-8 sm:p-12">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-400">Your car, your choice</p>
            <h2 className="mt-3 text-4xl font-black">Tell us what you are looking for</h2>
            <p className="mt-5 leading-7 text-gray-300">Choose the make, model, year, colour, specification and budget. Our import team will source suitable options for you to consider.</p>
            <Link href="/inventory" className="mt-8 inline-flex items-center gap-3 rounded-full bg-orange-500 px-7 py-4 font-black transition hover:bg-orange-600">
              Search available cars <FaArrowRight />
            </Link>
          </div>
          <div className="relative min-h-[320px] bg-gray-800">
            <Image src="/brands/subaru.png" alt="Imported vehicle brands" fill sizes="60vw" className="object-contain p-12 opacity-90" />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
