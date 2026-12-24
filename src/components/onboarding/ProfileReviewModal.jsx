const ANDROID_APP_URL = import.meta.env.VITE_ANDROID_APP_URL;

export default function ProfileReviewModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142129]/60 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#b47b00]/40 bg-white shadow-2xl">
        {/* Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#142129] via-[#0f766e] to-[#b47b00]" />

        {/* Close Cross Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close confirmation"
          className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-[#142129]/60 transition hover:bg-[#f7f4ed] hover:text-[#142129] cursor-pointer"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="p-6 text-center sm:p-7">
          {/* Verification Badge Icon */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0f766e]/10 text-[#0f766e] ring-2 ring-[#b47b00]/35">
            <svg
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <span className="mt-4 inline-block rounded-full border border-[#b47b00]/30 bg-[#f7f4ed] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#b47b00]">
            Application Under Review
          </span>

          <h3
            id="profile-review-modal-title"
            className="mt-2.5 text-lg font-extrabold text-[#142129]"
          >
            Profile Request Received
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-[#4a5a64] sm:text-sm">
            Thank you for submitting your credentials. Your advocate profile is
            currently under review and{" "}
            <span className="font-semibold text-[#142129]">
              will go live immediately after approval.
            </span>
          </p>

          {/* Mobile App Lead Notification Box */}
          <div className="mt-4 rounded-xl border border-[#0f766e]/20 bg-[#f7f4ed] p-3.5 text-left">
            <p className="text-xs font-bold text-[#142129]">
              Receive Leads via Mobile App
            </p>
            {/* <p className="mt-1 text-xs leading-relaxed text-[#4a5a64]">
  Meanwhile, you can{" "}
  {ANDROID_APP_URL ? (
    <a
      href={ANDROID_APP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-[#0f766e] underline underline-offset-2 hover:text-[#0b5d57]"
    >
      download the app
    </a>
  ) : (
    <span className="font-semibold text-[#142129]">download the app</span>
  )}{" "}
  to receive leads—or find the app link at the bottom of the page.
</p> */}
          </div>

          <p className="mt-4 text-xs font-medium text-[#0f766e]">
            Thank you for your patience.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-xl bg-[#0f766e] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-[#0b5d57] cursor-pointer"
          >
            Continue to Profile
          </button>
        </div>
      </div>
    </div>
  );
}