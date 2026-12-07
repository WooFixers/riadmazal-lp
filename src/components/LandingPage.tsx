"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackEvent } from "@/lib/gtm";
import {
  LOCALES,
  LOCALE_LABELS,
  type Dictionary,
  type Locale,
} from "@/locales";

type DateOption = "dec30" | "dec31";

interface LandingPageProps {
  dict: Dictionary;
  locale: Locale;
}

const WHATSAPP_URL =
  "https://wa.me/212661148783?text=Hello%20Riad%20Mazal%2C%20I%20would%20like%20to%20inquire%20about%20the%20New%20Year%27s%20Eve%20stay.";

export function LandingPage({ dict, locale }: LandingPageProps) {
  const privatizationOption = dict.quote.fields.privatizationOption;
  const [selectedDate, setSelectedDate] = useState<DateOption>("dec30");
  const [selectedRooms, setSelectedRooms] = useState<string[]>([
    dict.rooms.items[0]?.name ?? "Suite Beldi",
  ]);
  const [roomsDropdownOpen, setRoomsDropdownOpen] = useState(false);
  const roomsDropdownRef = useRef<HTMLDivElement>(null);
  const [guests, setGuests] = useState<string>("2");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        roomsDropdownRef.current &&
        !roomsDropdownRef.current.contains(event.target as Node)
      ) {
        setRoomsDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRoomsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleRoomSelection = (option: string) => {
    setSubmitError(null);
    if (option === privatizationOption) {
      setSelectedRooms((prev) =>
        prev.includes(privatizationOption) ? [] : [privatizationOption]
      );
      return;
    }

    setSelectedRooms((prev) => {
      const withoutPrivatization = prev.filter(
        (item) => item !== privatizationOption
      );
      return withoutPrivatization.includes(option)
        ? withoutPrivatization.filter((item) => item !== option)
        : [...withoutPrivatization, option];
    });
  };

  const scrollToQuote = (
    presetRoom?: string,
    date?: DateOption,
    source?: string
  ) => {
    if (presetRoom) {
      if (presetRoom === privatizationOption) {
        setSelectedRooms([privatizationOption]);
        setGuests("12");
      } else {
        setSelectedRooms((prev) => {
          const withoutPrivatization = prev.filter(
            (item) => item !== privatizationOption
          );
          return withoutPrivatization.includes(presetRoom)
            ? withoutPrivatization
            : [...withoutPrivatization, presetRoom];
        });
      }
      trackEvent("select_room_option", {
        room: presetRoom,
        locale,
        source: source ?? "room_card",
      });
    } else if (source) {
      trackEvent("cta_click", {
        source,
        locale,
      });
    }
    if (date) {
      setSelectedDate(date);
    }
    const el = document.getElementById("quote");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRooms.length === 0) {
      setSubmitError(dict.quote.fields.roomsRequiredError);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          checkIn: selectedDate,
          selectedRooms,
          guests: Number(guests) || 1,
          fullName,
          email,
          phone,
          notes,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          data?.error || "Unable to send your inquiry right now."
        );
      }

      trackEvent("generate_lead", {
        locale,
        check_in_date: selectedDate,
        selected_rooms: selectedRooms.join(", "),
        guests: Number(guests) || 1,
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to send your inquiry right now."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ee] text-[#16221b]">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-[#faf8f4]/95 backdrop-blur-md border-b border-[#e4ddd0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href={locale === "en" ? "/" : `/${locale}`}
            className="flex items-center gap-3 shrink-0"
          >
            <img
              src="/images/riad-mazal-logo.png"
              alt={dict.brand.name}
              className="h-10 w-auto object-contain brightness-0 opacity-90"
            />
            <span className="hidden sm:flex flex-col leading-tight border-l border-[#dfd8ca] pl-3">
              <span className="font-serif text-base font-medium text-[#16221b]">
                {dict.brand.name}
              </span>
              <span className="text-[11px] text-[#6d746e] tracking-wide">
                {dict.brand.location}
              </span>
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#4a544d]">
            <a
              href="#the-stay"
              className="hover:text-[#112e1f] transition-colors"
            >
              {dict.nav.stay}
            </a>
            <a
              href="#room-options"
              className="hover:text-[#112e1f] transition-colors"
            >
              {dict.nav.rooms}
            </a>
            <a
              href="#private-riad"
              className="hover:text-[#112e1f] transition-colors"
            >
              {dict.nav.privateRiad}
            </a>
            <a href="#faqs" className="hover:text-[#112e1f] transition-colors">
              {dict.nav.faqs}
            </a>
          </nav>

          {/* Right actions: Language Switcher + CTA */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center rounded-sm border border-[#dfd8ca] bg-[#f4efe5] p-0.5 text-[11px] font-medium"
              aria-label="Language selector"
            >
              {LOCALES.map((loc) => {
                const active = loc === locale;
                const href = loc === "en" ? "/" : `/${loc}`;
                return (
                  <Link
                    key={loc}
                    href={href}
                    className={`px-2 py-1 rounded-xs transition-colors ${
                      active
                        ? "bg-[#112e1f] text-[#f7f4ee]"
                        : "text-[#5a635d] hover:text-[#112e1f]"
                    }`}
                  >
                    {LOCALE_LABELS[loc]}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToQuote(undefined, undefined, "header")}
              className="hidden sm:inline-flex items-center gap-2 bg-[#112e1f] hover:bg-[#19402b] text-[#f7f4ee] text-xs font-medium px-4 py-2.5 rounded-sm transition-colors cursor-pointer"
            >
              <span>{dict.nav.requestQuote}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Hero */}
        <section className="relative bg-[#0b1c13] text-[#f7f4ee] overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-90"
            style={{ backgroundImage: "url('/images/hero-piscine.jpg')" }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0b1f15]/90 via-[#0b1f15]/55 to-[#0b1f15]/20"
            aria-hidden="true"
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 sm:pt-28 sm:pb-20">
            <div className="max-w-2xl">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#c9a45a] font-medium mb-6">
                {dict.hero.eyebrow}
              </p>

              <h1 className="font-serif text-5xl sm:text-6xl md:text-[4.25rem] leading-[1.03] tracking-tight font-normal mb-6">
                <span className="block text-[#f7f4ee]">
                  {dict.hero.titleLine1}
                </span>
                <span className="block italic text-[#c9a45a]">
                  {dict.hero.titleLine2Italic}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#d7dfd9] leading-relaxed max-w-lg mb-7">
                {dict.hero.subtitle}
              </p>

              <p className="text-xs sm:text-sm text-[#e4dfd3] mb-8 tracking-wide">
                {dict.hero.dateSummary}
              </p>

              <div className="flex flex-col items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToQuote(undefined, undefined, "hero")}
                  className="inline-flex items-center gap-2.5 bg-[#c9a45a] hover:bg-[#b89146] text-[#112e1f] font-medium text-sm px-6 py-3.5 rounded-sm transition-colors cursor-pointer"
                >
                  <span>{dict.hero.cta}</span>
                  <span aria-hidden="true">→</span>
                </button>

                <p className="text-xs text-[#b8c4bc]">
                  <span className="text-[#c9a45a] mr-1.5" aria-hidden="true">
                    ✓
                  </span>
                  {dict.hero.noPayment}
                </p>
              </div>
            </div>

            {/* Bottom bar inside hero */}
            <div className="mt-16 pt-6 flex items-center justify-between">
              <a
                href="#the-stay"
                aria-label="Scroll to package overview"
                className="w-9 h-9 border border-white/20 bg-white/5 hover:bg-white/10 flex items-center justify-center rounded-xs text-sm text-[#d7dfd9] transition-colors"
              >
                ↓
              </a>

              <a
                href="#gallery"
                className="inline-flex items-center gap-2 text-xs text-[#d7dfd9] border border-white/15 bg-[#0d2418]/75 hover:bg-[#0d2418] px-3.5 py-2 rounded-xs transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#c9a45a]" />
                <span>{dict.hero.courtyardLabel}</span>
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: A Thoughtful Welcome */}
        <section id="the-stay" className="bg-[#f7f4ee] py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-end mb-12">
              <div className="md:col-span-6">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#9c6a44] font-semibold mb-3">
                  {dict.welcome.eyebrow}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.1] text-[#16221b]">
                  {dict.welcome.heading}
                </h2>
              </div>
              <div className="md:col-span-6 md:pl-8">
                <p className="text-sm sm:text-base text-[#5a635d] leading-relaxed">
                  {dict.welcome.description}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {dict.welcome.cards.map((card, idx) => (
                <div
                  key={card.title}
                  className="bg-[#faf8f4] border border-[#e5dfd2] rounded-sm p-6 flex flex-col justify-between min-h-[168px] hover:border-[#cfc6b4] transition-colors"
                >
                  <div>
                    <span className="block font-serif text-sm text-[#9c6a44] mb-4">
                      0{idx + 1}
                    </span>
                    <h3 className="font-serif text-xl text-[#16221b] leading-snug mb-2">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#6d746e] leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>
                  <div className="mt-5 flex justify-end text-sm text-[#c9a45a]">
                    ✓
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-6 border-t border-[#e5dfd2] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm">
              <p className="text-[#5a635d]">{dict.welcome.bottomTagline}</p>
              <button
                type="button"
                onClick={() => scrollToQuote()}
                className="inline-flex items-center gap-2 font-medium text-[#112e1f] hover:text-[#9c6a44] transition-colors cursor-pointer"
              >
                <span>{dict.welcome.bottomCta}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 3: The Three-Night Experience */}
        <section className="bg-[#eae2d3] py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#9c6a44] font-semibold mb-3">
                {dict.experience.eyebrow}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.1] text-[#16221b] mb-5">
                {dict.experience.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#525a54] leading-relaxed mb-7">
                {dict.experience.description}
              </p>

              <div className="flex flex-wrap gap-3 mb-7">
                {dict.experience.dates.map((d) => {
                  const isActive = selectedDate === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDate(d.id)}
                      className={`px-4 py-2.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#faf8f4] border-[#112e1f] text-[#112e1f] shadow-xs"
                          : "bg-[#f5f0e6] border-[#d6ccb9] text-[#5a635d] hover:border-[#9c6a44]"
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => scrollToQuote(undefined, selectedDate)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#112e1f] hover:text-[#9c6a44] transition-colors cursor-pointer"
              >
                <span>{dict.experience.cta}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="relative rounded-sm overflow-hidden border border-[#d6ccb9] bg-[#dfceb4] aspect-[16/11]">
                <img
                  src="/images/hammam-full.jpg"
                  alt={dict.experience.hammamAlt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 right-4 bg-[#faf8f4]/95 backdrop-blur-sm border border-[#e5dfd2] rounded-sm px-4 py-2.5 shadow-sm max-w-[260px]">
                  <span className="text-xs font-medium text-[#16221b] leading-snug block">
                    {dict.experience.hammamBadge}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Choose Your Stay */}
        <section id="room-options" className="bg-[#f7f4ee] py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-end mb-12">
              <div className="md:col-span-6">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#9c6a44] font-semibold mb-3">
                  {dict.rooms.eyebrow}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.1] text-[#16221b]">
                  {dict.rooms.heading}
                </h2>
              </div>
              <div className="md:col-span-6 md:pl-8">
                <p className="text-sm sm:text-base text-[#5a635d] leading-relaxed">
                  {dict.rooms.description}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {dict.rooms.items.map((room) => (
                <div
                  key={room.name}
                  className="bg-[#faf8f4] border border-[#e5dfd2] rounded-sm overflow-hidden group"
                >
                  <div
                    className="w-full h-[220px] overflow-hidden bg-[#cfcab6]"
                    style={{ height: "220px" }}
                  >
                    <img
                      src={room.image}
                      alt={room.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                  <div className="px-6 py-5">
                    <h3 className="font-serif text-2xl text-[#16221b]">
                      {room.name}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Make the Whole Riad Your Own */}
        <section
          id="private-riad"
          className="bg-[#112e1f] text-[#f7f4ee] py-20 sm:py-24"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#c9a45a] font-semibold mb-4">
                {dict.exclusivity.eyebrow}
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] mb-5">
                <span className="block">{dict.exclusivity.headingLine1}</span>
                <span className="block italic text-[#c9a45a]">
                  {dict.exclusivity.headingLine2Italic}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#d7dfd9] leading-relaxed max-w-md mb-7">
                {dict.exclusivity.description}
              </p>

              <ul className="space-y-3 mb-8">
                {dict.exclusivity.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-3 text-sm text-[#e4dfd3]"
                  >
                    <span className="text-[#c9a45a] shrink-0" aria-hidden="true">
                      ✓
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() =>
                  scrollToQuote(privatizationOption, undefined, "exclusivity")
                }
                className="inline-flex items-center gap-2.5 bg-[#c9a45a] hover:bg-[#b89146] text-[#112e1f] text-sm font-medium px-6 py-3.5 rounded-sm transition-colors cursor-pointer"
              >
                <span>{dict.exclusivity.cta}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-[#163827] border border-white/15 rounded-sm p-8 sm:p-10">
                <p className="text-xs text-[#c9a45a] mb-6 tracking-wide uppercase">
                  {dict.exclusivity.cardBadge}
                </p>

                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-serif text-5xl text-[#f7f4ee]">
                    {dict.exclusivity.cardPrice}
                  </span>
                  <span className="text-sm text-[#b8c4bc]">
                    {dict.exclusivity.cardPerNight}
                  </span>
                </div>
                <p className="text-xs text-[#b8c4bc] mb-8">
                  {dict.exclusivity.cardTotalNote}
                </p>

                <div className="pt-6 border-t border-white/10">
                  <p className="font-serif text-xl text-[#f7f4ee] mb-1">
                    {dict.exclusivity.cardTitle}
                  </p>
                  <p className="text-xs text-[#b8c4bc]">
                    {dict.exclusivity.cardSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: A Place to Gather (Bento Gallery) */}
        <section id="gallery" className="bg-[#f7f4ee] py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-end mb-12">
              <div className="md:col-span-6">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#9c6a44] font-semibold mb-3">
                  {dict.gallery.eyebrow}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.1] text-[#16221b]">
                  {dict.gallery.heading}
                </h2>
              </div>
              <div className="md:col-span-6 md:pl-8">
                <p className="text-sm sm:text-base text-[#5a635d] leading-relaxed">
                  {dict.gallery.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Courtyard - tall left */}
              <div className="md:col-span-5 relative rounded-sm overflow-hidden bg-[#cfcab6] min-h-[320px] md:min-h-[420px] group">
                <img
                  src="/images/cascade.jpg"
                  alt={dict.gallery.courtyard.alt}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 font-serif text-xl text-[#f7f4ee]">
                  {dict.gallery.courtyard.label}
                </span>
              </div>

              {/* Right 3 tiles */}
              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative rounded-sm overflow-hidden bg-[#cfcab6] min-h-[200px] group">
                  <img
                    src="/images/rooms-alt.jpg"
                    alt={dict.gallery.rooms.alt}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3.5 left-4 font-serif text-lg text-[#f7f4ee]">
                    {dict.gallery.rooms.label}
                  </span>
                </div>

                <div className="relative rounded-sm overflow-hidden bg-[#dfceb4] min-h-[200px] group">
                  <img
                    src="/images/hammam-full.jpg"
                    alt={dict.gallery.hammam.alt}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3.5 left-4 font-serif text-lg text-[#f7f4ee]">
                    {dict.gallery.hammam.label}
                  </span>
                </div>

                <div className="sm:col-span-2 relative rounded-sm overflow-hidden bg-[#dfceb4] min-h-[220px] group">
                  <img
                    src="/images/salon-riad.jpg"
                    alt={dict.gallery.dining.alt}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3.5 left-4 font-serif text-lg text-[#f7f4ee]">
                    {dict.gallery.dining.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: Guest Notes */}
        <section className="bg-[#eae2d3] py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-end mb-12">
              <div className="md:col-span-6">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#9c6a44] font-semibold mb-3">
                  {dict.testimonials.eyebrow}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.1] text-[#16221b]">
                  {dict.testimonials.heading}
                </h2>
              </div>
              <div className="md:col-span-6 md:pl-8">
                <p className="text-sm sm:text-base text-[#525a54] leading-relaxed">
                  {dict.testimonials.description}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {dict.testimonials.items.map((item) => (
                <div
                  key={item.author}
                  className="bg-[#faf8f4] border border-[#dfd8ca] rounded-sm p-7 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-serif text-3xl leading-none text-[#c9a45a] block mb-3">
                      &ldquo;
                    </span>
                    <p className="text-sm text-[#39423c] leading-relaxed mb-6">
                      {item.quote}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#eee8dc]">
                    <p className="font-serif text-base font-medium text-[#16221b]">
                      {item.author}
                    </p>
                    <p className="text-xs text-[#6d746e]">{item.context}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 8: The Details (FAQs) */}
        <section id="faqs" className="bg-[#f7f4ee] py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#9c6a44] font-semibold mb-3">
                {dict.faq.eyebrow}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.1] text-[#16221b] mb-6">
                {dict.faq.heading}
              </h2>
              <button
                type="button"
                onClick={() => scrollToQuote()}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#112e1f] hover:text-[#9c6a44] transition-colors cursor-pointer"
              >
                <span>{dict.faq.cta}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#dfd8ca] border-t border-b border-[#dfd8ca]">
              {dict.faq.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.question} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="font-serif text-xl text-[#16221b] group-hover:text-[#9c6a44] transition-colors">
                        {item.question}
                      </span>
                      <span className="text-lg leading-none text-[#6d746e] shrink-0">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-[#5a635d] leading-relaxed pr-6">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 9: Request Availability & Custom Quote */}
        <section
          id="quote"
          className="bg-[#112e1f] text-[#f7f4ee] py-20 sm:py-24"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#c9a45a] font-semibold mb-4">
                {dict.quote.eyebrow}
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] mb-5">
                <span className="block">{dict.quote.headingLine1}</span>
                <span className="block italic text-[#c9a45a]">
                  {dict.quote.headingLine2Italic}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#d7dfd9] leading-relaxed mb-8 max-w-sm">
                {dict.quote.description}
              </p>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[#b8c4bc]">
                  {dict.quote.preferChat}
                </p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", {
                      location: "quote_section",
                      locale,
                    })
                  }
                  className="inline-flex items-center gap-3 bg-[#c9a45a] hover:bg-[#b89146] text-[#112e1f] font-semibold text-sm px-6 py-3.5 rounded-sm transition-colors shadow-md"
                >
                  <span>{dict.quote.whatsappLabel}</span>
                  <span aria-hidden="true">→</span>
                </a>
                <p className="text-sm font-medium text-[#e4dfd3] tracking-wide">
                  {dict.quote.whatsappNumber}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#faf8f4] text-[#16221b] rounded-sm p-6 sm:p-8 shadow-lg">
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#e5dfd2]">
                  <span className="font-serif text-lg font-medium">
                    {dict.quote.formHeader}
                  </span>
                  <span className="text-xs text-[#8c8578] font-medium">
                    {dict.quote.formStep}
                  </span>
                </div>

                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-11 h-11 rounded-full bg-[#112e1f] text-[#c9a45a] flex items-center justify-center mx-auto text-lg">
                      ✓
                    </div>
                    <h3 className="font-serif text-2xl text-[#16221b]">
                      {dict.quote.successTitle}
                    </h3>
                    <p className="text-sm text-[#5a635d] max-w-md mx-auto leading-relaxed">
                      {dict.quote.successMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#112e1f] underline underline-offset-4 cursor-pointer"
                    >
                      {dict.quote.sendAnother}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="checkIn"
                        className="block text-xs font-medium text-[#4a544d] mb-1.5"
                      >
                        {dict.quote.fields.checkIn}
                      </label>
                      <select
                        id="checkIn"
                        value={selectedDate}
                        onChange={(e) =>
                          setSelectedDate(e.target.value as DateOption)
                        }
                        className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f]"
                      >
                        {dict.experience.dates.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div ref={roomsDropdownRef} className="relative">
                      <label
                        htmlFor="roomsSelect"
                        className="block text-xs font-medium text-[#4a544d] mb-1.5"
                      >
                        {dict.quote.fields.roomsLabel}
                      </label>
                      <button
                        id="roomsSelect"
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={roomsDropdownOpen}
                        onClick={() => setRoomsDropdownOpen((prev) => !prev)}
                        className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f] flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span
                          className={`truncate ${
                            selectedRooms.length === 0
                              ? "text-[#8c8578]"
                              : "text-[#16221b]"
                          }`}
                        >
                          {selectedRooms.length > 0
                            ? selectedRooms.join(", ")
                            : dict.quote.fields.roomsHint}
                        </span>
                        <span
                          className="text-xs text-[#6d746e] shrink-0"
                          aria-hidden="true"
                        >
                          {roomsDropdownOpen ? "▴" : "▾"}
                        </span>
                      </button>

                      {roomsDropdownOpen ? (
                        <div
                          role="listbox"
                          aria-multiselectable="true"
                          aria-label={dict.quote.fields.roomsLabel}
                          className="absolute z-20 mt-1 w-full bg-white border border-[#dfd8ca] rounded-xs shadow-lg py-1 max-h-64 overflow-auto"
                        >
                          {dict.rooms.items.map((room) => {
                            const isSelected = selectedRooms.includes(
                              room.name
                            );
                            return (
                              <button
                                key={room.name}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => toggleRoomSelection(room.name)}
                                className="w-full px-3.5 py-2 text-sm text-left flex items-center gap-2.5 hover:bg-[#f7f4ee] transition-colors cursor-pointer"
                              >
                                <span
                                  className={`w-4 h-4 rounded-xs border flex items-center justify-center text-[11px] shrink-0 ${
                                    isSelected
                                      ? "bg-[#112e1f] border-[#112e1f] text-[#f7f4ee]"
                                      : "border-[#cfc6b4] bg-white"
                                  }`}
                                  aria-hidden="true"
                                >
                                  {isSelected ? "✓" : ""}
                                </span>
                                <span className="text-[#16221b]">
                                  {room.name}
                                </span>
                              </button>
                            );
                          })}

                          <div className="my-1 border-t border-[#eee8dc]" />

                          <button
                            type="button"
                            role="option"
                            aria-selected={selectedRooms.includes(
                              privatizationOption
                            )}
                            onClick={() =>
                              toggleRoomSelection(privatizationOption)
                            }
                            className="w-full px-3.5 py-2 text-sm text-left flex items-center gap-2.5 hover:bg-[#f7f4ee] transition-colors cursor-pointer"
                          >
                            <span
                              className={`w-4 h-4 rounded-xs border flex items-center justify-center text-[11px] shrink-0 ${
                                selectedRooms.includes(privatizationOption)
                                  ? "bg-[#112e1f] border-[#112e1f] text-[#f7f4ee]"
                                  : "border-[#cfc6b4] bg-white"
                              }`}
                              aria-hidden="true"
                            >
                              {selectedRooms.includes(privatizationOption)
                                ? "✓"
                                : ""}
                            </span>
                            <span className="font-medium text-[#112e1f]">
                              {privatizationOption}
                            </span>
                          </button>
                        </div>
                      ) : null}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="guests"
                          className="block text-xs font-medium text-[#4a544d] mb-1.5"
                        >
                          {dict.quote.fields.guests}
                        </label>
                        <input
                          id="guests"
                          type="number"
                          min={1}
                          max={19}
                          required
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                          className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="fullName"
                          className="block text-xs font-medium text-[#4a544d] mb-1.5"
                        >
                          {dict.quote.fields.fullName}
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          required
                          placeholder={dict.quote.fields.fullNamePlaceholder}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f]"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-medium text-[#4a544d] mb-1.5"
                        >
                          {dict.quote.fields.email}
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          placeholder={dict.quote.fields.emailPlaceholder}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-xs font-medium text-[#4a544d] mb-1.5"
                        >
                          {dict.quote.fields.phone}
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          required
                          placeholder={dict.quote.fields.phonePlaceholder}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="notes"
                        className="block text-xs font-medium text-[#4a544d] mb-1.5"
                      >
                        {dict.quote.fields.notes}
                      </label>
                      <textarea
                        id="notes"
                        rows={3}
                        placeholder={dict.quote.fields.notesPlaceholder}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full bg-white border border-[#dfd8ca] rounded-xs px-3.5 py-2.5 text-sm text-[#16221b] focus:outline-none focus:border-[#112e1f]"
                      />
                    </div>

                    {submitError ? (
                      <p className="text-xs text-[#9b2c2c] bg-[#fdf2f2] border border-[#f5c6cb] rounded-xs px-3 py-2">
                        {submitError}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#112e1f] hover:bg-[#19402b] disabled:opacity-60 text-[#f7f4ee] text-sm font-medium py-3.5 px-6 rounded-sm transition-colors cursor-pointer"
                    >
                      <span>
                        {isSubmitting ? "..." : dict.quote.submit}
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>

                    <div className="pt-2 text-center space-y-1.5 text-[11px] text-[#6d746e]">
                      <p>
                        <span
                          className="text-[#9c6a44] mr-1"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        {dict.quote.footerNote}
                      </p>
                      <p>
                        {dict.quote.footerWhatsappPrefix}{" "}
                        <a
                          href={WHATSAPP_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent("whatsapp_click", {
                              location: "quote_form_footer",
                              locale,
                            })
                          }
                          className="text-[#112e1f] font-medium underline underline-offset-2"
                        >
                          {dict.quote.footerWhatsappLink}
                        </a>
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0a1e14] text-[#b8c4bc] pt-7 pb-24 md:pb-7 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <img
              src="/images/riad-mazal-logo.png"
              alt={dict.brand.name}
              className="h-9 w-auto object-contain"
            />
            <div>
              <p className="font-serif text-sm text-[#f7f4ee]">
                {dict.brand.name}
              </p>
              <p className="text-[11px] text-[#8d9a92]">
                {dict.brand.location}
              </p>
            </div>
          </div>

          <p className="text-center text-[#9aa79f]">{dict.footer.summary}</p>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("whatsapp_click", { location: "footer", locale })
            }
            className="text-[#d7dfd9] hover:text-[#c9a45a] transition-colors"
          >
            {dict.footer.whatsapp}
          </a>
        </div>
      </footer>

      {/* Mobile Sticky WhatsApp Banner */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0a1e14]/95 backdrop-blur-md border-t border-white/15 px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-[#b8c4bc] truncate">
              {dict.footer.mobileBannerLabel}
            </p>
            <p className="text-xs font-medium text-[#f7f4ee] truncate">
              {dict.quote.whatsappNumber}
            </p>
          </div>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("whatsapp_click", {
                location: "mobile_sticky_banner",
                locale,
              })
            }
            className="shrink-0 inline-flex items-center gap-1.5 bg-[#c9a45a] hover:bg-[#b89146] text-[#112e1f] text-xs font-semibold px-4 py-2.5 rounded-sm transition-colors"
          >
            <span>{dict.footer.mobileBannerCta}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
