"use client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ADMISSION_PRICES, ARRIVAL_OPTIONS, SHIRT_DESIGNS, SHIRT_SIZES, calculateTotal, money, validateRegistration, type CampOption, type Guest, type Registration, type Shirt } from "../../../lib/offgrid";
const initialGuests:Guest[]=[{name:"",age:"paid"}];
export default function RegistrationForm({enabled}:{enabled:boolean}){
  const [name,setName]=useState(""),[email,setEmail]=useState(""),[phone,setPhone]=useState("");
  const [camp,setCamp]=useState<CampOption>("camping"),[guests,setGuests]=useState<Guest[]>(initialGuests);
  const [rigCount,setRigCount]=useState(1),[arrival,setArrival]=useState<Registration["arrival"]>("Friday"),[rideInterest,setRide]=useState<Registration["rideInterest"]>("none");
  const [shirts,setShirts]=useState<Shirt[]>([]),[design,setDesign]=useState<Shirt["design"]>(SHIRT_DESIGNS[0]),[size,setSize]=useState<Shirt["size"]>("M"),[quantity,setQuantity]=useState(1);
  const [cabinAck,setCabinAck]=useState(false),[terms,setTerms]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const attempt=useRef<{id:string;key:string}|null>(null);const inFlight=useRef(false);
  const total=calculateTotal({camp,guests,shirts});
  const setGuest=(index:number,patch:Partial<Guest>)=>setGuests(old=>old.map((g,i)=>i===index?{...g,...patch}:g));
  function addShirt(){
    if(!Number.isInteger(quantity)||quantity<1||quantity>50){setError("Enter a valid shirt quantity.");return;}
    const existing=shirts.find(s=>s.design===design&&s.size===size);
    if((existing?.quantity||0)+quantity>50||total.shirtCount+quantity>100){setError("For larger shirt orders, contact The Trailhead.");return;}
    setShirts(old=>existing?old.map(s=>s.design===design&&s.size===size?{...s,quantity:s.quantity+quantity}:s):[...old,{design,size,quantity}]);setError("");
  }
  async function submit(e:FormEvent){
    e.preventDefault();if(!enabled||inFlight.current)return;
    setError("");let registration:Registration;
    try{registration=validateRegistration({name,email,phone,camp,guests,rigCount,arrival,rideInterest,shirts,termsAccepted:terms,cabinAcknowledged:cabinAck});}catch(e){setError(e instanceof Error?e.message:"Please review your registration.");return;}
    inFlight.current=true;setBusy(true);
    const key=JSON.stringify(registration);
    // Keep a stable request reference for the same registration after network retries.
    try{
    if(!attempt.current||attempt.current.key!==key){
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key)))).map(v=>v.toString(16).padStart(2,"0")).join("");
      const storageKey="offgrid-attempt:"+hash;
      let id=crypto.randomUUID();
      try{
        const prior=sessionStorage.getItem(storageKey);
        if(prior)id=prior;
        else sessionStorage.setItem(storageKey,id);
      }catch{/* Checkout still works when session storage is disabled. */}
      attempt.current={id,key};
    }
      const response=await fetch("/api/offgrid/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId:attempt.current.id,registration})});
      const data=await response.json();
      if(!response.ok||!data.url)throw new Error(data.error||"Unable to start payment.");
      window.location.assign(data.url);
    }catch(e){setError(e instanceof Error?e.message:"Unable to start payment.");inFlight.current=false;setBusy(false);}
  }
  return <form className="th-offgrid-form" onSubmit={submit}>
    <fieldset><legend>1. Your contact details</legend><div className="th-offgrid-fields">
      <label>Primary registrant name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/></label>
      <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></label>
      <label>Phone number<input type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} required maxLength={40}/></label>
    </div></fieldset>
    <fieldset><legend>2. Choose your admission</legend><div className="th-offgrid-choice-grid">
      <label className={camp==="camping"?"selected":""}><input type="radio" name="camp" value="camping" checked={camp==="camping"} onChange={()=>setCamp("camping")}/> <strong>Reserved group camping + event</strong><span>${ADMISSION_PRICES.camping.solo / 100} solo · ${ADMISSION_PRICES.camping.duo / 100} for two · ${ADMISSION_PRICES.camping.additional / 100} each additional age 11+</span><small>Includes Friday and Saturday nights in our primitive field camping area reserved for Offgrid attendees.</small></label>
      <label className={camp==="cabin"?"selected":""}><input type="radio" name="camp" value="cabin" checked={camp==="cabin"} onChange={()=>setCamp("cabin")}/> <strong>Cabin guest admission only</strong><span>${ADMISSION_PRICES.cabin.solo / 100} solo · ${ADMISSION_PRICES.cabin.duo / 100} for two · ${ADMISSION_PRICES.cabin.additional / 100} each additional age 11+</span><small>Reserve and pay for cabin lodging directly with AOP.</small></label>
    </div>{camp==="cabin"&&<label className="th-offgrid-check"><input type="checkbox" checked={cabinAck} onChange={e=>setCabinAck(e.target.checked)} required/><span style={{flex:1,minWidth:0}}>I understand this admission does not reserve or pay for a cabin.</span></label>}
    <p>Children ages 10 and under are free. Optional trail fees: $20/day per person age 11+, paid directly to AOP.</p></fieldset>
    <fieldset><legend>3. Who is coming?</legend><p>Every attendee must be listed. Your admission includes you.</p>
      <div className="th-offgrid-guest"><strong>{name||"Primary registrant"}</strong><span>Age 11+ (adult registrant)</span></div>
      {guests.slice(1).map((g,index)=><div className="th-offgrid-fields th-offgrid-guest" key={index}>
        <label>Attendee {index+2} full name<input value={g.name} onChange={e=>setGuest(index+1,{name:e.target.value})} required maxLength={120}/></label>
        <label>Age group<select value={g.age} onChange={e=>setGuest(index+1,{age:e.target.value as Guest["age"]})}><option value="paid">Age 11+</option><option value="child">Age 10 and under (free)</option></select></label>
        <button type="button" className="th-offgrid-remove" onClick={()=>setGuests(old=>old.filter((_,i)=>i!==index+1))}>Remove</button></div>)}
      <button type="button" className="th-button th-button-secondary" disabled={guests.length>=50} onClick={()=>setGuests(old=>[...old,{name:"",age:"paid"}])}>+ Add attendee</button>
      <div className="th-offgrid-fields" style={{marginTop:16}}>
        <label>Number of rigs<input type="number" min={1} max={Math.max(1,total.paid)} value={rigCount} onChange={e=>setRigCount(Number(e.target.value))} required/></label>
        <label>Arrival day<select value={arrival} onChange={e=>setArrival(e.target.value as Registration["arrival"])}>{ARRIVAL_OPTIONS.map(a=><option key={a}>{a}</option>)}</select></label>
        <label>Guided ride interest<select value={rideInterest} onChange={e=>setRide(e.target.value as Registration["rideInterest"])}><option value="none">No ride / undecided</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option></select><small>Interest only, not a reservation. Sign up on-site at PSO check-in using the ride QR code. Vehicle requirements and separate park fees apply.</small></label>
      </div>
    </fieldset>
    <fieldset><legend>4. Optional shirt preorders</legend><p>$25 each. S-XXL. Event pickup only; final sale. Orders close February 20.</p>
      <div className="th-offgrid-fields">
        <label>Design<select value={design} onChange={e=>setDesign(e.target.value as Shirt["design"])}>{SHIRT_DESIGNS.map(d=><option key={d}>{d}</option>)}</select></label>
        <label>Size<select value={size} onChange={e=>setSize(e.target.value as Shirt["size"])}>{SHIRT_SIZES.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Quantity<input type="number" min={1} max={50} value={quantity} onChange={e=>setQuantity(Number(e.target.value))}/></label>
      </div><button type="button" className="th-button th-button-secondary" onClick={addShirt}>Add shirt</button>
      {shirts.map(s=><div className="th-offgrid-guest" key={s.design+s.size}><span>{s.quantity} × {s.design} · {s.size}</span><strong>{money(s.quantity*2500)}</strong><button type="button" className="th-offgrid-remove" onClick={()=>setShirts(old=>old.filter(v=>v.design!==s.design||v.size!==s.size))}>Remove</button></div>)}
    </fieldset>
    <fieldset><legend>5. Review and continue</legend>
      <div className="th-offgrid-total"><p>{total.paid} paid {total.paid===1?"attendee":"attendees"} · {total.children} {total.children===1?"child":"children"} (free)</p><div><span>Admission</span><strong>{money(total.admission)}</strong></div><div><span>Shirt preorders</span><strong>{money(total.merchandise)}</strong></div><div className="th-offgrid-total-final"><span>Total due</span><strong>{money(total.total)}</strong></div></div>
      <p>Admission cancellation requests receive a full refund within seven days of registration and no later than February 13 at 11:59 PM ET. Shirt preorders are final sale. Requests or changes: thetrailheadinfo@gmail.com. Registration and additional attendee changes close February 20 at 11:59 PM ET.</p>
      <label className="th-offgrid-check"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} required/><span style={{flex:1,minWidth:0}}>I acknowledge the <Link href="/thetrailhead/offgrid/rules" target="_blank" rel="noreferrer">event rules and registration terms</Link>, separate trail fees, the shirt final-sale policy, and the required AOP then PSO <Link href="/thetrailhead/offgrid/waiver" target="_blank" rel="noreferrer">paper waiver</Link> and wristband check-in.</span></label>
      <p role="alert" className="th-offgrid-error">{error}</p>
      <button className="th-button" type="submit" disabled={!enabled||busy}>{!enabled?"Payment disabled in preview":busy?"Preparing checkout…":"Save Registration & Continue to Payment"}</button>
    </fieldset>
  </form>;
}