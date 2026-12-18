import Link from "next/link";
import { notFound } from "next/navigation";

import { categorySeo, type CategorySeo } from "@/data/categorySeo";
import { routes } from "@/data/routes";
import { t } from "@/lib/i18n";

import { getCategories } from "../../services/catalogService";
import type { ListingSearchParams } from "../../types";
import { findCategory } from "../../utils/flattenCategories";

import { CatalogListing } from "./CatalogListing";

type CategoryCatalogProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function CategoryCatalog({ params, searchParams }: CategoryCatalogProps) {
  const { category: slug } = await params;
  const category = findCategory(await getCategories(), slug);
  if (!category) notFound();

  const seo = categorySeo[category.slug];
  return (
    <>
      <CatalogListing
        title={category.name}
        path={routes.category(category.slug)}
        breadcrumbs={[
          { label: t("catalog.breadcrumbs.home"), href: routes.home },
          { label: t("catalog.breadcrumbs.catalog"), href: routes.catalog },
          { label: category.name },
        ]}
        searchParams={searchParams}
        baseQuery={{ category: category.slug }}
        categoryMode="link"
        activeCategory={category.slug}
      />
      {seo ? <CategoryText seo={seo} /> : null}
    </>
  );
}

function CategoryText({ seo }: { seo: CategorySeo }) {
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
