import Link from "next/link";
import { getOffgridDb, getOffgridStripe } from "../../../lib/offgrid-server";
export const dynamic="force-dynamic";
export default async function Confirmation({searchParams}:{searchParams:Promise<{session_id?:string}>}){
  const {session_id:id}=await searchParams;
  let paid=false;
  if(id&&/^cs_(test|live)_[a-zA-Z0-9]+$/.test(id)){
    try{
      const session=await getOffgridStripe().checkout.sessions.retrieve(id);
      const registrationId=session.metadata?.registration_id;
      if(session.metadata?.purpose==="offgrid_2027"&&session.payment_status==="paid"&&registrationId){
        const {data}=await getOffgridDb().from("offgrid_registrations").select("status,stripe_session_id").eq("id",registrationId).single();
        paid=data?.status==="paid"&&data.stripe_session_id===id;
      }
    }catch{/* Do not disclose payment or personal records to the browser. */}
  }
  return <div className="th-page th-offgrid-page"><section className="th-section"><p className="th-eyebrow">The Trailhead: Offgrid</p><h1 className="th-section-title">{paid?"Registration confirmed":"Payment confirmation pending"}</h1><p>{paid?"Thank you! Watch for your registration confirmation email with check-in instructions.":"If you have completed payment, please allow time for verification and your confirmation email. Do not pay a second time. Contact thetrailheadinfo@gmail.com with any questions."}</p><Link href="/thetrailhead/offgrid" className="th-button">Return to Offgrid</Link></section></div>;
}
