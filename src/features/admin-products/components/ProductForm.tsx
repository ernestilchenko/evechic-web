"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Select } from "@/components/ui/Select";
import { AdminButton, Checkbox, Field, getFieldErrors, Panel, TextArea, TextInput } from "@/features/admin";
import { routes } from "@/data/routes";
import { t } from "@/lib/i18n";

import { useCategoriesOptions, useProducts, useSaveProduct } from "../hooks/useProducts";
import type { Product, ProductStatus, ProductWrite } from "../types";
import { CategorySelect } from "./CategorySelect";

type FormState = {
  name: string;
  search_title: string;
  sku: string;
  slug: string;
  category: string;
  price: string;
  old_price: string;
  description: string;
  composition_care: string;
  size_chart: string;
  status: ProductStatus;
  shipped_by_supplier: boolean;
  pairs_with: number[];
};

function initialState(product: Product | null): FormState {
  return {
    name: product?.name ?? "",
    search_title: product?.search_title ?? "",
    sku: product?.sku ?? "",
    slug: product?.slug ?? "",
    category: product ? String(product.category) : "",
    price: product?.price ?? "",
    old_price: product?.old_price ?? "",
    description: product?.description ?? "",
    composition_care: product?.composition_care ?? "",
    size_chart: product?.size_chart ?? "",
    status: product?.status ?? "draft",
    shipped_by_supplier: product?.shipped_by_supplier ?? false,
    pairs_with: product?.pairs_with ?? [],
  };
}

