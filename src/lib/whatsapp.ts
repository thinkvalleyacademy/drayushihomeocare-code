/** WhatsApp click-to-chat links (LLD section 7.2). */
export const waLink = (number: string, text: string): string =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const bookingMessage = (lang: "hi" | "en", code: string, whenLabel: string): string =>
  lang === "hi"
    ? `नमस्ते डॉ. आयुषी, मैंने ${whenLabel} के लिए अपॉइंटमेंट बुक की है। बुकिंग ID: ${code}`
    : `Hello Dr. Ayushi, I have booked an appointment for ${whenLabel}. Booking ID: ${code}`;
