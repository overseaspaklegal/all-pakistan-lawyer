
export default function DocumentsSection({
  documentFiles,
  form,
  handleDocumentChange,
}) {
  return (
    <section className="space-y-5">
      <div className="border-b border-[#ece7dc] pb-2">
        <h2 className="text-base font-bold uppercase tracking-wider text-[#0f766e]">
          4. Identity & Bar License Verification
        </h2>

        <p className="text-xs text-[#5c6b73] mt-1">
          Upload clear copies of your CNIC and Bar Council License.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {[
          { key: "cnic_front", label: "CNIC Front" },
          { key: "cnic_back", label: "CNIC Back" },
          { key: "bar_license_front", label: "Bar License Front" },
          { key: "bar_license_back", label: "Bar License Back" },
        ].map((doc) => (
          <div
            key={doc.key}
            className="p-5 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1]"
          >
            <label className="block text-sm font-bold mb-2">
              {doc.label} <span className="text-red-600">*</span>
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) =>
                handleDocumentChange(doc.key, e.target.files?.[0])
              }
              className="w-full text-xs cursor-pointer"
            />

            <p className="text-xs text-[#0f766e] mt-2">
              {documentFiles[doc.key]?.name ||
                (form[`${doc.key}_path`]
                  ? "Previously uploaded document saved"
                  : "No document selected")}
            </p>

            <p className="text-xs text-[#6d7c85] mt-1">
              JPG, PNG, WebP or PDF · Maximum 5 MB
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