function PairsPicker({
  productId,
  value,
  onChange,
}: {
  productId: number;
  value: number[];
  onChange: (value: number[]) => void;
}) {
  const { data } = useProducts({ tab: "published", q: "", category: null, page: 1 });
  const options = (data?.data.items ?? []).filter((item) => item.id !== productId);
  const toggle = (id: number, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((item) => item !== id));

  return (
    <fieldset className="flex flex-col gap-2 sm:col-span-2">
      <legend className="text-muted mb-1 text-[11.5px]">{t("adminProducts.form.pairsWith")}</legend>
      <p className="text-muted text-[11.5px]">{t("adminProducts.form.pairsWithHint")}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((item) => (
          <Checkbox
            key={item.id}
            label={item.name}
            checked={value.includes(item.id)}
            onChange={(event) => toggle(item.id, event.target.checked)}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function ProductForm({ product }: { product: Product | null }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => initialState(product));
  const { data: categories = [] } = useCategoriesOptions();
  const mutation = useSaveProduct(product?.id ?? null);
  const errors = getFieldErrors(mutation.error);
  const set = (patch: Partial<FormState>) => setForm((state) => ({ ...state, ...patch }));

  return (
    <Panel title={t("adminProducts.form.main")} titleId="product-main">
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const body: ProductWrite = {
            name: form.name.trim(),
            search_title: form.search_title.trim(),
            sku: form.sku.trim(),
            category: Number(form.category),
            price: form.price,
            old_price: form.old_price ? form.old_price : null,
            description: form.description,
            composition_care: form.composition_care,
            size_chart: form.size_chart,
            shipped_by_supplier: form.shipped_by_supplier,
            pairs_with: form.pairs_with,
            ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
            ...(product ? {} : { status: form.status }),
          };
          mutation.mutate(body, {
            onSuccess: (saved) => {
              if (!product) router.replace(routes.admin.product(saved.id));
            },
          });
        }}
      >
        <Field label={t("adminProducts.form.name")} error={errors.name} className="sm:col-span-2">
          {(props) => (
            <TextInput
              {...props}
              required
              maxLength={200}
              value={form.name}
              onChange={(event) => set({ name: event.target.value })}
            />
          )}
        </Field>
        <Field label={t("adminProducts.form.sku")} error={errors.sku}>
          {(props) => (
            <TextInput
              {...props}
              required
              maxLength={40}
              value={form.sku}
              onChange={(event) => set({ sku: event.target.value })}
            />
          )}
        </Field>
        <Field
          label={t("adminProducts.form.slug")}
          hint={t("adminProducts.form.slugHint")}
          error={errors.slug}
        >
          {(props) => (
            <TextInput
              {...props}
              maxLength={220}
              value={form.slug}
              onChange={(event) => set({ slug: event.target.value })}
            />
          )}
        </Field>
        <Field label={t("adminProducts.form.category")} error={errors.category}>
          {(props) => (
            <CategorySelect
              {...props}
              required
              categories={categories}
              emptyLabel={t("adminProducts.form.chooseCategory")}
              value={form.category}
              onChange={(event) => set({ category: event.target.value })}
            />
          )}
        </Field>
        {!product ? (
          <Field label={t("adminProducts.form.status")} hint={t("adminProducts.form.statusHint")}>
            {(props) => (
              <Select
                {...props}
                value={form.status}
                onChange={(event) => set({ status: event.target.value as ProductStatus })}
              >
                <option value="draft">{t("adminProducts.chip.draft")}</option>
                <option value="archived">{t("adminProducts.chip.archived")}</option>
              </Select>
            )}
          </Field>
        ) : (
          <div />
        )}
        <Field label={t("adminProducts.form.price")} error={errors.price}>
          {(props) => (
            <TextInput
              {...props}
              required
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={form.price}
              onChange={(event) => set({ price: event.target.value })}
            />
          )}
        </Field>
        <Field
          label={t("adminProducts.form.oldPrice")}
          hint={t("adminProducts.form.oldPriceHint")}
          error={errors.old_price}
        >
          {(props) => (
            <TextInput
              {...props}
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={form.old_price}
              onChange={(event) => set({ old_price: event.target.value })}
            />
          )}
        </Field>
        <Field
          label={t("adminProducts.form.searchTitle")}
          hint={t("adminProducts.form.searchTitleHint")}
          error={errors.search_title}
          className="sm:col-span-2"
        >
          {(props) => (
            <TextInput
              {...props}
              maxLength={150}
              value={form.search_title}
              onChange={(event) => set({ search_title: event.target.value })}
            />
          )}
        </Field>
        <Field
          label={t("adminProducts.form.description")}
          error={errors.description}
          className="sm:col-span-2"
        >
          {(props) => (
            <TextArea
              {...props}
              rows={6}
              value={form.description}
              onChange={(event) => set({ description: event.target.value })}
            />
          )}
        </Field>
        <Field
          label={t("adminProducts.form.composition")}
          error={errors.composition_care}
          className="sm:col-span-2"
        >
          {(props) => (
            <TextArea
              {...props}
              rows={4}
              value={form.composition_care}
              onChange={(event) => set({ composition_care: event.target.value })}
            />
          )}
        </Field>
        <Field
          label={t("adminProducts.form.sizeChart")}
          hint={t("adminProducts.form.sizeChartHint")}
          error={errors.size_chart}
          className="sm:col-span-2"
        >
          {(props) => (
            <TextArea
              {...props}
              rows={5}
              placeholder={t("adminProducts.form.sizeChartPlaceholder")}
              value={form.size_chart}
              onChange={(event) => set({ size_chart: event.target.value })}
            />
          )}
        </Field>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Checkbox
            label={t("adminProducts.form.shippedBySupplier")}
            checked={form.shipped_by_supplier}
            onChange={(event) => set({ shipped_by_supplier: event.target.checked })}
          />
          <p className="text-muted text-[11.5px]">{t("adminProducts.form.shippedBySupplierHint")}</p>
        </div>
        {product ? (
          <PairsPicker
            productId={product.id}
            value={form.pairs_with}
            onChange={(pairs_with) => set({ pairs_with })}
          />
        ) : null}
        <div className="sm:col-span-2">
          <AdminButton type="submit" disabled={mutation.isPending}>
            {mutation.isPending
              ? t("adminProducts.saving")
              : product
                ? t("adminProducts.save")
                : t("adminProducts.form.createSubmit")}
          </AdminButton>
        </div>
      </form>
    </Panel>
  );
}
