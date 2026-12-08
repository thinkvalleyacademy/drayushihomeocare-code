import { istDateOf, istTimeOf } from "./slots";

/** Letters and digits without look-alikes (no I, L, O, 0, 1). */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const randomChars = (n: number, rand: () => number): string =>
  Array.from({ length: n }, () => CODE_ALPHABET[Math.floor(rand() * CODE_ALPHABET.length)]).join("");

const cryptoRand = (): number => {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
};

/** Booking code `AHC-DDMM-HHMM-XX` from the IST date/time of the slot (LLD section 3.4). */
export function bookingCode(slotStartUtc: string, rand: () => number = cryptoRand): string {
  const [, mm, dd] = istDateOf(slotStartUtc).split("-");
  const hhmm = istTimeOf(slotStartUtc).replace(":", "");
  return `AHC-${dd}${mm}-${hhmm}-${randomChars(2, rand)}`;
}

export const BOOKING_CODE_RE = new RegExp(`^AHC-\\d{4}-\\d{4}-[${CODE_ALPHABET}]{2}$`);
