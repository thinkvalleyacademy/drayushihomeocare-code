/**
 * Clinic facts used across the site. Items marked PLACEHOLDER are waiting on the client
 * (BRD section 16 and Development Plan section 6) and must be replaced before go-live.
 */
export const SITE = {
  name: "Dr. Ayushi HomeoCare",
  doctor: "Dr. Ayushi Kanojia",
  qualifications: "BHMS, MD (Homeopathy), NIH Kolkata",
  role: "Resident Medical Officer, Government of Uttar Pradesh",
  registrationNumber: "PLACEHOLDER-REG-NO",
  phoneDisplay: "+91 63901 89753",
  phoneE164: "+916390189753",
  whatsapp: "916390189753",
  email: "drayushihomoeocare@gmail.com",
  hours: { start: "15:00", end: "18:00" },
  social: {
    instagram: "https://instagram.com/PLACEHOLDER",
    youtube: "https://youtube.com/@PLACEHOLDER",
    facebook: "https://facebook.com/PLACEHOLDER",
    googleBusiness: "https://g.page/PLACEHOLDER",
  },
} as const;
