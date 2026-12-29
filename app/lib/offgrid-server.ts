import "server-only";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { registrationWindow } from "./offgrid";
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
