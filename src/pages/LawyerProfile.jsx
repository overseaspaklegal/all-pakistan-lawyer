import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import COURTS from '../../public/jsonData/Courts.json';
import CATEGORIES from '../../public/jsonData/PracticeAreas.json';
import CITIES from '../../public/jsonData/JudicialCities.json';
import GENDERS from '../../public/jsonData/Genders.json';
import { getLawyerById } from '../services/lawyerService';
import { useSelector } from 'react-redux';

export default function LawyerProfilePage() {
  const { user } = useSelector(state => state.auth)
  
  const [lawyer, setLawyer] = useState()
  const params = useParams()
  const { id } = params
const isProfileOwner = Boolean(
  user?.id &&
  lawyer?.user_id &&
  user.id === lawyer.user_id
);
  const fetchLawyer = async () => {
    try {
      const data = await getLawyerById(id);
      setLawyer(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchLawyer();
    }
  }, [id]);

  const getLabel = (options = [], value) => {
    return options.find(item => item.value === value)?.label || value || '';
  };
  const displayName = lawyer?.full_name || lawyer?.display_name || 'Advocate';
  const isVerified =
    lawyer?.is_trusted === true

  if (!lawyer) {
    return (
      <div className="min-h-[60vh] bg-[#f7f4ed] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-[#142129]/10 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-[#142129]">Advocate Profile Not Found</h2>
          <p className="mt-2 text-sm text-[#142129]/70">
            This profile may be under verification or unavailable.
          </p>
          <Link
            to="/lawyers-directory"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d655e] transition"
          >
            Browse Verified Advocates
          </Link>
        </div>
      </div>
    );
  }

  const {
    name,
    avatar_url,
    court_type,
    gender,
    cities = [],
    categories = [],
    experience_years,
    experience_history,
    bar_association,
    education,
    languages = [],
    bio,
    chamber_address, 
    is_gold_member,
    apl_id,
  } = lawyer;
 const whatsapp_number = import.meta.env.VITE_WHATSAPP_NUMBER
 const consultation_fee = import.meta.env.VITE_CUNSULTATION_FEE
  const initials = (name || 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Format Pakistani WhatsApp number cleanly (e.g., 03001234567 -> 923001234567)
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

  const highlights = [
    {
      label: 'Experience',
      value: experience_years ? `${experience_years}+ Years` : 'Verified Practice',
    },
    {
      label: 'Court Standing',
      value: getLabel(COURTS, court_type) || 'Advocate',
    },
    {
      label: 'Bar License',
      value: 'Bar Verified',
    },
    {
      label: 'Jurisdictions',
      value:
        cities.length > 0
          ? `${cities.length} ${cities.length === 1 ? 'City' : 'Cities'}`
          : 'Pakistan',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f4ed] pb-16 pt-6 sm:pt-10 text-[#142129]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Owner Action */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 text-xs font-medium text-[#142129]/65 sm:text-sm">
            <Link to="/" className="hover:text-[#0f766e] transition">
              Home
            </Link>
            <span>/</span>
            <Link to="/lawyers-directory" className="hover:text-[#0f766e] transition">
              Lawyers Directory
            </Link>
            <span>/</span>
            <span className="truncate max-w-[180px] sm:max-w-xs font-semibold text-[#142129]">
              {name}
            </span>
          </nav>

          {isProfileOwner && (
            <Link
              to="/lawyer/onboarding"
              className="inline-flex items-center gap-2 rounded-xl border border-[#142129]/15 bg-white px-4 py-2 text-xs font-semibold text-[#142129] shadow-sm hover:border-[#0f766e] hover:text-[#0f766e] transition sm:text-sm"
            >
              <svg
                className="h-4 w-4 text-[#0f766e]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              Edit Profile
            </Link>
          )}
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT / MAIN COLUMN (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Hero Profile Card */}
            <section className="overflow-hidden rounded-2xl border border-[#142129]/12 bg-white shadow-[0_14px_36px_-14px_rgba(20,33,41,0.16)]">
              {/* Rich Executive Banner */}
              <div className="relative h-28 bg-gradient-to-r from-[#142129] via-[#172a34] to-[#0f766e] sm:h-36">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 85% 25%, #b47b00 0%, transparent 45%)',
                  }}
                />
              </div>

              <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                {/* Avatar Row */}
                <div className="-mt-14 flex items-end justify-between gap-4 sm:-mt-16">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-[#142129] shadow-lg ring-2 ring-[#b47b00]/50 sm:h-36 sm:w-36">
                    {avatar_url ? (
                      <img
                        src={avatar_url}
                        alt={name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-3xl font-extrabold tracking-wider text-[#f7f4ed]">
                        {initials}
                      </div>
                    )}
                  </div>
                </div>

                {/* Full-Width Name, Verified Badge, Court & Cities */}
                <div className="mt-4 w-full min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#142129] sm:text-3xl">
                      {name}
                    </h1>

                    {isVerified && (
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0f766e] px-3.5 py-1 text-xs font-bold text-white shadow-xs">
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Verified Advocate
                      </span>
                    )}

                    {is_gold_member && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#b47b00]/40 bg-[#b47b00]/15 px-3 py-1 text-xs font-bold text-[#8f6100]">
                        ★ Senior Featured
                      </span>
                    )}
                  </div>

                  {/* Distinct Court & Bar Association Line */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f766e] px-3 py-1.5 text-xs font-bold text-[#f7f4ed] sm:text-sm">
                      <svg
                        className="h-4 w-4 shrink-0 text-[#b47b00]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                        />
                      </svg>
                      {getLabel(COURTS, court_type)}
                    </span>

                    {bar_association && (
                      <span className="inline-flex items-center rounded-lg border border-[#142129]/15 bg-[#f7f4ed] px-3 py-1.5 text-xs font-bold text-[#142129] sm:text-sm">
                        {bar_association}
                      </span>
                    )}
                  </div>
                  {/* Crisp Practicing areas */}

                  {categories.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {categories.map((catSlug) => (
                        <span
                          key={catSlug}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#142129] bg-[#305064] px-3 py-1.5 text-xs font-semibold tracking-wide text-[#f7f4ed] shadow-2xs transition hover:border-[#0f766e] hover:bg-[#0f766e]"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b47b00]" />
                          {getLabel(CATEGORIES, catSlug)}
                        </span>
                      ))}
                    </div>
                  )}

                </div>

                {/* ELEVATED KEY HIGHLIGHTS CARDS */}
                <div className="mt-7 grid grid-cols-2 gap-3.5 rounded-2xl border border-[#142129]/10 bg-[#f7f4ed] p-3.5 sm:grid-cols-4 sm:gap-4 sm:p-4">
                  {highlights.map((item, idx) => (
                    <div
                      key={item.label}
                      className="group relative overflow-hidden rounded-xl border border-[#142129]/10 bg-white px-3.5 py-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0f766e]/40 hover:shadow-sm"
                    >
                      <span
                        className={`absolute inset-x-0 top-0 h-1 ${idx % 2 === 0 ? 'bg-[#0f766e]' : 'bg-[#b47b00]'
                          }`}
                      />
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#142129]/60">
                        {item.label}
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-[#142129] text-[11px]">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* About / Legal Biography */}
            <section className="rounded-2xl border border-[#142129]/10 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-base font-bold text-[#142129] sm:text-lg">
                Professional Overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#142129]/80 sm:text-[15px]">
                {bio ||
                  `Advocate ${name} represents clients across ${cities.map((c) => getLabel(CITIES, c)).join(', ') || 'Pakistan'
                  } with dedicated counsel in ${categories.map((cat) => getLabel(CATEGORIES, cat)).join(', ') ||
                  'civil and constitutional matters'
                  }.`}
              </p>
            </section>

            {/* Practice Cities */}
            <section className="rounded-2xl border border-[#142129]/10 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-base font-bold text-[#142129] sm:text-lg">
                Practice Cities
              </h2>
              {cities.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {cities.map((citySlug, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0f766e]/25 bg-[#0f766e]/10 px-3 py-1 text-xs font-bold text-[#0f766e]"
                    >
                      <svg
                        className="h-3.5 w-3.5 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      {getLabel(CITIES, citySlug)}
                    </span>
                  ))}

                </div>
              )}
            </section>

            {/* Credentials, Bar Council & Chambers Info */}
            <section className="rounded-2xl border border-[#142129]/10 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-base font-bold text-[#142129] sm:text-lg">
                Credentials & Chambers Details
              </h2>

              <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#142129]/55">
                    Bar Enrollment / License No.
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#142129]">
                    {isProfileOwner
                      ? lawyer.license_number || "Not provided"
                      : "Verified with Bar Council"}
                  </dd>
                </div>

                <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#142129]/55">
                    Primary Court Appearance
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-[#142129]">
                    {getLabel(COURTS, court_type) || 'High Court & Subordinate Courts'}
                  </dd>
                </div>

                {/* #EDUCATION */}

                {Array.isArray(education) && education.length > 0 && (
                  <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-4 sm:col-span-2">
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142129]/60">
                      <svg
                        className="h-4 w-4 text-[#b47b00]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path d="M12 14l9-5-9-5-9 5 9 5z" />
                        <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"
                        />
                      </svg>
                      <span>Legal Qualifications & Degrees</span>
                    </dt>

                    <dd className="mt-3 space-y-2.5">
                      {education.map((edu, index) => {
                        const degree = edu.degree || edu.title || edu.qualification;
                        const university = edu.university || edu.institution || edu.institute;
                        const year = edu.year || edu.passing_year || edu.passingYear;

                        return (
                          <div
                            key={`${degree}-${index}`}
                            className="flex flex-col justify-between gap-2 rounded-xl border border-[#142129]/10 bg-white px-4 py-3 shadow-2xs sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#142129]">
                                {degree}
                              </p>
                              {university && (
                                <p className="mt-0.5 text-xs font-medium text-[#142129]/70">
                                  {university}
                                </p>
                              )}
                            </div>

                            {year && (
                              <span className="inline-flex w-fit shrink-0 items-center rounded-lg border border-[#0f766e]/20 bg-[#0f766e]/10 px-2.5 py-1 text-xs font-bold text-[#0f766e]">
                                Year {year}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </dd>
                  </div>
                )}

                {/* #EXPERIENCE */}

                {Array.isArray(experience_history) && experience_history.length > 0 && (
                  <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-4 sm:col-span-2">
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142129]/60">
                      <svg
                        className="h-4 w-4 text-[#b47b00]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
                        />
                      </svg>
                      <span>Professional Experience</span>
                    </dt>

                    <dd className="mt-3 space-y-2.5">
                      {experience_history.map((exp, index) => {
                        const role = exp?.role;
                        const court = exp?.court;
                        const years = exp?.years;

                        return (
                          <div
                            key={`${role}-${index}`}
                            className="flex flex-col justify-between gap-2 rounded-xl border border-[#142129]/10 bg-white px-4 py-3 shadow-2xs sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              {role && (
                                <p className="text-sm font-bold text-[#142129]">
                                  {role}
                                </p>
                              )}

                              {court && (
                                <p className="mt-0.5 text-xs font-medium text-[#142129]/70">
                                  {court}
                                </p>
                              )}
                            </div>

                            {years && (
                              <span className="inline-flex w-fit shrink-0 items-center rounded-lg border border-[#0f766e]/20 bg-[#0f766e]/10 px-2.5 py-1 text-xs font-bold text-[#0f766e]">
                                {years} {Number(years) === 1 ? "Year" : "Years"}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </dd>
                  </div>
                )}
                {languages && (
                  <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-3.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#142129]/55">
                      Languages
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#142129]">

                      {Array.isArray(languages) && languages.length > 0
                        ? `  ${languages.join(', ')}`
                        : ''}
                    </dd>
                  </div>
                )}

                {gender && (
                  <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-3.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#142129]/55">
                      Gender
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-[#142129]">

                      {gender}
                    </dd>
                  </div>
                )}

                {chamber_address && (
                  <div className="rounded-xl border border-[#142129]/8 bg-[#f7f4ed]/50 p-3.5 sm:col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#142129]/55">
                      Chambers / Office Address
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#142129]">
                      {chamber_address}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          {/* RIGHT COLUMN: STICKY WHATSAPP CONSULTATION CARD (4 cols) */}
          <aside className="lg:sticky lg:top-6 lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-[#142129]/12 bg-white shadow-[0_14px_34px_-12px_rgba(20,33,41,0.16)]">
              {/* Top Gold-Accented Header */}
              <div className="border-b border-[#142129]/10 bg-[#142129] px-5 py-4 text-[#f7f4ed]">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b47b00]">
                  Direct Legal Consultation
                </p>
                <h3 className="mt-0.5 text-base font-bold">
                  Connect on WhatsApp
                </h3>
              </div>

              <div className="p-5 sm:p-6">
                {/* Fee Breakdown Box */}
                <div className="rounded-xl border border-[#b47b00]/30 bg-[#f7f4ed] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#142129]/70">
                      Initial Consultation
                    </span>
                    <span className="text-lg font-extrabold text-[#142129]">
                      PKR {Number(consultation_fee).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#142129]/75">
                    Pay <span className="font-bold text-[#142129]">PKR {Number(consultation_fee).toLocaleString()}</span> initial consultation fee to discuss your case directly on WhatsApp.
                  </p>
                </div>

                {/* Primary WhatsApp CTA */}
                {whatsappLink ? (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#0f766e] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#0c625b] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/40 transition"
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
                ) : (
                  <button
                    type="button"
                    disabled
                    className="mt-4 w-full rounded-xl bg-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
                  >
                    WhatsApp Contact Unavailable
                  </button>
                )}

                {/* Small Note Underneath Button */}
                <p className="mt-2.5 text-center text-[11px] leading-normal text-[#142129]/60">
                  Pay <span className="font-semibold text-[#142129]">PKR 1,000</span> via JazzCash / EasyPaisa / Bank Transfer upon chat confirmation • Confidential & direct with Advocate {name.split(' ')[0]}
                </p>

                {/* Trust Signals List */}
                <div className="mt-5 space-y-2.5 border-t border-[#142129]/10 pt-4 text-xs text-[#142129]/75">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0f766e]/10 text-[#0f766e] font-bold">
                      ✓
                    </span>
                    <span>Bar Council enrollment verified</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0f766e]/10 text-[#0f766e] font-bold">
                      ✓
                    </span>
                    <span>100% confidential client-advocate inquiry</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#b47b00]/15 text-[#b47b00] font-bold">
                      ✓
                    </span>
                    <span>Direct response — no middleman fees</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}