"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type TrailheadSettings = {
  id: number;
  event_date: string | null;
  start_time: string | null;
  end_time: string | null;
  venue_name: string | null;
  address: string | null;
  announcement: string | null;
  special_feature: string | null;
  event_image: string | null;
  little_explorer_title: string | null;
  little_explorer_details: string | null;
};

export default function TrailheadPage() {
  const [settings, setSettings] =
    useState<TrailheadSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const { data, error } = await supabase
          .from("trailhead_settings")
          .select("*")
          .order("id", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        if (active) {
          setSettings(data);
        }
      } catch (error) {
        console.error(
          "Trailhead settings load error:",
          error
        );

        if (active) {
          setLoadError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const formattedDate = formatEventDate(
    settings?.event_date
  );

  const formattedTime = formatEventTime(
    settings?.start_time,
    settings?.end_time
  );

  const hasMonthlyKidsActivity = Boolean(
    settings?.little_explorer_title ||
      settings?.little_explorer_details
  );

  return (
    <div className="th-home">
      <section
        className="th-hero"
        aria-labelledby="trailhead-title"
      >
        <div className="th-hero-copy">
          <p className="th-eyebrow">
            The Trailhead · Monthly community meet
          </p>

          <h1 id="trailhead-title">
            More than a meet.
            <br />
            <span>It’s a starting point.</span>
          </h1>

          <p className="th-intro">
            Good people. Interesting rigs. A shared love of
            getting outside. Bring the family, grab a coffee,
            and make your next connection at The Trailhead.
          </p>

          <div className="th-actions">
            <Link
              href="/thetrailhead/event"
              className="th-button"
            >
              Plan your visit{" "}
              <span aria-hidden="true">↗</span>
            </Link>

            <a
              href="#around-the-meet"
              className="th-button th-button-secondary"
            >
              Explore the meet
            </a>
          </div>
        </div>

        <aside
          className="th-event-card"
          aria-labelledby="next-trailhead-title"
        >
          {settings?.event_image && (
            <img
              src={settings.event_image}
              alt="Next Trailhead event flyer"
              className="th-event-image"
            />
          )}

          <div className="th-event-card-body">
            <p className="th-eyebrow">You’re invited</p>

            <h2 id="next-trailhead-title">
              The next Trailhead
            </h2>

            {loading ? (
              <p
                className="th-section-description"
                role="status"
              >
                Loading the next meet…
              </p>
            ) : loadError ? (
              <p className="th-error" role="status">
                We couldn’t load the next meet. Visit Event
                Info or our Facebook page for the latest
                details.
              </p>
            ) : (
              <>
                <EventDetail
                  icon="calendar"
                  title={
                    formattedDate ||
                    "Next date coming soon"
                  }
                  detail={formattedTime}
                />

                {(settings?.venue_name ||
                  settings?.address) && (
                  <EventDetail
                    icon="pin"
                    title={
                      settings?.venue_name ||
                      "Meet location"
                    }
                    detail={settings?.address || ""}
                  />
                )}
              </>
            )}

            <Link
              href="/thetrailhead/event"
              className="th-button"
            >
              View event details{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="th-event-bottom">
            Free monthly meet · No RSVP · Just show up
          </div>
        </aside>
      </section>

      <div
        className="th-welcome-strip"
        aria-label="Everyone is welcome"
      >
        <span>All makes &amp; models</span>
        <span>Stock to fully built</span>
        <span>Family &amp; pet friendly</span>
        <span>Open to the public</span>
      </div>

      {!loading &&
        (settings?.announcement ||
          settings?.special_feature) && (
          <section
            className="th-month"
            aria-label="This month’s updates"
          >
            {settings?.announcement && (
              <article>
                <h2 className="th-eyebrow">
                  Trailhead update
                </h2>

                <p>{settings.announcement}</p>
              </article>
            )}

            {settings?.special_feature && (
              <article>
                <h2 className="th-eyebrow">
                  This month at the meet
                </h2>

                <p>{settings.special_feature}</p>
              </article>
            )}
          </section>
        )}

      <section
        className="th-section"
        id="around-the-meet"
        aria-labelledby="around-the-meet-title"
      >
        <div className="th-section-heading">
          <div>
            <p className="th-eyebrow">Come as you are</p>

            <h2
              className="th-section-title"
              id="around-the-meet-title"
            >
              A place to find your people.
            </h2>
          </div>

          <Link
            href="/thetrailhead/gallery"
            className="th-text-link"
          >
            See the community{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="th-experience">
          <article>
            <span className="th-index">
              01 / THE BUILDS
            </span>

            <h3>Every rig has a story.</h3>

            <p>
              Get a closer look at the Featured Rigs, swap
              ideas, and meet the people behind the builds.
              Your daily driver belongs here, too.
            </p>

            <Link
              href="/thetrailhead/featured-rigs"
              className="th-text-link"
            >
              Explore Featured Rigs →
            </Link>
          </article>

          <article>
            <span className="th-index">
              02 / THE LOCAL CONNECTION
            </span>

            <h3>Meet the businesses.</h3>

            <p>
              Connect with local shops, makers, and vendors.
              Bring along off-road, camping, or automotive
              gear you’d like to sell or trade.
            </p>

            <Link
              href="/thetrailhead/vendors"
              className="th-text-link"
            >
              Meet our vendors →
            </Link>
          </article>

          <article>
            <span className="th-index">
              03 / THE HANGOUT
            </span>

            <h3>Make an afternoon of it.</h3>

            <p>
              Grab food or coffee, catch up with friends, and
              bring the whole family. Food and drinks are
              available for purchase from participating
              vendors.
            </p>

            <Link
              href="/thetrailhead/event"
              className="th-text-link"
            >
              See what’s happening →
            </Link>
          </article>
        </div>
      </section>

      <section
        className="th-section th-kids"
        id="little-explorers"
        aria-labelledby="little-explorers-title"
      >
        <div>
          <p className="th-eyebrow">
            For the youngest adventurers
          </p>

          <h2
            className="th-section-title"
            id="little-explorers-title"
          >
            Little Explorers.
            <br />
            Part of the adventure.
          </h2>

          <p>
            The Trailhead is for the whole family. Stop by
            for Little Explorers stickers and a simple
            activity that changes each month. A little
            creativity, a few new friends, and something fun
            for the kids.
          </p>
        </div>

        <div className="th-kids-detail">
          <p className="th-eyebrow">
            {hasMonthlyKidsActivity
              ? "This month’s activity"
              : "Something different each month"}
          </p>

          <h3>
            {settings?.little_explorer_title ||
              "Stop by and join in."}
          </h3>

          <p style={{ whiteSpace: "pre-line" }}>
            {settings?.little_explorer_details ||
              "From an easy craft to a hands-on activity, there’s a simple way for kids to take part. Visit the Trailhead / PSO tent to see what’s happening this month and pick up a Little Explorers sticker."}
          </p>

          <Link
            href="/thetrailhead/event"
            className="th-text-link"
          >
            Plan your family’s visit →
          </Link>
        </div>
      </section>

      <section
        className="th-section th-offgrid-feature"
        aria-labelledby="offgrid-feature-title"
      >
        <div>
          <p className="th-eyebrow">
            Take the community beyond the meet
          </p>

          <h2 id="offgrid-feature-title">OFFGRID</h2>

          <p>
            A weekend of camping, trails, and time together.
            Join Peach State’s first-anniversary gathering
            and settle in for a different kind of Trailhead
            experience.
          </p>

          <div className="th-offgrid-meta">
            <span>March 5–7, 2027</span>
            <span>Tennessee</span>
          </div>

          <div className="th-actions">
            <Link
              href="/thetrailhead/offgrid"
              className="th-button"
            >
              Explore the weekend{" "}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        <div
          className="th-weekend-summary"
          aria-label="Offgrid weekend overview"
        >
          <div>
            <strong>FRI</strong>
            <span>Set up camp. Movie night. S’mores.</span>
          </div>

          <div>
            <strong>SAT</strong>
            <span>
              Trails, skills, and Under the Stars.
            </span>
          </div>

          <div>
            <strong>SUN</strong>
            <span>
              A slow morning and the journey home.
            </span>
          </div>
        </div>
      </section>

      <div className="th-section th-bottom-links">
        <Link href="/thetrailhead/faq">
          <div>
            <strong>Your first Trailhead?</strong>
            <small>
              Here’s what to know before you come.
            </small>
          </div>

          <span className="th-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>

        <a
          href="https://www.facebook.com/thetrailhead.ga"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <strong>Keep up with the community.</strong>
            <small>
              Find monthly events and updates on Facebook.
            </small>
          </div>

          <span className="th-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      </div>
    </div>
  );
}

function EventDetail({
  icon,
  title,
  detail,
}: {
  icon: "calendar" | "pin";
  title: string;
  detail: string;
}) {
  return (
    <div className="th-event-detail">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {icon === "calendar" ? (
          <>
            <rect
              x="3"
              y="5"
              width="18"
              height="16"
              rx="2"
            />
            <path d="M16 3v4M8 3v4M3 11h18" />
          </>
        ) : (
          <>
            <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </>
        )}
      </svg>

      <div>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </div>
    </div>
  );
}

function formatEventDate(
  date: string | null | undefined
) {
  if (!date) return "";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "";

  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return "";
  }

  return parsed.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatEventTime(
  start: string | null | undefined,
  end: string | null | undefined
) {
  const first = formatSingleTime(start);
  const last = formatSingleTime(end);

  return first && last
    ? `${first} – ${last}`
    : first || last || "";
}

function formatSingleTime(
  time: string | null | undefined
) {
  if (!time) return "";

  const [hourString, minuteString] = time.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (
    !hourString ||
    !minuteString ||
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return "";
  }

  return `${hour % 12 || 12}:${minute
    .toString()
    .padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}