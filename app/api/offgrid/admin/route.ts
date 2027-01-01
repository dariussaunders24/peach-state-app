import { NextResponse } from "next/server";
import { randomUUID,createHash } from "node:crypto";
import { requireOffgridAdmin,isTestCheckout,getOffgridAvailability,isOffgridCapacityFull } from "../../../lib/offgrid-server";
import { validateRegistration,isUuid,OFFGRID_TERMS_VERSION,OFFGRID_CLOSE,calculateTotal } from "../../../lib/offgrid";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(status:number,data:object)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function GET(req:Request){
  try{
    const admin=await requireOffgridAdmin(req);if(!admin)return reply(403,{error:"Administrator access required."});
    const {data,error}=await admin.db.from("offgrid_registrations").select("id,created_at,updated_at,payload,paid_count,child_count,admission_cents,shirt_cents,total_cents,status,role,test_mode,paid_at,confirmation_sent_at,checkins,shirt_picked_up,admin_notes,refunded_cents").order("created_at",{ascending:false});
    if(error)throw error;
    return reply(200,{registrations:data||[],availability:await getOffgridAvailability(admin.db)});
  }catch{return reply(500,{error:"Could not load registrations."});}
}
export async function POST(req:Request){
  try{
    const admin=await requireOffgridAdmin(req);if(!admin)return reply(403,{error:"Administrator access required."});
    const body=await req.json();
    if(!["vendor","instructor"].includes(body.role))return reply(400,{error:"Choose vendor or instructor."});
    const payload=validateRegistration({name:body.name,email:body.email,phone:body.phone,camp:"both",guests:[{name:body.name,age:"paid"}],rigCount:1,arrival:body.arrival||"Friday",rideInterest:"none",shirts:[],termsAccepted:true,setup:"vehicle",trailerLength:null,dinner:{adult:0,child:0}});
    const id=randomUUID();
    const {error}=await admin.db.from("offgrid_registrations").insert({id,request_hash:createHash("sha256").update(JSON.stringify(payload)).digest("hex"),terms_version:OFFGRID_TERMS_VERSION,payload,paid_count:1,child_count:0,admission_cents:0,shirt_cents:0,total_cents:0,status:"complimentary",role:body.role,test_mode:isTestCheckout()});
    if(error)throw error;
    return reply(201,{id});
  }catch(e){return reply(400,{error:e instanceof Error?e.message:"Could not create complimentary record."});}
}
export async function PATCH(req:Request){
  try{
    const admin=await requireOffgridAdmin(req);if(!admin)return reply(403,{error:"Administrator access required."});
    const body=await req.json();
    if(!isUuid(body.id)||typeof body.updatedAt!=="string")return reply(400,{error:"Invalid record."});
    const {data:row,error}=await admin.db.from("offgrid_registrations").select("id,payload,status,checkins,updated_at,shirt_cents,total_cents,refunded_cents,paid_at").eq("id",body.id).single();
    if(error||!row)return reply(404,{error:"Registration not found."});
    if(row.updated_at!==body.updatedAt)return reply(409,{error:"Record changed. Refresh and retry."});
    const update:Record<string,unknown>={updated_at:new Date().toISOString()};
    const eligible=["paid","complimentary","partially_refunded"].includes(row.status);
    if(body.action==="edit_details"){
      if(!eligible)return reply(400,{error:"Only confirmed or complimentary registrations can be edited."});
      if(Date.now()>=Date.parse(OFFGRID_CLOSE))return reply(400,{error:"Registration changes have closed."});
      if(Array.isArray(row.checkins)&&row.checkins.some(c=>c.aop||c.waiver||c.wristband))return reply(400,{error:"This registration has started check-in. Do not alter the attendee roster after check-in."});
      const details=body.details;
      if(!details||typeof details!=="object"||Array.isArray(details))return reply(400,{error:"Invalid registration details."});
      let revised;
      try{
        revised=validateRegistration({
          ...row.payload,
          name:details.name,email:details.email,phone:details.phone,
          guests:details.guests,rigCount:details.rigCount,
          arrival:details.arrival,rideInterest:details.rideInterest,setup:details.setup,trailerLength:details.trailerLength,
          lodgingReservationName:details.lodgingReservationName ?? row.payload.lodgingReservationName,
        });
      }catch(e){return reply(400,{error:e instanceof Error?e.message:"Invalid details."});}
      const oldTotals=calculateTotal(row.payload),newTotals=calculateTotal(revised);
      if(newTotals.paid!==oldTotals.paid||newTotals.admission!==oldTotals.admission||newTotals.merchandise!==oldTotals.merchandise||newTotals.dinner!==oldTotals.dinner)return reply(400,{error:"Paid attendee count, dinner quantities or price cannot be changed here. Process and verify the payment or refund separately."});
      if(row.status==="complimentary"&&revised.guests.length!==1)return reply(400,{error:"Complimentary vendor and instructor registrations cover one representative."});
      update.payload=revised;
      update.paid_count=newTotals.paid;
      update.child_count=newTotals.children;
      update.checkins=[];
    }else if(body.action==="checkin"){
      if(!eligible)return reply(400,{error:"Payment/complimentary admission required before check-in."});
      if(!Number.isInteger(body.index)||body.index<0||body.index>=row.payload.guests.length)return reply(400,{error:"Invalid attendee."});
      if(!["aop","waiver","wristband"].includes(body.field)||typeof body.value!=="boolean")return reply(400,{error:"Invalid check-in update."});
      const checkins=Array.isArray(row.checkins)?[...row.checkins]:[];
      while(checkins.length<row.payload.guests.length)checkins.push({aop:false,waiver:false,wristband:false});
      const next={...checkins[body.index],[body.field]:body.value};
      if(body.field==="wristband"&&body.value&&(!next.aop||!next.waiver))return reply(400,{error:"Verify attendee arrival and paper waiver/consent before issuing a wristband."});
      if(!next.aop||!next.waiver)next.wristband=false;
      checkins[body.index]=next;update.checkins=checkins;
    }else if(body.action==="shirt_pickup"){
      const retainedShirts=Boolean(row.paid_at)&&row.shirt_cents>0&&row.total_cents-row.refunded_cents>=row.shirt_cents;
      if(!retainedShirts||typeof body.value!=="boolean")return reply(400,{error:"No fully paid shirt order."});
      update.shirt_picked_up=body.value;
    }else if(body.action==="note"){
      if(typeof body.value!=="string"||body.value.length>2000)return reply(400,{error:"Note is too long."});
      update.admin_notes=body.value.trim()||null;
    }else if(body.action==="review"){
      if(!["paid","partially_refunded","review_required"].includes(row.status))return reply(400,{error:"Only paid records can be flagged for review."});
      // This is a manual review flag only; never sends money or alters Stripe transactions.
      update.status="review_required";
      if(typeof body.value==="string"&&body.value.trim()&&body.value.length<=2000)update.admin_notes=body.value.trim();
    }else return reply(400,{error:"Unknown action."});
    const {data:changed,error:updateError}=await admin.db.from("offgrid_registrations").update(update).eq("id",body.id).eq("updated_at",body.updatedAt).select("id");
    if(isOffgridCapacityFull(updateError))return reply(409,{error:"No attendee rig spots are currently available."});
    if(updateError)throw updateError;
    if(!changed?.length)return reply(409,{error:"Record changed. Refresh and retry."});
    return reply(200,{ok:true});
  }catch{return reply(500,{error:"Could not update registration."});}
}
