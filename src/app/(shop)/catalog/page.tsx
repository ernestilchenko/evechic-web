import { routes } from "@/data/routes";
import { pageSeo } from "@/data/categorySeo";
import { buildListingMetadata, CatalogListing, SeoText } from "@/features/catalog";
import { t } from "@/lib/i18n";

export function generateMetadata({ searchParams }: PageProps<"/catalog">) {
  return buildListingMetadata({
    title: pageSeo.catalog.title,
    description: pageSeo.catalog.description,
    path: routes.catalog,
    searchParams,
  });
}

export default function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  return (
    <>
      <CatalogListing
        title={pageSeo.catalog.h1 ?? t("catalog.titles.all")}
        path={routes.catalog}
        breadcrumbs={[
          { label: t("catalog.breadcrumbs.home"), href: routes.home },
          { label: t("catalog.breadcrumbs.catalog") },
        ]}
        searchParams={searchParams}
      />
      <SeoText seo={pageSeo.catalog} />
    </>
  );
}
