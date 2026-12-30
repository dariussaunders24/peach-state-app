import Link from "next/link";
import OffgridRegistrationForm from "./RegistrationForm";
import { registrationWindow } from "../../../lib/offgrid";
import { canCheckout, isTestCheckout } from "../../../lib/offgrid-server";
export const dynamic="force-dynamic";
export default function OffgridRegisterPage() {
  const test=isTestCheckout(), checkout=canCheckout(), preview=process.env.NODE_ENV==="development";
  const showForm=checkout||preview;
  return <div className="th-page th-offgrid-page">
    <section className="th-section">
      <Link className="th-text-link" href="/thetrailhead/offgrid">Back to Offgrid</Link>
      <p className="th-eyebrow">March 5-7, 2027 · Adventure Off Road Park</p>
      <h1 className="th-section-title">Offgrid registration</h1>
      {showForm?<><p className="th-section-description">Register everyone in your party, including children. Camping passes include two nights in a designated field camping area reserved exclusively for Offgrid attendees. Saturday chili dinner and weekend activities are included; trail fees are paid separately to AOP.</p>
      {(!checkout||test)&&<p className="th-status" role="status">{test?"Test mode. Use Stripe test cards only. No real payments.":"Private development preview. Payment is disabled."}</p>}
      <OffgridRegistrationForm enabled={checkout}/></>:<p className="th-status">{registrationWindow()==="closed"?"Registration closed February 20. No admission sales at the gate.":"Registration opens January 10 at 10 AM Eastern. Advance registration only."}</p>}
    </section>
  </div>;
}