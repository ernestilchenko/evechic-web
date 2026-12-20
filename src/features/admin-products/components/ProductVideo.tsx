"use client";

import { useRef, useState } from "react";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AdminButton, Panel } from "@/features/admin";
import { t } from "@/lib/i18n";

import { useProductVideo } from "../hooks/useProductMedia";
import type { Product } from "../types";

const ACCEPT = "video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v";

export function ProductVideo({ product }: { product: Product }) {
  const { upload, remove } = useProductVideo(product.id);
  const inputRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState(false);

  return (
    <Panel title={t("adminProducts.video.title")} titleId="product-video">
      <div className="flex flex-col gap-3">
        {product.video ? (
          <video
            key={product.video}
            src={product.video}
            controls
            muted
            playsInline
            className="bg-admin-bg aspect-[3/4] w-full max-w-[240px] object-cover"
          />
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <AdminButton
            variant="outline"
            disabled={upload.isPending}
            onClick={() => inputRef.current?.click()}
          >
            {upload.isPending
              ? t("adminProducts.video.uploading")
              : product.video
                ? t("adminProducts.video.replace")
                : t("adminProducts.video.choose")}
          </AdminButton>
          {product.video ? (
            <AdminButton variant="danger" disabled={remove.isPending} onClick={() => setConfirm(true)}>
              {t("adminProducts.video.delete")}
            </AdminButton>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          aria-label={t("adminProducts.video.choose")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload.mutate(file);
            event.target.value = "";
          }}
        />
        <p className="text-placeholder text-[11px]">{t("adminProducts.video.hint")}</p>
      </div>
      <ConfirmDialog
        open={confirm}
        tone="danger"
        title={t("adminProducts.video.confirmTitle")}
        message=""
        confirmLabel={t("adminProducts.video.delete")}
        cancelLabel={t("adminProducts.cancel")}
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSettled: () => setConfirm(false) })}
        onCancel={() => setConfirm(false)}
      />
    </Panel>
  );
}
