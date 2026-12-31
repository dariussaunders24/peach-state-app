import "server-only";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { registrationWindow, OFFGRID_RIG_LIMIT, type OffgridAvailability } from "./offgrid";
export function getOffgridDb() {
  const test=offgridMode()==="test";
  const sharedTest=test && process.env.NODE_ENV==="development" && process.env.OFFGRID_USE_EXISTING_DB_FOR_TEST==="1";
  const url=test&&!sharedTest?process.env.OFFGRID_TEST_SUPABASE_URL:process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=test&&!sharedTest?process.env.OFFGRID_TEST_SERVICE_ROLE_KEY:process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(test&&!sharedTest&&url&&(url.replace(/\/$/,"")===process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"")||new URL(url).hostname==="vvcvcorhxyvytpggrpic.supabase.co")) throw new Error("Use a separate Supabase project or explicitly enable local shared-table testing.");
  if(!url || !key) throw new Error("Offgrid database configuration is missing.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export function offgridMode() {
  if(process.env.NODE_ENV==="development" && process.env.OFFGRID_TEST_MODE==="1" && process.env.OFFGRID_LIVE_PAYMENTS !== "1") return "test";
  if(process.env.OFFGRID_LIVE_PAYMENTS==="1" && process.env.OFFGRID_REGISTRATION_ENABLED==="1") return "live";
  return "disabled";
}
export function canCheckout() {
  const mode=offgridMode();
  return mode==="test" || (mode==="live" && registrationWindow()==="open");
}
export function getOffgridStripe() {
  const mode=offgridMode(), key=mode==="test"?process.env.OFFGRID_STRIPE_TEST_SECRET_KEY:(process.env.OFFGRID_STRIPE_LIVE_SECRET_KEY||process.env.STRIPE_SECRET_KEY);
  if(!key || mode==="disabled" || (mode==="test" && !key.startsWith("sk_test_")) || (mode==="live" && !key.startsWith("sk_live_"))) throw new Error("Offgrid Stripe mode/configuration mismatch.");
  return new Stripe(key);
}
export function offgridSiteUrl() {
  const raw=offgridMode()==="test"?(process.env.OFFGRID_TEST_SITE_URL||"http://localhost:3000"):process.env.NEXT_PUBLIC_SITE_URL;
  if(!raw) throw new Error("Site URL missing.");
  const url=new URL(raw);
  if(offgridMode()==="test" && url.hostname!=="localhost" && url.hostname!=="127.0.0.1") throw new Error("Use a localhost return URL for test checkout.");
  if(url.protocol!=="https:" && !(offgridMode()==="test" && (url.hostname==="localhost"||url.hostname==="127.0.0.1"))) throw new Error("Invalid checkout return URL.");
  return url.origin;
}
export function isTestCheckout() { return offgridMode()==="test"; }
export async function requireOffgridAdmin(req:Request) {
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if(!token) return null;
  const db=getOffgridDb();
  const {data,error}=await db.auth.getUser(token);
  if(error || !data.user || data.user.email?.toLowerCase().trim()!=="dariussaunders24@gmail.com") return null;
  const {data:profile,error:profileError}=await db.from("profiles").select("is_banned").eq("user_id",data.user.id).maybeSingle();
  if(profileError || profile?.is_banned) return null;
  return {db,userId:data.user.id};
}

export function isOffgridCapacityFull(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "P0040");
}

type OffgridDb = ReturnType<typeof getOffgridDb>;

// A hold with no saved session ID can only be released after the exact expiry,
// because the checkout route never returns a payment URL before saving that ID.
// A session with an ID is released only on an authoritative Stripe expired status,
// not merely by the local clock. Paid sessions await the existing payment webhook.
export async function reconcileOffgridHolds(db: OffgridDb, stripe?: Stripe) {
  const test = isTestCheckout(), now = new Date().toISOString();
  const { error: orphanError } = await db.from("offgrid_registrations")
    .update({ status: "expired", updated_at: now })
    .eq("test_mode", test).eq("role", "guest")
    .eq("status", "checkout_started").is("stripe_session_id", null)
    .lte("checkout_hold_expires_at", now);
  if (orphanError) throw orphanError;
  if (!stripe) return;
  const { data, error } = await db.from("offgrid_registrations")
    .select("id,stripe_session_id")
    .eq("test_mode", test).eq("role", "guest")
    .in("status", ["checkout_started", "pending_payment"])
    .not("stripe_session_id", "is", null)
    .lte("checkout_hold_expires_at", now).limit(OFFGRID_RIG_LIMIT);
  if (error) throw error;
  // Bound external calls and retain a hold if Stripe is unavailable or uncertain.
  for (let i = 0; i < (data || []).length; i += 5) {
    await Promise.all((data || []).slice(i, i + 5).map(async row => {
      try {
        if (!row.stripe_session_id) return;
        const session = await stripe.checkout.sessions.retrieve(row.stripe_session_id);
        if (session.status !== "expired" || session.payment_status === "paid" ||
            session.livemode === test || session.metadata?.purpose !== "offgrid_2027" ||
            session.metadata?.registration_id !== row.id || session.client_reference_id !== row.id) return;
        const { error: updateError } = await db.from("offgrid_registrations")
          .update({ status: "expired", updated_at: now })
          .eq("id", row.id).eq("test_mode", test).eq("stripe_session_id", session.id)
          .in("status", ["checkout_started", "pending_payment"]);
        if (updateError) throw updateError;
      } catch { console.error("Offgrid hold reconciliation deferred"); }
    }));
  }
}
let lastAvailabilityReconciliation = 0;
let availabilityReconciliation: Promise<void> | undefined;
export async function reconcileOffgridAvailability(db: OffgridDb) {
  if (availabilityReconciliation) return availabilityReconciliation;
  if (Date.now() - lastAvailabilityReconciliation < 15_000) return;
  // Do not call Stripe outside the enabled checkout window. Existing webhooks
  // still release expired sessions and refunds.
  let stripe: Stripe | undefined;
  if (canCheckout()) { try { stripe = getOffgridStripe(); } catch { /* conservative count */ } }
  availabilityReconciliation = reconcileOffgridHolds(db, stripe).catch(() => {
    console.error("Offgrid hold reconciliation unavailable");
  }).finally(() => {
    lastAvailabilityReconciliation = Date.now();
    availabilityReconciliation = undefined;
  });
  return availabilityReconciliation;
}
export async function getOffgridAvailability(db: OffgridDb = getOffgridDb()): Promise<OffgridAvailability> {
  const { data, error } = await db.from("offgrid_capacity")
    .select("rig_limit,confirmed_rigs,held_rigs")
    .eq("test_mode", isTestCheckout()).single();
  if (error || !data) throw error || new Error("Offgrid capacity unavailable.");
  const limit = Number(data.rig_limit), confirmed = Number(data.confirmed_rigs), held = Number(data.held_rigs);
  if (limit !== OFFGRID_RIG_LIMIT || !Number.isInteger(confirmed) || !Number.isInteger(held) ||
      confirmed < 0 || held < 0 || confirmed + held > limit) {
    throw new Error("Invalid Offgrid capacity.");
  }
  return { limit, confirmed, held, remaining: limit - confirmed - held };
}
