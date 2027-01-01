"use client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import ShirtDesignPicker from "./ShirtDesignPicker";
import { OffgridRegistrationStatus, useOffgridAvailability } from "../OffgridCapacity";
import { ADMISSION_PRICES, CAMP_OPTIONS, CAMP_LABELS, SETUP_OPTIONS, SETUP_LABELS, DINNER_PRICES, SHIRT_DESIGNS, SHIRT_SIZES, calculateTotal, money, validateRegistration, type CampOption, type CampingOption, type CampingSetup, type Guest, type Registration, type Shirt } from "../../../lib/offgrid";
const initialGuests:Guest[]=[{name:"",age:"paid"}];
export default function RegistrationForm({enabled}:{enabled:boolean}){
  const [name,setName]=useState(""),[email,setEmail]=useState(""),[phone,setPhone]=useState("");
  const [camping,setCamping]=useState<CampingOption>("both"),[guests,setGuests]=useState<Guest[]>(initialGuests);
  const [lodging,setLodging]=useState(false),[lodgingReservationName,setLodgingReservationName]=useState(""),[lodgingArrival,setLodgingArrival]=useState<Registration["arrival"]>("Friday");
  const camp:CampOption=lodging?"lodging":camping;
  const rigCount=1;
  const {availability,refresh}=useOffgridAvailability();
  const confirmedSoldOut=availability==="sold_out";
  const arrival:Registration["arrival"]=lodging?lodgingArrival:camp==="saturday"?"Saturday":"Friday";
  const [rideInterest,setRide]=useState<Registration["rideInterest"]>("none");
  const [shirts,setShirts]=useState<Shirt[]>([]),[design,setDesign]=useState<Shirt["design"]>(SHIRT_DESIGNS[0]),[size,setSize]=useState<Shirt["size"]>("M"),[quantity,setQuantity]=useState(1);
  const [setup,setSetup]=useState<CampingSetup>("vehicle"),[trailerLength,setTrailerLength]=useState(12);
  const [adultMeals,setAdultMeals]=useState(0),[childMeals,setChildMeals]=useState(0);
  const dinner={adult:Math.min(adultMeals,guests.filter(g=>g.age==="paid").length),child:Math.min(childMeals,guests.filter(g=>g.age==="child").length)};
  const [terms,setTerms]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const attempt=useRef<{id:string;key:string}|null>(null);const inFlight=useRef(false);
  const total=calculateTotal({camp,guests,shirts,dinner});
  const setGuest=(index:number,patch:Partial<Guest>)=>setGuests(old=>old.map((g,i)=>i===index?{...g,...patch}:g));
  function addShirt(){
    if(!Number.isInteger(quantity)||quantity<1||quantity>50){setError("Enter a valid shirt quantity.");return;}
    const existing=shirts.find(s=>s.design===design&&s.size===size);
    if((existing?.quantity||0)+quantity>50||total.shirtCount+quantity>100){setError("For larger shirt orders, contact The Trailhead.");return;}
    setShirts(old=>existing?old.map(s=>s.design===design&&s.size===size?{...s,quantity:s.quantity+quantity}:s):[...old,{design,size,quantity}]);setError("");
  }
  async function submit(e:FormEvent){
    e.preventDefault();if(!enabled||confirmedSoldOut||inFlight.current)return;
    setError("");let registration:Registration;
    try{registration=validateRegistration({name,email,phone,camp,guests,rigCount,arrival,rideInterest,shirts,termsAccepted:terms,setup:lodging?"lodging":setup,lodgingReservationName:lodging?lodgingReservationName:undefined,trailerLength:!lodging&&setup==="trailer"?trailerLength:null,dinner});}catch(e){setError(e instanceof Error?e.message:"Please review your registration.");return;}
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
      if(!response.ok||!data.url){
        if(data.code==="checkout_expired"){
          const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key)))).map(v=>v.toString(16).padStart(2,"0")).join("");
          try{sessionStorage.removeItem("offgrid-attempt:"+hash);}catch{/* no session storage */}
          attempt.current=null;
        }
        void refresh();
        throw new Error(data.error||"Unable to start payment.");
      }
      window.location.assign(data.url);
    }catch(e){setError(e instanceof Error?e.message:"Unable to start payment.");inFlight.current=false;setBusy(false);}
  }
  return <form className="th-offgrid-form" onSubmit={submit}>
    <OffgridRegistrationStatus availability={availability}/>
    <fieldset><legend>1. Your contact details</legend><div className="th-offgrid-fields">
      <label>Primary registrant name<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/></label>
      <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></label>
      <label>Phone number<input type="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} required maxLength={40}/></label>
    </div></fieldset>
    <fieldset><legend>2. {lodging?"Lodging guest admission":"Choose your camping nights"}</legend>
    {!lodging&&<div className="th-offgrid-choice-grid">
      {CAMP_OPTIONS.map(option=><label key={option} className={camping===option?"selected":""}><input type="radio" name="camp" value={option} checked={camping===option} onChange={()=>setCamping(option)}/><strong>{CAMP_LABELS[option]}</strong><span>${ADMISSION_PRICES[option].solo / 100} solo · ${ADMISSION_PRICES[option].duo / 100} for two</span><small>${ADMISSION_PRICES[option].additional / 100} each additional guest age 12+. Private open field camping and event activities.</small></label>)}
    </div>}
    <label className="th-offgrid-check" style={{marginTop:12}}><input type="checkbox" checked={lodging} onChange={e=>setLodging(e.target.checked)}/><span>Already booked private accommodations at Skeenah?</span></label>
    {lodging&&<div className="th-offgrid-fields" style={{marginTop:12}}><div><strong>Full weekend event admission</strong><p>$30 solo · $50 for two · $15 per additional guest age 12+. Private accommodations must be booked and paid directly through Skeenah. This pass does not reserve lodging or camping.</p></div><label>Name on your Skeenah lodging reservation<input value={lodgingReservationName} onChange={e=>setLodgingReservationName(e.target.value)} required maxLength={120}/></label></div>}
    <p>Children under 12 attend free. Please register every attendee. Each booking reserves one attendee rig spot for the entire event.</p>
    {!lodging&&<div className="th-offgrid-fields"><label>Camping setup<select value={setup} onChange={e=>setSetup(e.target.value as CampingSetup)}>{SETUP_OPTIONS.map(option=><option value={option} key={option}>{SETUP_LABELS[option]}</option>)}</select><small>Helps us plan camping space. No RV hookups included.</small></label>{setup==="trailer"&&<label>Total trailer length (feet)<input type="number" min={1} max={40} step={1} required value={trailerLength} onChange={e=>setTrailerLength(Number(e.target.value))}/></label>}</div>}</fieldset>
    <fieldset><legend>3. Who is coming?</legend><p>Every attendee must be listed. Your admission includes you.</p>
      <div className="th-offgrid-guest"><strong>{name||"Primary registrant"}</strong><span>Age 12+ (adult registrant)</span></div>
      {guests.slice(1).map((g,index)=><div className="th-offgrid-fields th-offgrid-guest" key={index}>
        <label>Attendee {index+2} full name<input value={g.name} onChange={e=>setGuest(index+1,{name:e.target.value})} required maxLength={120}/></label>
        <label>Age group<select value={g.age} onChange={e=>setGuest(index+1,{age:e.target.value as Guest["age"]})}><option value="paid">Age 12+</option><option value="child">Under 12 (free)</option></select></label>
        <button type="button" className="th-offgrid-remove" onClick={()=>setGuests(old=>old.filter((_,i)=>i!==index+1))}>Remove</button></div>)}
      <button type="button" className="th-button th-button-secondary" disabled={guests.length>=50} onClick={()=>setGuests(old=>[...old,{name:"",age:"paid"}])}>+ Add attendee</button>
      <div className="th-offgrid-fields" style={{marginTop:16}}>
        <div><strong>One attendee rig</strong><p>Register any additional rig separately so each rig has its own spot.</p></div>
        {lodging?<label>Arrival day<select value={lodgingArrival} onChange={e=>setLodgingArrival(e.target.value as Registration["arrival"])}><option>Friday</option><option>Saturday</option></select></label>:<div><strong>Arrival day</strong><p>{arrival}</p></div>}
        <label>Guided ride interest<select value={rideInterest} onChange={e=>setRide(e.target.value as Registration["rideInterest"])}><option value="none">No ride / undecided</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option></select><small>Interest only, not a reservation. Sign up on-site at PSO check-in using the ride QR code. Routes and vehicle requirements will be shared closer to the event. Optional rides may have separate fees if applicable.</small></label>
      </div>
    </fieldset>
    <fieldset><legend>4. Optional Saturday chili dinner</legend><p>Preorder ground beef and three-bean chili with toppings, crackers and a cookie. Bring your own beverages. Dinner is optional, and you're welcome to prepare your own meal.</p><div className="th-offgrid-fields">
      <label>Meals for ages 12+ ({money(DINNER_PRICES.adult)} each)<select value={dinner.adult} onChange={e=>setAdultMeals(Number(e.target.value))}>{Array.from({length:total.paid+1},(_,n)=><option key={n} value={n}>{n}</option>)}</select></label>
      <label>Meals for children under 12 ({money(DINNER_PRICES.child)} each)<select value={dinner.child} onChange={e=>setChildMeals(Number(e.target.value))}>{Array.from({length:total.children+1},(_,n)=><option key={n} value={n}>{n}</option>)}</select></label>
    </div></fieldset>
    <fieldset><legend>5. Optional shirt preorders</legend><p>$25 each. S-XXL. Event pickup only; final sale. Orders close February 20.</p>
      <ShirtDesignPicker design={design} onChange={setDesign}/>
      <div className="th-offgrid-fields">
        <label>Size<select value={size} onChange={e=>setSize(e.target.value as Shirt["size"])}>{SHIRT_SIZES.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Quantity<input type="number" min={1} max={50} value={quantity} onChange={e=>setQuantity(Number(e.target.value))}/></label>
      </div><button type="button" className="th-button th-button-secondary" onClick={addShirt}>Add shirt</button>
      {shirts.map(s=><div className="th-offgrid-guest" key={s.design+s.size}><span>{s.quantity} × {s.design} · {s.size}</span><strong>{money(s.quantity*2500)}</strong><button type="button" className="th-offgrid-remove" onClick={()=>setShirts(old=>old.filter(v=>v.design!==s.design||v.size!==s.size))}>Remove</button></div>)}
    </fieldset>
    <fieldset><legend>6. Review and continue</legend>
      <div className="th-offgrid-total"><p>{total.paid} paid {total.paid===1?"attendee":"attendees"} · {total.children} {total.children===1?"child":"children"} (free)</p><div><span>{lodging?"Weekend event admission":"Admission & camping"}</span><strong>{money(total.admission)}</strong></div><div><span>Optional chili dinner</span><strong>{money(total.dinner)}</strong></div><div><span>Shirt preorders</span><strong>{money(total.merchandise)}</strong></div><div className="th-offgrid-total-final"><span>Total due</span><strong>{money(total.total)}</strong></div></div>
      <p>Admission and dinner cancellation requests receive a full refund within seven days of registration and no later than February 13 at 11:59 PM ET. Shirt preorders are final sale. Requests or changes: thetrailheadinfo@gmail.com. Registration and additional attendee changes close February 20 at 11:59 PM ET.</p>
      <label className="th-offgrid-check"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} required/><span style={{flex:1,minWidth:0}}>I acknowledge the <Link href="/thetrailhead/offgrid/rules" target="_blank" rel="noreferrer">event rules and registration terms</Link>, the optional ride fee notice, the shirt final-sale policy, and the required PSO <Link href="/thetrailhead/offgrid/waiver" target="_blank" rel="noreferrer">paper waiver</Link> and wristband check-in.</span></label>
      <p role="alert" className="th-offgrid-error">{error}</p>
      <button className="th-button" type="submit" disabled={!enabled||busy||confirmedSoldOut}>{!enabled?"Payment disabled in preview":confirmedSoldOut?"Sold out":busy?"Preparing checkout…":"Save Registration & Continue to Payment"}</button>
    </fieldset>
  </form>;
}