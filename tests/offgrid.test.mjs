import test from "node:test";
import assert from "node:assert/strict";
import {calculateAdmission,calculateTotal,validateRegistration,registrationWindow,refundableBefore,OFFGRID_REFUND_CUTOFF,isUuid,campingNights,campgroundPersonNights,offgridPublicStatus} from "../app/lib/offgrid.ts";
const input={name:"Test Lead",email:"test@example.invalid",phone:"555-555-0100",camp:"both",guests:[{name:"Test Lead",age:"paid"},{name:"Second",age:"paid"},{name:"Teen",age:"paid"},{name:"Child",age:"child"},{name:"Child Two",age:"child"}],rigCount:1,arrival:"Friday",rideInterest:"easy",shirts:[],termsAccepted:true,setup:"vehicle",trailerLength:null,dinner:{adult:0,child:0}};
test("prices: all three camping packages",()=>{for(const c of ["friday","saturday"])assert.deepEqual([1,2,3,4].map(n=>calculateAdmission(c,n)),[4000,7500,10000,12500]);assert.deepEqual([1,2,3,4].map(n=>calculateAdmission("both",n)),[5500,10000,13000,16000])});
test("free children, optional dinner and shirts are separate",()=>{const d=validateRegistration({...input,dinner:{adult:2,child:1},shirts:[{design:"The Trailhead",size:"XL",quantity:1},{design:"Peach State Off-Road",size:"M",quantity:1}]});assert.deepEqual(calculateTotal(d),{paid:3,children:2,admission:13000,dinner:2100,eventSubtotal:15100,merchandise:5000,shirtCount:2,total:20100})});
test("trailer length and all meal quantities are validated",()=>{assert.throws(()=>validateRegistration({...input,setup:"trailer"}));assert.equal(validateRegistration({...input,setup:"trailer",trailerLength:16}).trailerLength,16);for(const dinner of [{adult:4,child:0},{adult:0,child:3},{adult:-1,child:1},{adult:1.5,child:1}])assert.throws(()=>validateRegistration({...input,dinner}))});
test("ignore caller-provided amount and preserve paid primary",()=>{const d=validateRegistration({...input,total:1,guests:[{name:"Other",age:"child"}]});assert.equal(d.guests[0].name,input.name);assert.equal(calculateTotal(d).total,5500)});
test("one rig per reservation for any night choice",()=>{for(const camp of ["friday","saturday","both"]){const arrival=camp==="saturday"?"Saturday":"Friday";assert.equal(validateRegistration({...input,camp,arrival}).rigCount,1);assert.throws(()=>validateRegistration({...input,camp,arrival,rigCount:2}))}});
test("invalid values rejected",()=>{for(const patch of [{termsAccepted:false},{camp:"rv"},{rigCount:-1},{rigCount:2},{rigCount:99},{email:"not-an-email"},{phone:"abc"},{arrival:"Thursday"},{rideInterest:"extreme"},{guests:[]},{shirts:[{design:"x",size:"XL",quantity:1}]},{shirts:[{design:"The Trailhead",size:"3XL",quantity:1}]},{shirts:[{design:"The Trailhead",size:"M",quantity:-1}]},{shirts:[{design:"The Trailhead",size:"M",quantity:1.5}]}])assert.throws(()=>validateRegistration({...input,...patch}))});
test("registration windows use Eastern time",()=>{assert.equal(registrationWindow(Date.parse("2027-01-10T14:59:59Z")),"coming_soon");assert.equal(registrationWindow(Date.parse("2027-01-10T15:00:00Z")),"open");assert.equal(registrationWindow(Date.parse("2027-02-21T04:59:59Z")),"open");assert.equal(registrationWindow(Date.parse("2027-02-21T05:00:00Z")),"closed")});
test("refund deadline is earlier of seven days or final cutoff",()=>{assert.equal(refundableBefore("2027-01-15T15:00:00Z"),Date.parse("2027-01-22T15:00:00Z"));assert.equal(refundableBefore("2027-02-10T15:00:00Z"),Date.parse(OFFGRID_REFUND_CUTOFF))});
test("UUID validation",()=>{assert.equal(isUuid("d19df888-e98f-4c0c-971a-e72a02041ebf"),true);assert.equal(isUuid("not-id"),false)});

test("hard ride interest is accepted without a ride reservation",()=>{assert.equal(validateRegistration({...input,rideInterest:"hard"}).rideInterest,"hard")});

test("lodging admission prices for one, two and additional paying guests",()=>{
  assert.deepEqual([1,2,3,4].map(n=>calculateAdmission("lodging",n)),[3000,5000,6500,8000]);
});
test("lodging booking name is required, setup and trailer fields normalized, and guests share one rig",()=>{
  const base={...input,camp:"lodging",setup:"trailer",trailerLength:30};
  assert.throws(()=>validateRegistration(base),/lodging reservation/);
  for(const lodgingReservationName of ["","   ","x".repeat(121)]) assert.throws(()=>validateRegistration({...base,lodgingReservationName}));
  const p=validateRegistration({...base,lodgingReservationName:" Example Booking ",arrival:"Saturday"});
  assert.equal(p.camp,"lodging");assert.equal(p.setup,"lodging");assert.equal(p.trailerLength,null);
  assert.equal(p.lodgingReservationName,"Example Booking");assert.equal(p.rigCount,1);
  assert.throws(()=>validateRegistration({...p,rigCount:2}));
  assert.throws(()=>validateRegistration({...input,setup:"lodging"}));
  assert.equal(validateRegistration({...input,lodgingReservationName:"irrelevant"}).lodgingReservationName,undefined);
});
test("lodging pays no campground campsite person-nights; camping includes children and staff",()=>{
  assert.equal(campingNights("lodging"),0);
  assert.equal(campgroundPersonNights("lodging",5),0);
  assert.equal(campgroundPersonNights("friday",5),5);
  assert.equal(campgroundPersonNights("saturday",5),5);
  assert.equal(campgroundPersonNights("both",5),10);
});
test("lodging checkout totals: two paying guests, one free child, dinners and shirt",()=>{
  const d=validateRegistration({...input,camp:"lodging",lodgingReservationName:"Test Booking",guests:input.guests.filter((g,i)=>i<2||i===3),dinner:{adult:2,child:1},shirts:[{design:"The Trailhead",size:"XL",quantity:1}]});
  assert.deepEqual(calculateTotal(d),{paid:2,children:1,admission:5000,dinner:2100,eventSubtotal:7100,merchandise:2500,shirtCount:1,total:9600});
  assert.equal(calculateTotal(validateRegistration({...input,camp:"lodging",lodgingReservationName:"Test Booking",guests:[input.guests[0]]})).total,3000);
  assert.throws(()=>validateRegistration({...d,dinner:{adult:3,child:1}}));
});

test("public availability is status only; numeric inventory stays private",()=>{
  assert.equal(offgridPublicStatus({limit:40,confirmed:10,held:5,remaining:25}),"available");
  assert.equal(offgridPublicStatus({limit:40,confirmed:39,held:1,remaining:0}),"temporarily_full");
  assert.equal(offgridPublicStatus({limit:40,confirmed:40,held:0,remaining:0}),"sold_out");
});
