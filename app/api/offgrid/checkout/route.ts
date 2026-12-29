import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { calculateTotal, isUuid, OFFGRID_SHIRT_PRICE, OFFGRID_TERMS_VERSION, validateRegistration } from "../../../lib/offgrid";
import { canCheckout, getOffgridDb, getOffgridStripe, isTestCheckout, offgridSiteUrl } from "../../../lib/offgrid-server";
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
    const {error:insertError}=await db.from("offgrid_registrations").insert({id,request_hash:fingerprint,terms_version:OFFGRID_TERMS_VERSION,payload,paid_count:price.paid,child_count:price.children,admission_cents:price.admission,shirt_cents:price.merchandise,total_cents:price.total,test_mode:test});
    if(insertError && insertError.code!=="23505") throw insertError;
    const {data:row,error:readError}=await db.from("offgrid_registrations").select("id,request_hash,status,total_cents,test_mode,stripe_session_id,created_at").eq("id",id).single();
    if(readError || !row) throw readError || new Error("Registration unavailable.");
    if(row.request_hash!==fingerprint || row.test_mode!==test || row.total_cents!==price.total) return NextResponse.json({error:"Registration details changed. Start a new checkout."},{status:409});
    if(row.status==="paid") return NextResponse.json({error:"This registration has already been paid."},{status:409});
    if(!["checkout_started","pending_payment"].includes(row.status)) return NextResponse.json({error:"This registration is no longer available. Contact The Trailhead."},{status:409});
    if(row.stripe_session_id){
      const prior=await stripe.checkout.sessions.retrieve(row.stripe_session_id);
      if(prior.status==="open" && prior.url) return NextResponse.json({url:prior.url});
      return NextResponse.json({error:"This checkout is complete or expired. Contact The Trailhead before starting another payment."},{status:409});
    }
    const lineItems=[{quantity:1,price_data:{currency:"usd",unit_amount:price.admission,product_data:{name:`Offgrid 2027 – ${payload.camp==="camping"?"Field camping + admission":"Cabin guest admission only"} (${price.paid} ages 11+, ${price.children} children)`}}},...payload.shirts.map(s=>({quantity:s.quantity,price_data:{currency:"usd",unit_amount:OFFGRID_SHIRT_PRICE,product_data:{name:`${s.design} shirt – ${s.size} (event pickup, final sale)`}}}))];
    const session=await stripe.checkout.sessions.create({mode:"payment",payment_method_types:["card"],line_items:lineItems,customer_email:payload.email,client_reference_id:id,metadata:{purpose:"offgrid_2027",registration_id:id,terms_version:OFFGRID_TERMS_VERSION},payment_intent_data:{metadata:{purpose:"offgrid_2027",registration_id:id}},success_url:base+"/thetrailhead/offgrid/confirmation?session_id={CHECKOUT_SESSION_ID}",cancel_url:base+"/thetrailhead/offgrid/register?cancelled=1",expires_at:Math.floor(Date.parse(row.created_at)/1000)+3600},{idempotencyKey:"offgrid-checkout-"+id});
    if(!session.url) throw new Error("No checkout URL.");
    const {error:updateError}=await db.from("offgrid_registrations").update({stripe_session_id:session.id,status:"pending_payment",updated_at:new Date().toISOString()}).eq("id",id).in("status",["checkout_started","pending_payment"]);
    if(updateError) throw updateError;
    return NextResponse.json({url:session.url});
  }catch(e){console.error("Offgrid checkout failed",e instanceof Error?e.name:"DB error");return NextResponse.json({error:"Could not start payment. Please retry or contact The Trailhead."},{status:500});}
}
