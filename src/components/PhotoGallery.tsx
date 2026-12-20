"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PhotoGalleryProps {
  photos: string[];
  title: string;
}

export default function PhotoGallery({ photos, title }: PhotoGalleryProps) {
  const [index, setIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="card min-w-0 max-w-full overflow-hidden">
        <div className="flex h-72 sm:h-96 items-center justify-center bg-slate-100">
          <span className="text-slate-400 text-sm">No photos available</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card min-w-0 max-w-full overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 sm:aspect-auto sm:h-96">
        <Image
          src={photos[index]}
          alt={`${title} — photo ${index + 1}`}
          fill
          className="object-contain lg:object-cover"
          sizes="(max-width: 1024px) 100vw, 66vw"
          priority={index === 0}
        />
        {photos.length > 1 && (
          <>
            <button
              onClick={() => setIndex((i) => (i === 0 ? photos.length - 1 : i - 1))}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIndex((i) => (i === photos.length - 1 ? 0 : i + 1))}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white">
              {index + 1} / {photos.length}
            </div>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div role="group" aria-label="Property photo thumbnails" className="flex w-full min-w-0 max-w-full gap-2 overflow-x-auto overscroll-x-contain p-2.5 sm:p-3">
          {photos.map((photo, idx) => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                idx === index ? "border-blue-700" : "border-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={`View photo ${idx + 1}`}
              aria-pressed={idx === index}
            >
              <Image
                src={photo}
                alt=""
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
