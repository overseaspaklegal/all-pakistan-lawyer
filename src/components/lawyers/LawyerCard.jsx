import React from 'react';
import { Link } from 'react-router-dom';

const LawyerCard = ({ lawyer }) => {
  const {
    id,
    name,
    court_type,
    category,
    city,
    is_gold_member,
    is_trusted,
    avatar_url,
    apl_id,
  } = lawyer;
  const consultation_fee = import.meta.env.VITE_CUNSULTATION_FEE
  const whatsapp_number = import.meta.env.VITE_WHATSAPP_NUMBER

  const cleanPhone = (whatsapp_number || '').replace(/\D/g, '');
  const formattedWaNumber = cleanPhone.startsWith('0')
    ? `92${cleanPhone.slice(1)}`
    : cleanPhone;

  const waMessage = encodeURIComponent(
    `Assalam-o-Alaikum Advocate ${name}, I found your profile on the Legal Directory and would like to book a WhatsApp consultation. \n ${apl_id}`
  );
  const whatsappLink = formattedWaNumber
    ? `https://wa.me/${formattedWaNumber}?text=${waMessage}`
    : null;

  return (
    <div className="bg-white border border-ink/10 rounded-xl p-5 shadow-soft hover:border-teal/40 transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

      {/* Left: Photo & Status Badges */}
      <div className="relative w-full md:w-44 h-44 flex-shrink-0 rounded-lg overflow-hidden bg-paper border border-ink/10">
        <img
          src={avatar_url || 'https://via.placeholder.com/200x200?text=Advocate'}
          alt={name}
          className="w-full h-full object-cover object-top"
          loading="lazy"
        />

        {/* Top-Left Gold Member Badge (Brand Gold) */}
        {is_gold_member && (
          <span className="absolute top-2 left-2 bg-gold text-ink text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded shadow-sm">
            GOLD MEMBER
          </span>
        )}

        {/* Bottom-Left Trust Badge (Brand Teal) */}
        {is_trusted && (
          <span className="absolute bottom-2 left-2 bg-teal text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded flex items-center gap-1 shadow-sm">
            <span>✓</span> TRUST
          </span>
        )}
      </div>

      {/* Center: Advocate Details */}
      <div className="flex-1 space-y-2">
        <h2 className="font-display text-2xl font-bold text-ink leading-snug">
          {name}
        </h2>

        <div>
          <p className="text-base font-bold text-teal underline decoration-teal/60 underline-offset-4">
            {court_type} Adocate
          </p>
          <p className="text-base font-semibold text-ink/85 mt-1">
            {category}
          </p>
        </div>

        {/* City with Courthouse Icon */}
        <div className="pt-2 flex items-center gap-2 text-ink font-bold text-base">
          <svg
            className="w-4 h-4 text-gold flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2L2 7v2h20V7L12 2zm-7 9v7H3v2h18v-2h-2v-7h-2v7h-3v-7h-4v7H7v-7H5z" />
          </svg>
          <span>{city}</span>
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div className="w-full md:w-52 flex flex-col items-center justify-center gap-2.5 border-t md:border-t-0 pt-4 md:pt-0 border-ink/10">
        <span className="text-xs font-extrabold uppercase tracking-wider text-ink/70">
          CONTACT NOW
        </span>

        {/* View Profile Button (Brand Teal Outline) */}
        <Link
          to={`/lawyer/profile/${id}`}
          className="w-full py-2 px-4 text-center text-sm font-semibold text-teal border border-teal rounded-lg hover:bg-teal hover:text-white transition-colors duration-150"
        >
          View Profile
        </Link>

        {/* Chat on WhatsApp Button (Brand Teal Solid) */}
        {whatsappLink ? (
          <div >
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0 flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#0f766e] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0c625b] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/40 transition"
            >
              <svg
                className="h-5 w-5 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M20.52 3.48A11.86 11.86 0 0012.07 0C5.49 0 .16 5.33.16 11.91c0 2.1.55 4.15 1.59 5.96L0 24l6.33-1.66a11.87 11.87 0 005.74 1.46h.01c6.58 0 11.91-5.33 11.91-11.91 0-3.18-1.24-6.17-3.47-8.41zM12.08 21.8h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.86 9.86 0 01-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 012.89 7c0 5.46-4.44 9.89-9.87 9.89zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
              </svg>
              <span>WhatsApp Now</span>
            </a>
            <p className="text-center text-[10px] font-medium text-[#142129]/75">
              Direct Advocate Consultation: <span className="font-bold text-[#0f766e]">PKR {consultation_fee}</span>
            </p>
          </div>
        ) : (
          <button
            type="button"
            disabled
            className="mt-4 w-full rounded-xl bg-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
          >
            WhatsApp Contact Unavailable
          </button>
        )}
      </div>
    </div>
  );
};

export default LawyerCard;