import Link from "next/link";

import type { CategorySeo } from "@/data/categorySeo";

export function SeoText({ seo }: { seo: CategorySeo }) {
  return (
    <section aria-labelledby="category-text-title" className="container-page pb-16 lg:pb-[84px]">
      <div className="border-line flex max-w-3xl flex-col gap-4 border-t pt-10">
        <h2
          id="category-text-title"
          className="font-serif text-[28px] leading-tight font-light lg:text-[34px]"
        >
          {seo.heading}
        </h2>
        {seo.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="text-muted text-[14px] leading-[1.8]">
            {paragraph}
          </p>
        ))}
        {seo.links?.length ? (
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[12.5px]">
            {seo.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ink underline underline-offset-2">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
