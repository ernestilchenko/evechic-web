import { routes } from "@/data/routes";
import { pageSeo } from "@/data/categorySeo";
import { buildListingMetadata, CatalogListing, SeoText } from "@/features/catalog";
import { t } from "@/lib/i18n";

export function generateMetadata({ searchParams }: PageProps<"/new">) {
  return buildListingMetadata({
    title: pageSeo.new.title,
    description: pageSeo.new.description,
    path: routes.newArrivals,
    searchParams,
  });
}

export default function NewArrivalsPage({ searchParams }: PageProps<"/new">) {
  return (
    <>
      <CatalogListing
        title={pageSeo.new.h1 ?? t("catalog.titles.new")}
        path={routes.newArrivals}
        breadcrumbs={[
          { label: t("catalog.breadcrumbs.home"), href: routes.home },
          { label: t("catalog.titles.new") },
        ]}
        searchParams={searchParams}
        baseQuery={{ new: true }}
      />
      <SeoText seo={pageSeo.new} />
    </>
  );
}
