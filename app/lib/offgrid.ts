export const OFFGRID_RIG_LIMIT = 40;
export type OffgridAvailability = { limit: number; confirmed: number; held: number; remaining: number };
export type OffgridPublicStatus = "available" | "temporarily_full" | "sold_out";
export function offgridPublicStatus(availability: OffgridAvailability): OffgridPublicStatus {
  if (availability.confirmed >= availability.limit) return "sold_out";
  return availability.remaining === 0 ? "temporarily_full" : "available";
}
export const OFFGRID_OPEN = "2027-01-10T15:00:00.000Z";
export const OFFGRID_CLOSE = "2027-02-21T05:00:00.000Z"; // exclusive: Feb 20, 11:59 PM ET
export const OFFGRID_REFUND_CUTOFF = "2027-02-14T05:00:00.000Z";
export const OFFGRID_TERMS_VERSION = "2026-12-31";
export const OFFGRID_EMAIL = "thetrailheadinfo@gmail.com";
export const OFFGRID_SHIRT_PRICE = 2500;
export const SHIRT_SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export const SHIRT_DESIGNS = ["The Trailhead", "Peach State Off-Road"] as const;
export const CAMP_OPTIONS = ["friday", "saturday", "both"] as const;
export const ADMISSION_OPTIONS = [...CAMP_OPTIONS, "lodging"] as const;
export const CAMP_LABELS = { friday: "Friday night", saturday: "Saturday night", both: "Both nights", lodging: "Lodging guest: weekend admission" } as const;
export const SETUP_OPTIONS = ["vehicle", "ground_tent", "trailer"] as const;
export const SETUP_LABELS = { vehicle: "Vehicle / rooftop tent", ground_tent: "Ground tent", trailer: "Overland trailer", lodging: "Private accommodation (no campsite)" } as const;
export const OFFGRID_VENUE = "Skeenah Creek Campground & Mill";
export const OFFGRID_ADDRESS = "20 Skeenah Gap Road, Suches, GA 30572";
export const DINNER_PRICES = { adult: 800, child: 500 } as const;
export const RIDE_OPTIONS = ["none", "easy", "moderate", "hard"] as const;
export const ARRIVAL_OPTIONS = ["Friday", "Saturday"] as const;
export type CampOption = typeof ADMISSION_OPTIONS[number];
export type CampingOption = typeof CAMP_OPTIONS[number];
export type CampingSetup = typeof SETUP_OPTIONS[number];
export const campingNights = (camp: CampOption) => camp === "lodging" ? 0 : camp === "both" ? 2 : 1;
export const campgroundPersonNights = (camp: CampOption, attendeeCount: number) => campingNights(camp) * attendeeCount;
export type Guest = { name: string; age: "paid" | "child" };
export type Shirt = { design: typeof SHIRT_DESIGNS[number]; size: typeof SHIRT_SIZES[number]; quantity: number };
export type Registration = {
  name: string; email: string; phone: string; camp: CampOption;
  guests: Guest[]; rigCount: number; arrival: typeof ARRIVAL_OPTIONS[number];
  rideInterest: typeof RIDE_OPTIONS[number]; shirts: Shirt[];
  termsAccepted: true; setup: CampingSetup | "lodging"; lodgingReservationName?: string; trailerLength: number | null; dinner: { adult: number; child: number };
};
export const ADMISSION_PRICES = {
  friday: { solo: 4000, duo: 7500, additional: 2500 },
  saturday: { solo: 4000, duo: 7500, additional: 2500 },
  both: { solo: 5500, duo: 10000, additional: 3000 },
  lodging: { solo: 3000, duo: 5000, additional: 1500 },
} as const;
export const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(cents / 100);
export function calculateAdmission(camp: CampOption, paid: number) {
  if (!Number.isInteger(paid) || paid < 1) throw new Error("At least one paid attendee is required.");
  const pricing = ADMISSION_PRICES[camp];
  return paid === 1 ? pricing.solo : pricing.duo + (paid - 2) * pricing.additional;
}
export function calculateTotal(data: Pick<Registration, "camp" | "guests" | "shirts"> & { dinner?: Registration["dinner"] }) {
  const paid = data.guests.filter(g => g.age === "paid").length;
  const children = data.guests.length - paid;
  const admission = calculateAdmission(data.camp, paid);
  const shirtCount = data.shirts.reduce((sum, s) => sum + s.quantity, 0);
  const merchandise = shirtCount * OFFGRID_SHIRT_PRICE;
  const dinner = (data.dinner?.adult || 0) * DINNER_PRICES.adult + (data.dinner?.child || 0) * DINNER_PRICES.child;
  return { paid, children, admission, dinner, eventSubtotal: admission + dinner, merchandise, shirtCount, total: admission + dinner + merchandise };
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
  const camp = enumValue(x.camp, ADMISSION_OPTIONS, "admission package");
  if (!Array.isArray(x.guests) || x.guests.length < 1 || x.guests.length > 50) throw new Error("Register between 1 and 50 attendees per order.");
  const guests: Guest[] = x.guests.map((g, index) => {
    const guest = record(g);
    return {name: index === 0 ? name : field(guest.name, "attendee name", 120), age: index === 0 ? "paid" : enumValue(guest.age, ["paid", "child"] as const, "age category")};
  });
  if (x.rigCount !== 1) throw new Error("Each registration covers one rig. Please register any additional rig separately.");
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
  if (camp === "friday" && arrival !== "Friday") throw new Error("Friday campers must arrive Friday.");
  const lodgingReservationName = camp === "lodging" ? field(x.lodgingReservationName, "name on your Skeenah lodging reservation", 120) : undefined;
  const setup = camp === "lodging" ? "lodging" : enumValue(x.setup, SETUP_OPTIONS, "camping setup");
  let trailerLength: number | null = null;
  if (setup === "trailer") {
    if (typeof x.trailerLength !== "number" || !Number.isInteger(x.trailerLength) || x.trailerLength < 1 || x.trailerLength > 40) throw new Error("Enter the total trailer length in feet (1-40).");
    trailerLength = x.trailerLength;
  }
  const meal = record(x.dinner);
  const maxAdult = guests.filter(g => g.age === "paid").length, maxChild = guests.length - maxAdult;
  function mealCount(value: unknown, max: number) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > max) throw new Error("Dinner quantity cannot exceed registered guests in each age group.");
    return value;
  }
  const dinner = { adult: mealCount(meal.adult, maxAdult), child: mealCount(meal.child, maxChild) };
  return {name,email,phone,camp,guests,rigCount:x.rigCount,arrival,rideInterest,shirts,termsAccepted:true,setup,trailerLength,dinner,...(lodgingReservationName ? { lodgingReservationName } : {})};
}
