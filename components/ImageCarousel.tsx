"use client";

export default function ImageCarousel({
  images = ["/chairs/chair1.jpg", "/chairs/chair2.jpg", "/chairs/chair3.jpg"],
}: {
  images?: string[];
}) {
  return (
    <div className="relative">
      <div
        className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory px-3 py-6"
        aria-label="Chair images carousel"
      >
        {images.map((src, i) => (
          <div
            key={i}
            className="snap-center min-w-[280px] sm:min-w-[420px] md:min-w-[520px] rounded-2xl overflow-hidden bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg"
          >
            <img
              src={src}
              alt={`Chair ${i + 1}`}
              className="h-56 w-full object-cover sm:h-72 md:h-80"
              onError={(e) => {
                // graceful fallback to a simple gradient if image missing
                (e.currentTarget as HTMLImageElement).src = "/placeholder-chair.jpg";
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
