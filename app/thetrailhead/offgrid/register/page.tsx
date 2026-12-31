import Link from "next/link";
import OffgridRegistrationForm from "./RegistrationForm";
import OffgridCapacityCounter from "../OffgridCapacity";
import { registrationWindow } from "../../../lib/offgrid";
import { canCheckout, isTestCheckout } from "../../../lib/offgrid-server";
export const dynamic="force-dynamic";
export default function OffgridRegisterPage() {
  const test=isTestCheckout(), checkout=canCheckout(), preview=process.env.NODE_ENV==="development";
  const showForm=checkout||preview;
  return <div className="th-page th-offgrid-page">
    <section className="th-section">
      <Link className="th-text-link" href="/thetrailhead/offgrid">Back to Offgrid</Link>
      <p className="th-eyebrow">March 5-7, 2027 · Skeenah Creek Campground & Mill</p>
      <h1 className="th-section-title">Offgrid registration</h1>
      {!showForm&&<OffgridCapacityCounter/>}
      {showForm?<><p className="th-section-description">One registration covers one rig. Register everyone in your rig, including children. Limited to 40 attendee rigs. Choose Friday, Saturday or both nights of private open field camping in Suches, Georgia. Children under 12 attend free. Weekend activities are optional, with chili dinner and shirt preorders available separately.</p>
      {(!checkout||test)&&<p className="th-status" role="status">{test?"Test mode. Use Stripe test cards only. No real payments.":"Private development preview. Payment is disabled."}</p>}
      <OffgridRegistrationForm enabled={checkout}/></>:<p className="th-status">{registrationWindow()==="closed"?"Registration closed February 20. No admission sales at the gate.":"Registration opens January 10 at 10 AM Eastern. Advance registration only."}</p>}
    </section>
  </div>;
}