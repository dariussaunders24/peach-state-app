import { NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";
import { isUuid, money, OFFGRID_EMAIL, CAMP_LABELS, SETUP_LABELS, DINNER_PRICES, OFFGRID_VENUE, OFFGRID_ADDRESS, Registration } from "../../../lib/offgrid";
import { getOffgridDb, getOffgridStripe, isTestCheckout } from "../../../lib/offgrid-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>NextResponse.json(body,{status});
export async function POST(req:Request) {
  const signature=req.headers.get("stripe-signature"), secret=process.env.OFFGRID_STRIPE_WEBHOOK_SECRET;
  if(!signature || !secret) return reply(400,{error:"Webhook signature unavailable."});
  let event:Stripe.Event;
  try {
    event=getOffgridStripe().webhooks.constructEvent(await req.text(),signature,secret);
  } catch {return reply(400,{error:"Invalid webhook."});}
  if(event.type==="charge.refunded"){
    const charge=event.data.object as Stripe.Charge;
    const intentId=typeof charge.payment_intent==="string"?charge.payment_intent:charge.payment_intent?.id;
    if(!intentId) return reply(200,{received:true});
    try{
      const db=getOffgridDb();
      const refundFields="id,status,test_mode,admission_cents,total_cents,refunded_cents,stripe_payment_intent,paid_at";
      const lookup=await db.from("offgrid_registrations").select(refundFields).eq("stripe_payment_intent",intentId).maybeSingle();
      if(lookup.error) throw lookup.error;
      let row=lookup.data;
      // Stripe does not guarantee event ordering. If the signed refund arrives
      // before checkout completion, Charge metadata copied from our PaymentIntent
      // lets us find the existing reservation without waiting on its paid webhook.
      if(!row && charge.metadata?.purpose==="offgrid_2027" && isUuid(charge.metadata.registration_id)){
        const fallback=await db.from("offgrid_registrations").select(refundFields).eq("id",charge.metadata.registration_id).maybeSingle();
        if(fallback.error||!fallback.data)throw fallback.error||new Error("Offgrid refund registration missing.");
        row=fallback.data;
      }
      if(!row) return reply(200,{received:true}); // other PSO products use their own payment records
      if(row.test_mode!==isTestCheckout()||charge.livemode===row.test_mode||charge.currency!=="usd"||charge.amount!==row.total_cents||charge.amount_refunded>row.total_cents||!charge.paid||(row.stripe_payment_intent&&row.stripe_payment_intent!==intentId)) return reply(400,{error:"Refund reference mismatch."});
      if(charge.amount_refunded<=row.refunded_cents)return reply(200,{received:true});
      const status=charge.amount_refunded>=row.admission_cents?"refunded":"review_required";
      const {error:updateError}=await db.from("offgrid_registrations").update({status,stripe_payment_intent:intentId,paid_at:row.paid_at||new Date(charge.created*1000).toISOString(),refunded_cents:charge.amount_refunded,updated_at:new Date().toISOString()}).eq("id",row.id).lt("refunded_cents",charge.amount_refunded);
      if(updateError)throw updateError;
      return reply(200,{received:true});
    }catch{return reply(500,{error:"Refund synchronization failed; retry required."});}
  }
  if(!["checkout.session.completed","checkout.session.async_payment_succeeded","checkout.session.expired"].includes(event.type)) return reply(200,{received:true});
  const s=event.data.object as Stripe.Checkout.Session;
  const id=s.metadata?.registration_id;
  if(s.metadata?.purpose!=="offgrid_2027" || !isUuid(id) || s.client_reference_id!==id) return reply(200,{received:true});
  try {
    const db=getOffgridDb();
    const {data:row,error}=await db.from("offgrid_registrations").select("*").eq("id",id).single();
    if(error || !row) throw error || new Error("Registration missing.");
    if(row.test_mode!==isTestCheckout() || s.livemode===row.test_mode || (row.stripe_session_id && row.stripe_session_id!==s.id)) return reply(400,{error:"Payment reference mismatch."});
    if(event.type==="checkout.session.expired"){
      if(s.status!=="expired" || s.payment_status==="paid")return reply(400,{error:"Unverified checkout expiry."});
      const {error:expireError}=await db.from("offgrid_registrations").update({status:"expired",stripe_session_id:s.id,updated_at:new Date().toISOString()}).eq("id",id).in("status",["checkout_started","pending_payment"]);
      if(expireError) throw expireError;
      return reply(200,{received:true});
    }
    if(s.payment_status!=="paid") return reply(200,{received:true});
    if(s.mode!=="payment" || s.currency!=="usd" || s.amount_total!==row.total_cents){
      console.error("Offgrid webhook amount mismatch");
      return reply(400,{error:"Payment amount mismatch."});
    }
    if(["complimentary","refunded","partially_refunded","review_required"].includes(row.status)) return reply(200,{received:true});
    if(row.status==="expired")console.error("Offgrid unexpected payment after definitive expiry; review immediately.");
    if(row.status!=="paid"){
      const {error:paidError}=await db.from("offgrid_registrations").update({status:"paid",stripe_session_id:s.id,stripe_payment_intent:typeof s.payment_intent==="string"?s.payment_intent:s.payment_intent?.id||null,paid_at:new Date(event.created*1000).toISOString(),updated_at:new Date().toISOString()}).eq("id",id).in("status",["checkout_started","pending_payment","expired"]);
      if(paidError) throw paidError;
    }
    const {data:paidRow,error:readError}=await db.from("offgrid_registrations").select("status,payload,confirmation_sent_at,admission_cents,shirt_cents,total_cents").eq("id",id).single();
    if(readError||!paidRow)throw readError||new Error("Missing paid record.");
    if(paidRow.status!=="paid"||paidRow.confirmation_sent_at) return reply(200,{received:true});
    // Test checkouts never send real customer mail unless a designated test inbox is set.
    const testRecipient=process.env.OFFGRID_TEST_EMAIL_TO;
    if(isTestCheckout()&&!testRecipient) return reply(200,{received:true,testEmailSkipped:true});
    const from=process.env.OFFGRID_EMAIL_FROM;
    if(!from || !process.env.RESEND_API_KEY) throw new Error("Offgrid email configuration missing.");
    const payload=paidRow.payload as Registration;
    const paid=payload.guests.filter(g=>g.age==="paid").length,children=payload.guests.length-paid;
    const dinner=payload.dinner?.adult*DINNER_PRICES.adult+payload.dinner?.child*DINNER_PRICES.child || 0;
    const lines=[
      "Thanks for registering for The Trailhead: Offgrid!",
      "Registration ID: "+id,
      "March 5-7, 2027 | "+OFFGRID_VENUE+", "+OFFGRID_ADDRESS,
      ...(payload.camp==="lodging" ? ["Admission: full weekend, lodging booked separately with Skeenah.", "Lodging reservation name: "+payload.lodgingReservationName, "This receipt is not a lodging reservation."] : ["Camping: "+(CAMP_LABELS[payload.camp]||payload.camp), "Setup: "+(SETUP_LABELS[payload.setup]||"Not specified")+(payload.trailerLength?" ("+payload.trailerLength+" ft trailer)":"")]),
      `Guests: ${paid} ages 12+, ${children} children under 12`,
      (payload.camp==="lodging"?"Weekend admission: ":"Admission / camping: ")+money(paidRow.admission_cents-dinner),
      "Optional dinner: "+money(dinner)+` (${payload.dinner?.adult||0} age 12+, ${payload.dinner?.child||0} under 12)`,
      "Shirt preorders: "+money(paidRow.shirt_cents),
      ...payload.shirts.map(s=>`${s.quantity} × ${s.design}, size ${s.size} - event pickup, final sale`),
      "Total paid: "+money(paidRow.total_cents),
      "Check in with PSO, sign paper waivers/guardian consent and collect wristbands. Detailed arrival instructions will be provided before the event.",
      "Bring your own beverages and other meals. Activities are optional; ride interest is not a reservation. Sign up on-site at PSO check-in. Some optional rides may have separate fees.",
      "Admission and dinner refund requests: within seven days of registration and no later than February 13 at 11:59 PM ET. Shirt preorders are final sale. Changes/additional passengers through February 20 at 11:59 PM ET.",
      "Questions or changes: "+OFFGRID_EMAIL,
      "See the current event page for the program, park rules and updates."
    ];
    const resend=new Resend(process.env.RESEND_API_KEY);
    const {error:emailError}=await resend.emails.send({from,to:testRecipient&&isTestCheckout()?testRecipient:payload.email,replyTo:OFFGRID_EMAIL,subject:(isTestCheckout()?"[TEST] ":"")+"Offgrid 2027 registration confirmed",text:lines.join("\n\n")},{idempotencyKey:"offgrid-confirmation-"+id});
    if(emailError) throw emailError;
    const {error:sentError}=await db.from("offgrid_registrations").update({confirmation_sent_at:new Date().toISOString()}).eq("id",id).is("confirmation_sent_at",null);
    if(sentError) throw sentError;
    return reply(200,{received:true});
  }catch(e){console.error("Offgrid webhook processing failed",e instanceof Error?e.name:"Service error");return reply(500,{error:"Unable to process event; retry required."});}
}
