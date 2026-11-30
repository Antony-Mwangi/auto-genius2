"use client";

import Image from "next/image";
import Link from "next/link";
import { FaCheck } from "react-icons/fa";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

const stages = [
  {
    number: "01",
    title: "Vehicle sourcing",
    text: "We compare suitable units and recommend the best option based on condition, mileage, history and value.",
    image: "/logo1.jpeg",
    items: ["Verified Japanese auction reports", "Genuine mileage verification", "Accident and repair history", "Service history where available"],
  },
  {
    number: "02",
    title: "Professional inspection",
    text: "Vehicles are checked before purchase so you understand the physical condition before making a decision.",
    image: "/logo5.jpeg",
    items: ["Engine and transmission", "Suspension and underbody", "Interior and exterior condition", "Electronics, tyres and accessories"],
  },
  {
    number: "03",
    title: "Shipping to Kenya",
    text: "We arrange secure, insured and documented shipping from Japan to the Port of Mombasa.",
    image: "/logo.jpeg",
    items: ["Trusted international carriers", "Marine insurance", "Export documentation", "Shipment milestone updates"],
  },
  {
    number: "04",
    title: "Clearance and registration",
    text: "Our clearing team manages customs, duties, taxes, compliance checks and vehicle registration.",
    image: "/logo1.jpeg",
    items: ["Customs clearance", "KRA documentation", "NTSA registration", "Number plate processing"],
  },
  {
    number: "05",
    title: "Delivery and handover",
    text: "After a final quality check, we register and deliver the vehicle ready for immediate use.",
    image: "/logo5.jpeg",
    items: ["Final quality inspection", "Professional cleaning", "Nationwide delivery available", "Complete handover"],
  },
];

export default function ImportProcessPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-gray-950">
      <Navbar />
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-600">From Japan to your driveway</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black leading-[1.02] sm:text-6xl">Import your dream car with complete confidence</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-600">From sourcing to handover, we manage the entire process while keeping you informed at every important milestone.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/inventory" className="rounded-full bg-orange-500 px-7 py-4 text-center font-black text-white hover:bg-orange-600">Available cars</Link>
            <a href="tel:+254714200500" className="rounded-full border border-gray-300 px-7 py-4 text-center font-black hover:border-orange-500">Talk to an import specialist</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8">
          {stages.map((stage, index) => (
            <article key={stage.number} className="grid overflow-hidden rounded-[2rem] border border-gray-200 bg-white lg:grid-cols-2">
              <div className={`relative min-h-[300px] bg-gray-100 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                <Image src={stage.image} alt={stage.title} fill sizes="50vw" className="object-cover" />
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-12">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-600">Step {stage.number}</p>
                <h2 className="mt-3 text-3xl font-black">{stage.title}</h2>
                <p className="mt-4 leading-7 text-gray-600">{stage.text}</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {stage.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm font-semibold text-gray-700">
                      <FaCheck className="mt-0.5 shrink-0 text-orange-600" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-600">Ready to begin?</p>
          <h2 className="mt-3 text-4xl font-black">Tell us what you want to import</h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="tel:+254714200500" className="rounded-full bg-orange-500 px-7 py-4 font-black text-white hover:bg-orange-600">Call our import team</a>
            <a href="https://wa.me/254714200500" target="_blank" rel="noopener noreferrer" className="rounded-full border border-gray-300 px-7 py-4 font-black hover:border-orange-500">WhatsApp us</a>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
