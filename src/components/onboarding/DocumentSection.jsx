import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { compressImage } from "../../utils/compressImage";
const DOCUMENTS = [
  { key: "cnic_front", label: "CNIC Front" },
  { key: "cnic_back", label: "CNIC Back" },
  { key: "bar_license_front", label: "Bar License Front" },
  { key: "bar_license_back", label: "Bar License Back" },
];

const BUCKET_NAME = "lawyer-documents";

export default function DocumentsSection({
  documentFiles = {},
  form = {},
  handleDocumentChange,
}) {
  const [signedUrls, setSignedUrls] = useState({});

  const localObjectUrls = useMemo(() => {
    const urls = {};
    if (!documentFiles) return urls;

    Object.entries(documentFiles).forEach(([key, file]) => {
      if (file instanceof File) {
        urls[key] = URL.createObjectURL(file);
      }
    });

    return urls;
  }, [documentFiles]);

  useEffect(() => {
    return () => {
      Object.values(localObjectUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [localObjectUrls]);

  useEffect(() => {
    let active = true;

    async function loadSignedUrls() {
      if (!supabase?.storage || !form) return;

      const nextSigned = {};
      await Promise.all(
        DOCUMENTS.map(async (doc) => {
          const savedValue =
            form?.[`${doc.key}_path`] || form?.[`${doc.key}_url`] || form?.[doc.key];

          if (
            !savedValue ||
            typeof savedValue !== "string" ||
            savedValue.startsWith("http://") ||
            savedValue.startsWith("https://")
          ) {
            return;
          }

          const { data, error } = await supabase.storage
            .from(BUCKET_NAME)
            .createSignedUrl(savedValue, 300);

          if (!error && data?.signedUrl) {
            nextSigned[doc.key] = data.signedUrl;
          }
        })
      );

      if (active && Object.keys(nextSigned).length > 0) {
        setSignedUrls((prev) => ({ ...prev, ...nextSigned }));
      }
    }

    loadSignedUrls();

    return () => {
      active = false;
    };
  }, [form]);

  const getPreview = (docKey, selectedFile, savedValue) => {
    if (selectedFile instanceof File && localObjectUrls[docKey]) {
      return {
        url: localObjectUrls[docKey],
        isPdf: selectedFile.type === "application/pdf",
      };
    }

    if (!savedValue || typeof savedValue !== "string") {
      return null;
    }

    const isPdf = savedValue.toLowerCase().includes(".pdf");

    if (savedValue.startsWith("http://") || savedValue.startsWith("https://")) {
      return { url: savedValue, isPdf };
    }

    if (signedUrls[docKey]) {
      return { url: signedUrls[docKey], isPdf };
    }

    const { data } = supabase?.storage
      ? supabase.storage.from(BUCKET_NAME).getPublicUrl(savedValue)
      : { data: null };

    return data?.publicUrl ? { url: data.publicUrl, isPdf } : null;
  };

  return (
    <section className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col gap-1 border-b border-[#ece7dc] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
            4. Identity & Bar License Verification{" "}
            <span className="text-red-600">*</span>
          </h2>
          <p className="mt-1 text-xs text-[#5c6b73]">
            Upload clear copies of your CNIC and Bar Council License.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#b47b00]/30 bg-[#f7f4ed] px-3 py-1 text-[11px] font-semibold text-[#142129]">
          Confidential Verification Only
        </span>
      </div>

      {/* 2x2 Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        {DOCUMENTS.map((doc) => {
          const selectedFile = documentFiles?.[doc.key];
          const savedPath =
            form?.[`${doc.key}_path`] || form?.[`${doc.key}_url`] || form?.[doc.key];
          const preview = getPreview(doc.key, selectedFile, savedPath);
          const hasFile = Boolean(selectedFile || savedPath);

          return (
            <div
              key={doc.key}
              className={`rounded-2xl border p-4 transition-all ${hasFile
                  ? "border-[#0f766e]/40 bg-[#0f766e]/[0.04]"
                  : "border-[#e6dfd1] bg-[#faf8f3]"
                }`}
            >
              {/* Card Title + Status Pill Only */}
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`doc-upload-${doc.key}`}
                  className="text-sm font-bold text-[#142129]"
                >
                  {doc.label} <span className="text-red-600">*</span>
                </label>

                {hasFile ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0f766e] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    ✓ {selectedFile ? "Selected" : "Saved"}
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-[#142129]/15 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#5c6b73]">
                    Required
                  </span>
                )}
              </div>

              {/* Wide In-Card Preview with Change Button OR Upload Box */}
              {hasFile ? (
                <div className="relative mt-3 h-40 w-full overflow-hidden rounded-xl border border-[#0f766e]/25 bg-white">
                  {preview && !preview.isPdf ? (
                    <img
                      src={preview.url}
                      alt={doc.label}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#f7f4ed] text-sm font-bold text-[#142129]">
                      {preview?.isPdf ? "PDF Document" : "Document Saved"}
                    </div>
                  )}

                  <label
                    htmlFor={`doc-upload-${doc.key}`}
                    className="absolute bottom-2.5 right-2.5 cursor-pointer rounded-lg border border-[#142129]/15 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#142129] shadow-xs backdrop-blur-xs transition hover:border-[#0f766e] hover:bg-[#0f766e] hover:text-white"
                  >
                    Change
                  </label>
                </div>
              ) : (
                <label
                  htmlFor={`doc-upload-${doc.key}`}
                  className="mt-3 flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#142129]/20 bg-white/80 px-4 text-center transition hover:border-[#0f766e] hover:bg-white"
                >
                  <span className="text-xs font-bold text-[#0f766e]">
                    Click to Choose File
                  </span>
                  <span className="mt-1 text-[11px] text-[#6d7c85]">
                    JPG, PNG, WebP or PDF · Max 5 MB
                  </span>
                </label>
              )}

              <input
                id={`doc-upload-${doc.key}`}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  const compressedFile = await compressImage(file, 200);
                  handleDocumentChange(doc.key, compressedFile);
                }}
                className="sr-only"
              />

            </div>
          );
        })}
      </div>

      {/* Privacy Reassurance Footer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#142129]/10 bg-[#f7f4ed] px-4 py-3 text-xs text-[#142129]/80">
        <svg
          className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
        <p>
          Your CNIC and Bar License copies are stored securely and reviewed
          solely by our verification team. They are{" "}
          <span className="font-bold text-[#142129]">never displayed publicly</span>{" "}
          on your advocate profile.
        </p>
      </div>
    </section>
  );
}