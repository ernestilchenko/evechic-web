import Image from "next/image";

import { customerPhotos, customerReviews } from "@/data/customerReviews";
import { siteConfig } from "@/data/site";
import { t } from "@/lib/i18n";

const STARS = "★★★★★";

export function CustomerReviews() {
  return (
    <section
      id="customer-reviews"
      aria-labelledby="customer-reviews-title"
      className="container-page scroll-mt-24 py-14 lg:py-[76px]"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-gold text-[10.5px] font-semibold tracking-[0.22em] uppercase">
            {STARS} {t("testimonials.eyebrow", { count: customerReviews.length })}
          </p>
          <h2
            id="customer-reviews-title"
            className="font-serif text-[34px] leading-tight font-light lg:text-[42px]"
          >
            {t("testimonials.title")}
          </h2>
        </div>
        <a
          href={siteConfig.socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold hover:text-ink text-[11px] font-semibold tracking-[0.16em] uppercase"
        >
          {t("testimonials.more")} →
        </a>
      </div>
      <ul
        aria-label={t("testimonials.photos")}
        className="-mx-4 mb-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0"
      >
        {customerPhotos.map((src, index) => (
          <li
            key={src}
            className="bg-sand relative aspect-[9/16] w-[42%] shrink-0 snap-start overflow-hidden sm:w-[28%] lg:w-auto"
          >
            <Image
              src={src}
              alt={t("testimonials.photoAlt", { index: index + 1 })}
              fill
              sizes="(min-width: 1024px) 16vw, 42vw"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
        {customerReviews.map((review, index) => (
          <li
            key={index}
            className="bg-sand flex w-[78%] shrink-0 snap-start flex-col gap-3 p-6 sm:w-[46%] lg:w-auto lg:[&:nth-child(n+7)]:hidden"
          >
            <p className="text-gold text-[15px] tracking-[0.15em]" aria-label={t("testimonials.rating")}>
              {STARS}
            </p>
            <p className="text-[14px] leading-[1.7]">{review.text}</p>
            <p className="text-muted mt-auto text-[12px]">
              {review.name} · {t("testimonials.source")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
