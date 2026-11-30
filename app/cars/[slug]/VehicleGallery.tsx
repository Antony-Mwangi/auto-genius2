"use client";

import Image from "next/image";
import { useState } from "react";

type VehicleImage = {
  _id?: string;
  url: string;
  isPrimary?: boolean;
};

export default function VehicleGallery({
  title,
  images,
}: {
  title: string;
  images: VehicleImage[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!images.length) {
    return (
      <div className="flex h-[360px] items-center justify-center rounded-3xl border border-gray-200 bg-gray-100 text-sm font-semibold text-gray-400 sm:h-[500px]">
        No images available
      </div>
    );
  }

  return (
    <div>
      <div className="relative h-[360px] overflow-hidden rounded-3xl bg-gray-100 sm:h-[500px]">
        <Image
          src={images[activeIndex].url}
          alt={`${title} view ${activeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {images.slice(0, 10).map((image, index) => (
            <button
              key={image._id || `${image.url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative h-16 overflow-hidden rounded-xl border-2 bg-gray-100 transition sm:h-24 ${
                activeIndex === index
                  ? "border-orange-500"
                  : "border-transparent hover:border-orange-300"
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
