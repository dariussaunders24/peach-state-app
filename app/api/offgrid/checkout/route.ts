import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { calculateTotal, isUuid, OFFGRID_SHIRT_PRICE, OFFGRID_TERMS_VERSION, CAMP_LABELS, DINNER_PRICES, validateRegistration } from "../../../lib/offgrid";
import { canCheckout, getOffgridDb, getOffgridStripe, isTestCheckout, offgridSiteUrl, isOffgridCapacityFull, reconcileOffgridAvailability, getOffgridAvailability } from "../../../lib/offgrid-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:Request){
  if(!canCheckout()) return NextResponse.json({error:"Registration is not currently open."},{status:403});
  let raw:Record<string,unknown>, payload;
  try {
    if(Number(req.headers.get("content-length")||0)>100000) throw new Error("Form too large.");
    const text=await req.text();
    if(text.length>100000) throw new Error("Form too large.");
    raw=JSON.parse(text);
    if(!raw || !isUuid(raw.requestId)) throw new Error("Invalid registration reference.");
    payload=validateRegistration(raw.registration);
  } catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Invalid registration."},{status:400});}
  const id=raw.requestId as string;
  const price=calculateTotal(payload);
  const fingerprint=createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  try{
    const db=getOffgridDb(), stripe=getOffgridStripe(), base=offgridSiteUrl();
    const test=isTestCheckout();
    await reconcileOffgridAvailability(db);
    // Fail closed if the capacity migration is absent or inventory is invalid.
    // The trigger, not this read, is the authoritative concurrent reservation.
    await getOffgridAvailability(db);
    const holdExpiresAt=new Date(Math.floor(Date.now()/1000)*1000+3600000).toISOString();
    const {error:insertError}=await db.from("offgrid_registrations").insert({id,request_hash:fingerprint,terms_version:OFFGRID_TERMS_VERSION,payload,paid_count:price.paid,child_count:price.children,admission_cents:price.eventSubtotal,shirt_cents:price.merchandise,total_cents:price.total,test_mode:test,role:"guest",checkout_hold_expires_at:holdExpiresAt});
    if(isOffgridCapacityFull(insertError))return NextResponse.json({error:"All 40 attendee rig spots are currently booked or temporarily held. Please check availability again.",code:"capacity_full"},{status:409});
    if(insertError && insertError.code!=="23505") throw insertError;
    const {data:row,error:readError}=await db.from("offgrid_registrations").select("id,request_hash,status,total_cents,test_mode,stripe_session_id,created_at,checkout_hold_expires_at").eq("id",id).single();
    if(readError || !row) throw readError || new Error("Registration unavailable.");
    if(row.request_hash!==fingerprint || row.test_mode!==test || row.total_cents!==price.total) return NextResponse.json({error:"Registration details changed. Start a new checkout."},{status:409});
    if(row.status==="paid") return NextResponse.json({error:"This registration has already been paid."},{status:409});
    if(row.status==="expired") return NextResponse.json({error:"Your previous checkout expired. Please retry to claim a spot if one is available.",code:"checkout_expired"},{status:409});
    if(!["checkout_started","pending_payment"].includes(row.status)) return NextResponse.json({error:"This registration is no longer available. Contact The Trailhead."},{status:409});
    if(row.stripe_session_id){
      const prior=await stripe.checkout.sessions.retrieve(row.stripe_session_id);
      if(prior.livemode===test || prior.metadata?.purpose!=="offgrid_2027" || prior.metadata?.registration_id!==id || prior.client_reference_id!==id) throw new Error("Payment reference mismatch.");
      if(prior.status==="open" && prior.url) return NextResponse.json({url:prior.url});
      if(prior.status==="expired" && prior.payment_status!=="paid"){
        const {error:expiredError}=await db.from("offgrid_registrations").update({status:"expired",updated_at:new Date().toISOString()}).eq("id",id).eq("stripe_session_id",prior.id).in("status",["checkout_started","pending_payment"]);
        if(expiredError)throw expiredError;
        return NextResponse.json({error:"Your previous checkout expired. Please retry to claim a spot if one is available.",code:"checkout_expired"},{status:409});
      }
      return NextResponse.json({error:"This checkout is complete or expired. Contact The Trailhead before starting another payment."},{status:409});
    }
    const expiresAt=row.checkout_hold_expires_at?Math.floor(Date.parse(row.checkout_hold_expires_at)/1000):Math.floor(Date.parse(row.created_at)/1000)+3600;
    if(expiresAt<=Math.floor(Date.now()/1000)){
      // Only managed no-session rows may be released by the clock. Older rows
      // without an ID may require manual Stripe reconciliation.
      if(row.checkout_hold_expires_at){
        const {error:expiredError}=await db.from("offgrid_registrations").update({status:"expired",updated_at:new Date().toISOString()}).eq("id",id).eq("status","checkout_started").is("stripe_session_id",null).lte("checkout_hold_expires_at",new Date().toISOString());
        if(expiredError)throw expiredError;
        return NextResponse.json({error:"Your previous checkout expired. Please retry to claim a spot if one is available.",code:"checkout_expired"},{status:409});
      }
      return NextResponse.json({error:"This checkout needs to be reconciled. Contact The Trailhead."},{status:409});
    }
    // Preserve existing database accounting: admission_cents stores the refundable event subtotal (camping/admission + dinner).
    // Stripe and the customer receipt itemize the dinner; shirt_cents remains final-sale merchandise.
    const lineItems=[{quantity:1,price_data:{currency:"usd",unit_amount:price.admission,product_data:{name:`Offgrid 2027: ${CAMP_LABELS[payload.camp]} (${price.paid} ages 12+, ${price.children} children)`}}},...payload.shirts.map(s=>({quantity:s.quantity,price_data:{currency:"usd",unit_amount:OFFGRID_SHIRT_PRICE,product_data:{name:`${s.design} shirt, size ${s.size} (event pickup, final sale)`}}}))];
    if(payload.dinner.adult>0)lineItems.push({quantity:payload.dinner.adult,price_data:{currency:"usd",unit_amount:DINNER_PRICES.adult,product_data:{name:"Saturday chili dinner (age 12+)"}}});
    if(payload.dinner.child>0)lineItems.push({quantity:payload.dinner.child,price_data:{currency:"usd",unit_amount:DINNER_PRICES.child,product_data:{name:"Saturday chili dinner (under 12)"}}});
    const session=await stripe.checkout.sessions.create({mode:"payment",payment_method_types:["card"],line_items:lineItems,customer_email:payload.email,client_reference_id:id,metadata:{purpose:"offgrid_2027",registration_id:id,terms_version:OFFGRID_TERMS_VERSION},payment_intent_data:{metadata:{purpose:"offgrid_2027",registration_id:id}},success_url:base+"/thetrailhead/offgrid/confirmation?session_id={CHECKOUT_SESSION_ID}",cancel_url:base+"/thetrailhead/offgrid/register?cancelled=1",expires_at:expiresAt},{idempotencyKey:"offgrid-checkout-"+id});
    if(!session.url) throw new Error("No checkout URL.");
    const {data:saved,error:updateError}=await db.from("offgrid_registrations").update({stripe_session_id:session.id,status:"pending_payment",updated_at:new Date().toISOString()}).eq("id",id).eq("test_mode",test).in("status",["checkout_started","pending_payment"]).or("stripe_session_id.is.null,stripe_session_id.eq."+session.id).select("id").maybeSingle();
    if(updateError) throw updateError;
    // Never give a customer a live payment URL unless its slot still belongs
    // to this registration and the exact Stripe session ID was persisted.
    if(!saved){
      if(session.status==="open"){try{await stripe.checkout.sessions.expire(session.id);}catch{/* webhook will reconcile */}}
      return NextResponse.json({error:"This checkout is no longer available. Please check your registration before paying."},{status:409});
    }
    return NextResponse.json({url:session.url});
  }catch(e){console.error("Offgrid checkout failed",e instanceof Error?e.name:"DB error");return NextResponse.json({error:"Could not start payment. Please retry or contact The Trailhead."},{status:500});}
}
