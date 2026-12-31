'use client';

import { useEffect, useState } from 'react';

interface HeroCarouselProps {
  banners: string[];
  storeName: string;
  corPrincipal: string;
}

export default function HeroCarousel({
  banners,
  storeName,
  corPrincipal,
}: HeroCarouselProps) {
  const [bannerAtual, setBannerAtual] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerAtual((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <section className="max-w-[1500px] mx-auto px-4 lg:px-[5%] pt-4">
      <div className="w-full h-64 sm:h-72 md:h-96 rounded-2xl overflow-hidden shadow-md relative bg-gray-900">
        {banners.length > 0 ? (
          banners.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                index === bannerAtual ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Banner ${index + 1} - ${storeName}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center text-white p-8 text-center"
            style={{
              background: `linear-gradient(135deg, ${corPrincipal} 0%, #111827 100%)`,
            }}
          >
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
                Bem-vindo à {storeName}
              </h1>
              <p className="text-white/85 text-sm md:text-base">
                Confira nossas novidades e solicite seu orçamento online.
              </p>
            </div>
          </div>
        )}

        {banners.length > 1 && (
          <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setBannerAtual(index)}
                aria-label={`Ir para banner ${index + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  index === bannerAtual ? 'bg-white w-6' : 'bg-white/50 w-2.5'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
