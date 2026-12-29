"use client";
import { useCallback,useEffect,useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { money,type Registration } from "../../lib/offgrid";
type Checkin={aop:boolean;waiver:boolean;wristband:boolean};
type Row={id:string;created_at:string;updated_at:string;payload:Registration;paid_count:number;child_count:number;admission_cents:number;shirt_cents:number;total_cents:number;status:string;role:string;test_mode:boolean;paid_at:string|null;confirmation_sent_at:string|null;checkins:Checkin[];shirt_picked_up:boolean;admin_notes:string|null;refunded_cents:number};
const eligible=(r:Row)=>["paid","complimentary","partially_refunded"].includes(r.status);
const retainedShirts=(r:Row)=>Boolean(r.paid_at)&&r.shirt_cents>0&&r.total_cents-r.refunded_cents>=r.shirt_cents;
const cell=(value:unknown)=>{let s=String(value??""); if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
export default function OffgridAdminPage(){
  const [rows,setRows]=useState<Row[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState(false),[showTest,setShowTest]=useState(false),[search,setSearch]=useState(""),[status,setStatus]=useState("all");
  const [showComp,setShowComp]=useState(false),[role,setRole]=useState("vendor"),[name,setName]=useState(""),[email,setEmail]=useState(""),[phone,setPhone]=useState("");
  const [editingId,setEditingId]=useState<string|null>(null),[editDraft,setEditDraft]=useState<Registration|null>(null);
  const call=useCallback(async(method="GET",body?:object)=>{
    const {data:{session}}=await supabase.auth.getSession();
    if(!session?.access_token)throw new Error("Sign in as an administrator.");
    const resp=await fetch("/api/offgrid/admin",{method,headers:{Authorization:"Bearer "+session.access_token,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
    const result=await resp.json();if(!resp.ok)throw new Error(result.error||"Request failed.");return result;
  },[]);
  const load=useCallback(async()=>{setLoading(true);setError("");try{const result=await call();setRows(result.registrations||[]);}catch(e){setError(e instanceof Error?e.message:"Unable to load registrations.");}finally{setLoading(false);}},[call]);
  useEffect(()=>{void load();},[load]);
  async function mutate(row:Row,change:object){
    setBusy(true);setError("");try{await call("PATCH",{id:row.id,updatedAt:row.updated_at,...change});await load();return true;}catch(e){setError(e instanceof Error?e.message:"Update failed.");return false;}finally{setBusy(false);}
  }
  function startEdit(row:Row){
    setEditingId(row.id);setEditDraft({...row.payload,guests:row.payload.guests.map(g=>({...g}))});
  }
  async function saveEdit(e:React.FormEvent,row:Row){
    e.preventDefault();if(!editDraft)return;
    const ok=await mutate(row,{action:"edit_details",details:editDraft});
    if(ok){setEditDraft(null);setEditingId(null);}
  }
  async function addComp(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{await call("POST",{role,name,email,phone});setName("");setEmail("");setPhone("");setShowComp(false);await load();}catch(e){setError(e instanceof Error?e.message:"Could not save staff.");}finally{setBusy(false);}}
  const scoped=rows.filter(r=>showTest||!r.test_mode);
  const active=scoped.filter(eligible),revenue=scoped.filter(r=>Boolean(r.paid_at)).reduce((s,r)=>s+r.total_cents-r.refunded_cents,0),guests=active.reduce((s,r)=>s+r.paid_count+r.child_count,0);
  const visible=scoped.filter(r=>(status==="all"||r.status===status)&&[r.id,r.payload.name,r.payload.email,...r.payload.guests.map(g=>g.name)].some(v=>v.toLowerCase().includes(search.toLowerCase())));
  const csv=()=>{
    // Only check-in details required by AOP; no emails, phone, payment amounts or waiver content.
    const data=[["Registration ID","Primary registrant","Attendee","Age group","Package","Role","Arrival","Rigs"],...rows.filter(r=>eligible(r)&&!r.test_mode).flatMap(r=>r.payload.guests.map((g,i)=>[r.id,r.payload.name,g.name,g.age==="paid"?"11+":"10 and under",r.payload.camp,r.role,r.payload.arrival,i===0?r.payload.rigCount:""]))];
    const blob=new Blob(["\uFEFF"+data.map(line=>line.map(cell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Offgrid-AOP-check-in.csv";a.click();URL.revokeObjectURL(url);
  };
  return <div className="space-y-5 text-gray-100 min-w-0" style={{color:"#f4eee8"}}><Link href="/admin" className="text-orange-300 font-semibold">Admin dashboard</Link>
    <h1 className="text-3xl font-bold text-white" style={{color:"#fff"}}>Offgrid 2027 registrations</h1>
    <p className="text-sm text-gray-300">Private administrator view. AOP office first; paper PSO waiver then wristband. Refunds and added charges are handled separately in Stripe and email, not automatically by this dashboard.</p>
    {error&&<p className="rounded bg-red-950 p-3 text-red-200" role="alert">{error}</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {[["Active registrations",active.length],["Registered guests / dinners",guests],["Rigs",active.reduce((a,r)=>a+r.payload.rigCount,0)],["Recorded payments (net of refunds)",money(revenue)],["Cabin parties",active.filter(r=>r.payload.camp==="cabin").length],["Paid shirts ordered",scoped.filter(retainedShirts).reduce((a,r)=>a+r.payload.shirts.reduce((s,x)=>s+x.quantity,0),0)],["AOP verified paid age 11+",active.reduce((a,r)=>a+r.payload.guests.filter((g,i)=>g.age==="paid"&&r.checkins?.[i]?.aop).length,0)],["AOP verified children",active.reduce((a,r)=>a+r.payload.guests.filter((g,i)=>g.age==="child"&&r.checkins?.[i]?.aop).length,0)],["Wristbands issued",active.reduce((a,r)=>a+(r.checkins||[]).filter(c=>c.wristband).length,0)],["Ride interest (easy / moderate / hard)",active.filter(r=>r.payload.rideInterest==="easy").length+" / "+active.filter(r=>r.payload.rideInterest==="moderate").length+" / "+active.filter(r=>r.payload.rideInterest==="hard").length]].map(([label,value])=><div key={label} className="min-w-0 rounded-xl border border-orange-400/30 bg-black/30 p-3"><p className="text-sm text-gray-300">{label}</p><strong className="text-xl text-orange-200">{value}</strong></div>)}
    </div>
    <div className="flex flex-wrap gap-2"><button className="rounded bg-orange-800 px-4 py-2 font-semibold text-white disabled:opacity-70" style={{color:"#fff"}} onClick={()=>void load()}>Refresh</button><button className="rounded bg-green-800 px-4 py-2 font-semibold text-white disabled:opacity-70" style={{color:"#fff"}} onClick={csv} disabled={loading||!active.length}>Download AOP check-in CSV</button><button className="rounded border border-gray-500 bg-gray-900 px-4 py-2 font-semibold text-white" style={{color:"#fff"}} onClick={()=>setShowComp(!showComp)}>+ Complimentary vendor/instructor</button></div>
    {showComp&&<form onSubmit={addComp} className="grid gap-3 rounded border border-gray-600 p-4 md:grid-cols-2 text-gray-100"><label className="text-gray-100">Role<select className="ml-2 rounded border border-gray-600 bg-gray-900 p-2 text-white" style={{color:"#fff"}} value={role} onChange={e=>setRole(e.target.value)}><option value="vendor">Vendor (one representative)</option><option value="instructor">Invited instructor</option></select></label><label className="text-gray-100">Name<input className="ml-2 rounded border border-gray-600 bg-gray-900 p-2 text-white" style={{color:"#fff"}} required value={name} onChange={e=>setName(e.target.value)}/></label><label className="text-gray-100">Email<input type="email" className="ml-2 rounded border border-gray-600 bg-gray-900 p-2 text-white" style={{color:"#fff"}} required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="text-gray-100">Phone<input className="ml-2 rounded border border-gray-600 bg-gray-900 p-2 text-white" style={{color:"#fff"}} required value={phone} onChange={e=>setPhone(e.target.value)}/></label><button disabled={busy} className="rounded bg-orange-800 px-4 py-2 font-semibold text-white disabled:opacity-70" style={{color:"#fff"}}>Save complimentary admission</button></form>}
    <div className="flex flex-wrap gap-3"><label className="text-gray-100">Search <input className="rounded border border-gray-600 bg-gray-900 p-2 text-white placeholder:text-gray-400" style={{color:"#fff"}} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, email, ID"/></label><label className="text-gray-100">Status <select className="rounded border border-gray-600 bg-gray-900 p-2 text-white placeholder:text-gray-400" style={{color:"#fff"}} value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All</option>{["paid","pending_payment","checkout_started","complimentary","expired","refunded","partially_refunded","review_required"].map(s=><option key={s}>{s}</option>)}</select></label><label className="text-gray-100"><input type="checkbox" checked={showTest} onChange={e=>setShowTest(e.target.checked)}/> Include test records</label></div>
    {loading?<p className="text-gray-300">Loading registrations…</p>:visible.length===0?<p className="text-gray-300">No matching registrations.</p>:visible.map(r=><article key={r.id} className="rounded-xl border border-orange-400/30 bg-black/25 p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-xl text-white">{r.payload.name}</h2><span className="rounded bg-gray-800 px-2 py-1 text-sm text-gray-100">{r.test_mode?"TEST · ":""}{r.status} · {r.role}</span></div>
      <p className="break-all text-sm text-gray-300">{r.id} · {r.payload.email} · {r.payload.phone}</p><p className="text-gray-100">{r.payload.camp} · {r.payload.arrival} · {r.payload.rigCount} rig(s) · {r.paid_count} age 11+, {r.child_count} children · ride: {r.payload.rideInterest}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded border border-gray-500 bg-gray-900 px-3 py-2 text-white font-semibold disabled:opacity-70" disabled={busy||!eligible(r)||(r.checkins||[]).some(c=>c.aop||c.waiver||c.wristband)} onClick={()=>startEdit(r)}>Edit registration details</button>
      </div>
      {editingId===r.id&&editDraft&&<form onSubmit={e=>void saveEdit(e,r)} className="rounded-xl border border-gray-600 bg-black/30 p-4 space-y-3">
        <p className="text-gray-200 text-sm">Edit contact details, attendee substitutions, free children, arrival and ride interest. Paid headcount, admission package and shirt orders are locked. Added paid attendees or refunds require separate payment reconciliation.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label className="text-gray-100">Primary registrant<input className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" required value={editDraft.name} onChange={e=>setEditDraft({...editDraft,name:e.target.value})}/></label>
          <label className="text-gray-100">Email<input type="email" className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" required value={editDraft.email} onChange={e=>setEditDraft({...editDraft,email:e.target.value})}/></label>
          <label className="text-gray-100">Phone<input type="tel" className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" required value={editDraft.phone} onChange={e=>setEditDraft({...editDraft,phone:e.target.value})}/></label>
          <label className="text-gray-100">Arrival<select className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" value={editDraft.arrival} onChange={e=>setEditDraft({...editDraft,arrival:e.target.value as Registration["arrival"]})}><option>Friday</option><option>Saturday</option></select></label>
          <label className="text-gray-100">Ride interest<select className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" value={editDraft.rideInterest} onChange={e=>setEditDraft({...editDraft,rideInterest:e.target.value as Registration["rideInterest"]})}><option value="none">None / undecided</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option></select></label>
          <label className="text-gray-100">Rigs<input type="number" className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" min={1} max={editDraft.guests.filter(g=>g.age==="paid").length} value={editDraft.rigCount} onChange={e=>setEditDraft({...editDraft,rigCount:Number(e.target.value)})}/></label>
        </div>
        {editDraft.guests.slice(1).map((g,i)=><div key={i} className="flex flex-wrap gap-3 items-end border-t border-gray-700 pt-2"><label className="flex-1 min-w-0 text-gray-100">Attendee {i+2} ({g.age==="paid"?"age 11+":"free child"})<input className="block w-full rounded border border-gray-600 bg-gray-900 p-2 text-white" value={g.name} required onChange={e=>setEditDraft({...editDraft,guests:editDraft.guests.map((guest,j)=>j===i+1?{...guest,name:e.target.value}:guest)})}/></label>{g.age==="child"&&<button type="button" className="rounded border border-gray-500 p-2 text-orange-200" onClick={()=>setEditDraft({...editDraft,guests:editDraft.guests.filter((_,j)=>j!==i+1)})}>Remove free child</button>}</div>)}
        {r.role==="guest"&&<button type="button" className="rounded border border-gray-500 px-3 py-2 text-white" disabled={editDraft.guests.length>=50} onClick={()=>setEditDraft({...editDraft,guests:[...editDraft.guests,{name:"",age:"child"}]})}>Add free child</button>}
        <div className="flex flex-wrap gap-2"><button type="submit" disabled={busy} className="rounded bg-orange-800 px-4 py-2 font-semibold text-white disabled:opacity-70">Save changes</button><button type="button" className="rounded border border-gray-500 px-4 py-2 text-white" onClick={()=>{setEditingId(null);setEditDraft(null);}}>Cancel</button></div>
      </form>}
      <p className="text-gray-100">Admission {money(r.admission_cents)} · shirts {money(r.shirt_cents)} · total {money(r.total_cents)} {r.refunded_cents>0&&"· refunded "+money(r.refunded_cents)}</p>
      <p className="text-sm text-gray-300">{r.role==="vendor"?"Vendor staff excluded from giveaways and awards.":""}{r.status==="paid"&&!r.confirmation_sent_at?"Confirmation email pending or skipped in test mode.":""}</p>
      {r.payload.guests.map((g,i)=>{const c=r.checkins?.[i]||{aop:false,waiver:false,wristband:false};return <div key={i} className="flex flex-wrap items-center gap-3 border-t border-gray-700 py-2"><strong className="text-white">{g.name} ({g.age==="paid"?"11+":"10 and under"})</strong>{(["aop","waiver","wristband"] as const).map(field=><label key={field} className="text-sm text-gray-100"><input type="checkbox" checked={c[field]} disabled={busy||!eligible(r)||(field==="wristband"&&(!c.aop||!c.waiver))} onChange={e=>void mutate(r,{action:"checkin",index:i,field,value:e.target.checked})}/> {field==="aop"?"AOP verified":field==="waiver"?"Paper waiver/consent":"Wristband issued"}</label>)}</div>;})}
      {r.payload.shirts.length>0&&<div className="border-t border-gray-700 py-2"><p className="font-semibold text-white">Shirts{retainedShirts(r)&&r.status==="refunded"?" (paid order retained)":""}</p>{r.payload.shirts.map(s=><p key={s.design+s.size}>{s.quantity} × {s.design}, {s.size}</p>)}<label className="text-gray-100"><input type="checkbox" checked={r.shirt_picked_up} disabled={busy||!retainedShirts(r)} onChange={e=>void mutate(r,{action:"shirt_pickup",value:e.target.checked})}/> Picked up</label></div>}
      {r.admin_notes&&<p className="text-gray-100">Admin note: {r.admin_notes}</p>}
      <button className="text-orange-300 underline text-sm" disabled={busy} onClick={()=>{const note=window.prompt("Internal admin note",r.admin_notes||"");if(note!==null)void mutate(r,{action:"note",value:note});}}>Edit internal note</button>
    </article>)}
  </div>;
}
