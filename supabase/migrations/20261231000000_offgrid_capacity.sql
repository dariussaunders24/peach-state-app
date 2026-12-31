-- Apply once to the Offgrid database (and separately to a test database if used).
-- Run while registration is closed. The existing offgrid_registrations table is required.
begin;
lock table public.offgrid_registrations in share row exclusive mode;

-- Persist the exact expiry used to create each managed Checkout Session.
-- New code never hands out a Stripe URL before its session ID is saved.
alter table public.offgrid_registrations
  add column if not exists checkout_hold_expires_at timestamptz;

create table if not exists public.offgrid_capacity (
  test_mode boolean primary key,
  rig_limit integer not null default 40 check (rig_limit = 40),
  held_rigs integer not null default 0 check (held_rigs >= 0),
  confirmed_rigs integer not null default 0 check (confirmed_rigs >= 0),
  check (held_rigs + confirmed_rigs <= rig_limit)
);
alter table public.offgrid_capacity enable row level security;
revoke all on public.offgrid_capacity from public, anon, authenticated;
grant select on public.offgrid_capacity to service_role;

-- An old paid group with multiple rigs counts for the actual number of rigs.
-- New guest orders are restricted to one rig by both the API and trigger.
create or replace function public.offgrid_rig_weight(p_role text, p_status text, p_payload jsonb)
returns integer language plpgsql immutable set search_path = pg_catalog, public as $$
declare n integer;
begin
  if coalesce(p_role, 'guest') <> 'guest'
     or p_status in ('refunded','expired') then return 0; end if;
  n := coalesce((p_payload->>'rigCount')::integer, 1);
  if n < 1 or n > 50 then
    raise exception 'Invalid existing Offgrid rig count; review the record before migration.';
  end if;
  return n;
end;
$$;
revoke all on function public.offgrid_rig_weight(text,text,jsonb) from public, anon, authenticated;

-- Compute both sides of inventory in the same transaction. Unexpected active statuses
-- count conservatively as confirmed. Existing real/test records are kept separate.
insert into public.offgrid_capacity(test_mode, held_rigs, confirmed_rigs)
select modes.test_mode,
  coalesce(sum(public.offgrid_rig_weight(r.role::text,r.status::text,r.payload::jsonb))
    filter (where r.status::text in ('checkout_started','pending_payment')),0)::integer,
  coalesce(sum(public.offgrid_rig_weight(r.role::text,r.status::text,r.payload::jsonb))
    filter (where r.status::text not in ('checkout_started','pending_payment')),0)::integer
from (values (false),(true)) modes(test_mode)
left join public.offgrid_registrations r on r.test_mode = modes.test_mode
group by modes.test_mode
on conflict(test_mode) do update set held_rigs=excluded.held_rigs,confirmed_rigs=excluded.confirmed_rigs;

-- Legacy sessions with a saved Stripe ID were created with created_at + 3600.
-- Legacy rows with no session ID stay held until manually reconciled; don't guess.
update public.offgrid_registrations
set checkout_hold_expires_at = date_trunc('second', created_at) + interval '1 hour'
where checkout_hold_expires_at is null and stripe_session_id is not null
  and status::text in ('checkout_started','pending_payment');

create or replace function public.offgrid_adjust_capacity()
returns trigger language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  old_weight integer := 0;
  new_weight integer := 0;
  old_hold integer := 0;
  new_hold integer := 0;
  dh integer;
  dc integer;
  mode boolean;
begin
  if tg_op <> 'INSERT' then
    old_weight := public.offgrid_rig_weight(old.role::text,old.status::text,old.payload::jsonb);
    if old.status::text in ('checkout_started','pending_payment') then old_hold:=old_weight; end if;
    mode:=old.test_mode;
  end if;
  if tg_op <> 'DELETE' then
    if tg_op = 'UPDATE' and new.test_mode is distinct from old.test_mode then
      raise exception 'Offgrid test/live mode cannot change.' using errcode='P0041';
    end if;
    if coalesce(new.role::text,'guest') = 'guest' and
       coalesce((new.payload::jsonb->>'rigCount')::integer,1) <> 1 then
      if tg_op = 'INSERT' then
        raise exception 'One registration covers one attendee rig.' using errcode='P0041';
      elsif old.payload::jsonb->>'rigCount' is distinct from new.payload::jsonb->>'rigCount'
        or old.role::text is distinct from new.role::text then
        raise exception 'One registration covers one attendee rig.' using errcode='P0041';
      end if;
    end if;
    new_weight := public.offgrid_rig_weight(new.role::text,new.status::text,new.payload::jsonb);
    if new.status::text in ('checkout_started','pending_payment') then new_hold:=new_weight; end if;
    mode:=new.test_mode;
  end if;
  -- Do not let a manual production deletion accidentally release a live paid
  -- registration or a still-payable session. Cancel/refund it definitively first.
  -- Explicit test cleanup and already inactive records may still be deleted.
  if tg_op='DELETE' and old.test_mode=false and old_weight>0 then
    raise exception 'Refund or definitively expire the active attendee registration before deleting it.' using errcode='P0041';
  end if;
  dh:=new_hold-old_hold;
  dc:=(new_weight-new_hold)-(old_weight-old_hold);
  if dh <> 0 or dc <> 0 then
    -- A single conditional UPDATE locks the inventory row and re-evaluates against
    -- its latest committed contents. Forty simultaneous claims cannot oversell.
    update public.offgrid_capacity c
      set held_rigs=c.held_rigs+dh, confirmed_rigs=c.confirmed_rigs+dc
      where c.test_mode=mode
        and c.held_rigs+dh >= 0 and c.confirmed_rigs+dc >= 0
        and c.held_rigs+dh+c.confirmed_rigs+dc <= c.rig_limit;
    if not found then
      raise exception 'OFFGRID_CAPACITY_FULL' using errcode='P0040';
    end if;
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.offgrid_adjust_capacity() from public, anon, authenticated;

drop trigger if exists offgrid_capacity_guard on public.offgrid_registrations;
create trigger offgrid_capacity_guard
after insert or update or delete on public.offgrid_registrations
for each row execute function public.offgrid_adjust_capacity();

commit;
