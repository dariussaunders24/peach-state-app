export const OFFGRID_OPEN = "2027-01-10T15:00:00.000Z";
export const OFFGRID_CLOSE = "2027-02-21T05:00:00.000Z"; // exclusive: Feb 20, 11:59 PM ET
export const OFFGRID_REFUND_CUTOFF = "2027-02-14T05:00:00.000Z";
export const OFFGRID_TERMS_VERSION = "2026-12-29";
export const OFFGRID_EMAIL = "thetrailheadinfo@gmail.com";
export const OFFGRID_SHIRT_PRICE = 2500;
export const SHIRT_SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export const SHIRT_DESIGNS = ["The Trailhead", "Peach State Off-Road"] as const;
export const CAMP_OPTIONS = ["camping", "cabin"] as const;
export const RIDE_OPTIONS = ["none", "easy", "moderate", "hard"] as const;
export const ARRIVAL_OPTIONS = ["Friday", "Saturday"] as const;
export type CampOption = typeof CAMP_OPTIONS[number];
export type Guest = { name: string; age: "paid" | "child" };
export type Shirt = { design: typeof SHIRT_DESIGNS[number]; size: typeof SHIRT_SIZES[number]; quantity: number };
export type Registration = {
  name: string; email: string; phone: string; camp: CampOption;
  guests: Guest[]; rigCount: number; arrival: typeof ARRIVAL_OPTIONS[number];
  rideInterest: typeof RIDE_OPTIONS[number]; shirts: Shirt[];
  termsAccepted: true; cabinAcknowledged: boolean;
};
export const ADMISSION_PRICES = {
  camping: { solo: 5000, duo: 9000, additional: 4000 },
  cabin: { solo: 3500, duo: 6000, additional: 2500 },
} as const;
export const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(cents / 100);
export function calculateAdmission(camp: CampOption, paid: number) {
  if (!Number.isInteger(paid) || paid < 1) throw new Error("At least one paid attendee is required.");
  const pricing = ADMISSION_PRICES[camp];
  return paid === 1 ? pricing.solo : pricing.duo + (paid - 2) * pricing.additional;
}
export function calculateTotal(data: Pick<Registration, "camp" | "guests" | "shirts">) {
  const paid = data.guests.filter(g => g.age === "paid").length;
  const children = data.guests.length - paid;
  const admission = calculateAdmission(data.camp, paid);
  const shirtCount = data.shirts.reduce((sum, s) => sum + s.quantity, 0);
  const merchandise = shirtCount * OFFGRID_SHIRT_PRICE;
  return { paid, children, admission, merchandise, shirtCount, total: admission + merchandise };
}
export function registrationWindow(now = Date.now()) {
  if (now < Date.parse(OFFGRID_OPEN)) return "coming_soon";
  if (now >= Date.parse(OFFGRID_CLOSE)) return "closed";
  return "open";
}
export function refundableBefore(purchasedAt: string) {
  return Math.min(Date.parse(purchasedAt) + 7 * 24 * 60 * 60 * 1000, Date.parse(OFFGRID_REFUND_CUTOFF));
}
export const isUuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
function enumValue<T extends readonly string[]>(value: unknown, choices: T, label: string): T[number] {
  if (typeof value !== "string" || !choices.includes(value)) throw new Error("Select a valid " + label + ".");
  return value as T[number];
}
function field(value: unknown, label: string, max: number) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max || /[\x00-\x1F\x7F]/.test(value)) throw new Error("Enter a valid " + label + ".");
  return value.trim();
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid form.");
  return value as Record<string, unknown>;
}
export function validateRegistration(input: unknown): Registration {
  const x = record(input);
  const name = field(x.name, "primary contact name", 120);
  const email = field(x.email, "email address", 254).toLowerCase();
  const phone = field(x.phone, "phone number", 40);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  if (!/^[+()\d .-]{7,40}$/.test(phone) || phone.replace(/\D/g, "").length < 7) throw new Error("Enter a valid phone number.");
  const camp = enumValue(x.camp, CAMP_OPTIONS, "admission package");
  if (!Array.isArray(x.guests) || x.guests.length < 1 || x.guests.length > 50) throw new Error("Register between 1 and 50 attendees per order.");
  const guests: Guest[] = x.guests.map((g, index) => {
    const guest = record(g);
    return {name: index === 0 ? name : field(guest.name, "attendee name", 120), age: index === 0 ? "paid" : enumValue(guest.age, ["paid", "child"] as const, "age category")};
  });
  if (typeof x.rigCount !== "number" || !Number.isInteger(x.rigCount) || x.rigCount < 1 || x.rigCount > guests.filter(g=>g.age==="paid").length) throw new Error("Enter a valid number of rigs (no more than paid attendees).");
  const arrival = enumValue(x.arrival, ARRIVAL_OPTIONS, "arrival day");
  const rideInterest = enumValue(x.rideInterest, RIDE_OPTIONS, "trail ride interest");
  if (!Array.isArray(x.shirts) || x.shirts.length > 10) throw new Error("Invalid shirt selection.");
  const shirts: Shirt[] = x.shirts.map(value => {
    const s = record(value);
    const design = enumValue(s.design, SHIRT_DESIGNS, "shirt design");
    const size = enumValue(s.size, SHIRT_SIZES, "shirt size");
    if (typeof s.quantity !== "number" || !Number.isInteger(s.quantity) || s.quantity < 1 || s.quantity > 50) throw new Error("Enter a valid shirt quantity.");
    return {design, size, quantity: s.quantity};
  });
  if(new Set(shirts.map(s=>s.design+"|"+s.size)).size !== shirts.length) throw new Error("Combine matching shirt selections into one quantity.");
  if(shirts.reduce((a,s)=>a+s.quantity,0)>100) throw new Error("Please contact us for bulk shirt orders.");
  if(x.termsAccepted !== true) throw new Error("Please acknowledge the registration terms and waiver requirement.");
  if(camp === "cabin" && x.cabinAcknowledged !== true) throw new Error("Please acknowledge that cabin lodging is booked separately with AOP.");
  return {name,email,phone,camp,guests,rigCount:x.rigCount,arrival,rideInterest,shirts,termsAccepted:true,cabinAcknowledged:camp==="cabin"};
}
