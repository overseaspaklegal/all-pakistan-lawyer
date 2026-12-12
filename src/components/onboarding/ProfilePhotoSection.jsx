
export default function ProfilePhotoSection({
  imagePreview,
  handleImageChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 rounded-2xl bg-[#faf8f3] border border-[#e6dfd1]">
      <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#e9e3d5] border-2 border-[#0f766e] flex items-center justify-center shrink-0 shadow-xs">
        {imagePreview ? (
          <img
            src={imagePreview}
            alt="Advocate Preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xs font-semibold text-[#5c6b73] text-center px-2">
            No Photo
          </span>
        )}
      </div>

      <div className="flex-1 space-y-1.5">
        <label className="block text-sm font-bold text-[#142129]">
          Official Advocate Photograph{" "}
          <span className="text-red-600">*</span>
        </label>

        <p className="text-xs text-[#526069]">
          Upload a clear, formal headshot (in coat/tie or professional
          attire). JPG, PNG, or WebP up to 5 MB.
        </p>

        <div className="pt-1">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#142129] hover:bg-[#22343f] text-white text-xs font-semibold cursor-pointer transition">
            <span>
              {imagePreview ? "Change Photo" : "Upload Photo"}
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
