import React from 'react';
import { Link } from 'react-router-dom';

const LawyerCard = ({ lawyer }) => {
  const {
    id,
    name,
    court_type,
    category,
    city,
    whatsapp_number,
    is_gold_member,
    is_trusted,
    avatar_url,
  } = lawyer;
  const formatWhatsAppUrl = (number) => {
    if (!number) return '#';
    const cleaned = number.replace(/\D/g, '');
    const message = encodeURIComponent(
      `Assalam-o-Alaikum ${name}, I found your profile on the Lawyers Directory and would like legal consultation.`
    );
    return `https://wa.me/${cleaned}?text=${message}`;
  };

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
            {court_type} Lawyer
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
        {whatsapp_number && (
          <a
            href={formatWhatsAppUrl(whatsapp_number)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-4 text-center text-sm font-semibold text-white bg-teal hover:bg-ink rounded-lg flex items-center justify-center gap-2 transition-colors duration-150 shadow-sm"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
            </svg>
            <span>Chat on WhatsApp</span>
          </a>
        )}
      </div>
    </div>
  );
};

export default LawyerCard;