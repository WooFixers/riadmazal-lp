export type Locale = "en" | "fr" | "it" | "es";

export const LOCALES: readonly Locale[] = ["en", "fr", "it", "es"] as const;
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  fr: "FR",
  it: "IT",
  es: "ES",
};

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  brand: {
    name: string;
    location: string;
  };
  nav: {
    stay: string;
    rooms: string;
    privateRiad: string;
    faqs: string;
    requestQuote: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2Italic: string;
    subtitle: string;
    dateSummary: string;
    cta: string;
    noPayment: string;
    courtyardLabel: string;
  };
  welcome: {
    eyebrow: string;
    heading: string;
    description: string;
    cards: {
      title: string;
      subtitle: string;
    }[];
    bottomTagline: string;
    bottomCta: string;
  };
  experience: {
    eyebrow: string;
    heading: string;
    description: string;
    dates: {
      id: "dec30" | "dec31";
      label: string;
    }[];
    cta: string;
    hammamBadge: string;
    hammamAlt: string;
  };
  rooms: {
    eyebrow: string;
    heading: string;
    description: string;
    double: {
      badge: string;
      title: string;
      description: string;
      price: string;
      perNight: string;
      totalNote: string;
      cta: string;
      imageAlt: string;
    };
    group: {
      badge: string;
      title: string;
      description: string;
      price: string;
      totalNote: string;
      cta: string;
      imageAlt: string;
    };
  };
  exclusivity: {
    eyebrow: string;
    headingLine1: string;
    headingLine2Italic: string;
    description: string;
    bullets: string[];
    cta: string;
    cardBadge: string;
    cardPrice: string;
    cardPerNight: string;
    cardTotalNote: string;
    cardTitle: string;
    cardSubtitle: string;
  };
  gallery: {
    eyebrow: string;
    heading: string;
    description: string;
    courtyard: { label: string; alt: string };
    rooms: { label: string; alt: string };
    hammam: { label: string; alt: string };
    dining: { label: string; alt: string };
  };
  testimonials: {
    eyebrow: string;
    heading: string;
    description: string;
    items: {
      quote: string;
      author: string;
      context: string;
    }[];
  };
  faq: {
    eyebrow: string;
    heading: string;
    cta: string;
    items: {
      question: string;
      answer: string;
    }[];
  };
  quote: {
    eyebrow: string;
    headingLine1: string;
    headingLine2Italic: string;
    description: string;
    preferChat: string;
    whatsappLabel: string;
    whatsappNumber: string;
    noPayment: string;
    formHeader: string;
    formStep: string;
    fields: {
      checkIn: string;
      bookingType: string;
      bookingOptions: {
        double: string;
        group: string;
        exclusive: string;
      };
      guests: string;
      fullName: string;
      fullNamePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      notes: string;
      notesPlaceholder: string;
    };
    submit: string;
    footerNote: string;
    footerWhatsappPrefix: string;
    footerWhatsappLink: string;
    successTitle: string;
    successMessage: string;
    sendAnother: string;
  };
  footer: {
    summary: string;
    whatsapp: string;
    mobileBannerLabel: string;
    mobileBannerCta: string;
  };
}
