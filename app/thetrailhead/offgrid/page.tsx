import Link from "next/link";

// Keep false while the event and PayPal storefront are drafts.
// When ready, enter the real PSO event URL and change this to true.
const registrationReady = false;

const appEventUrl: string = "";

const paypalStorefrontUrl: string =
  "https://www.paypal.com/ncp/payment/JPGU45A87CNJL";

const weekend = [
  {
    day: "FRIDAY / MARCH 5",
    title: "Welcome to camp.",
    activities: [
      "Arrival, check-in, and camp setup",
      "Meet your neighbors for the weekend",
      "An outdoor movie and s’mores",
    ],
  },
  {
    day: "SATURDAY / MARCH 6",
    title: "Choose your adventure.",
    activities: [
      "Optional guided trail rides",
      "Skills sessions and family activities",
      "Saturday chili dinner",
      "Under the Stars: acoustic music, campfires, and telescope viewing",
      "S’mores and prize giveaways",
    ],
  },
  {
    day: "SUNDAY / MARCH 7",
    title: "One more camp morning.",
    activities: [
      "Pack up and say your goodbyes",
      "Help leave camp clean",
      "Head home with a few new friends",
    ],
  },
];

const faqs = [
  {
    question: "Is this the same as the monthly Trailhead meet?",
    answer:
      "Offgrid is a separate, registered camping weekend. The regular monthly Trailhead meet remains free and open to the public.",
  },
  {
    question: "Do I have to go trail riding?",
    answer:
      "No. Guided rides are optional. You can spend the day enjoying camp, skills sessions, and time with the community. Ride difficulty, vehicle requirements, and sign-up details will be shared before the weekend.",
  },
  {
    question: "Are trail fees included?",
    answer:
      "No. Trail access is separate from your event pass and is paid directly to the park. Check the final registration information for the applicable fees.",
  },
  {
    question: "Can I bring the family?",
    answer:
      "Yes. Offgrid is family friendly, with simple activities for kids and time to enjoy camp together. The planned field-camping pass is for ages 10 and up, with children under 10 attending free. Include everyone in your registration when it opens.",
  },
  {
    question: "Will there be cabins?",
    answer:
      "Cabin options are being finalized alongside field camping. Cabin reservations and any required event admission will be explained when registration opens. Availability will be limited.",
  },
  {
    question: "How will registration and payment work?",
    answer:
      "Registration will run through the PSO webapp, with payment through our PayPal storefront. An app RSVP alone does not complete payment. Links and final pass options will be available when registration opens.",
  },
  {
    question: "Can I bring my pet?",
    answer:
      "The weekend is planned as pet friendly. Owners are responsible for their pet’s behavior and cleanup. Final venue guidance will be included with the event information.",
  },
  {
    question: "When will the full schedule be available?",
    answer:
      "The outline below describes the planned weekend. Exact class times, ride departures, check-in details, and the final program will be shared as planning is completed. Outdoor activities and telescope viewing depend on conditions.",
  },
];

export default function OffgridPage() {
  const checkoutIsLive =
    registrationReady &&
    Boolean(appEventUrl.trim()) &&
    Boolean(paypalStorefrontUrl.trim());

  return (
    <div className="th-page th-offgrid-page">
      <section
        className="th-offgrid-hero"
        aria-labelledby="offgrid-title"
      >
        <div className="th-offgrid-hero-content">
          <div className="th-offgrid-hero-copy">
            <p className="th-eyebrow">
              Peach State’s first-anniversary weekend
            </p>

            <h1 id="offgrid-title">
              <span>The Trailhead:</span>
              OFFGRID
            </h1>

            <p className="th-offgrid-lead">
              Trade an afternoon at the meet for a weekend
              at camp. Trails, new skills, a little
              adventure, and the people who make this
              community feel like home.
            </p>

            <div className="th-badges">
              <span className="th-badge">
                March 5–7, 2027
              </span>

              <span className="th-badge">
                Chattanooga area, Tennessee
              </span>

              <span className="th-badge">
                Friday–Sunday
              </span>
            </div>

            <div className="th-actions">
              <a
                href="#offgrid-registration"
                className="th-button"
              >
                {checkoutIsLive
                  ? "Registration & passes"
                  : "Registration opens December 15"}{" "}
                <span aria-hidden="true">→</span>
              </a>

              <a
                href="#offgrid-weekend"
                className="th-text-link"
              >
                Explore the planned weekend ↓
              </a>
            </div>
          </div>

          <div className="th-offgrid-logo-wrap">
            <img
              src="/offgrid-logo.png"
              alt="The Trailhead: Offgrid logo"
              width={1254}
              height={1254}
              className="th-offgrid-logo"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <section
        className="th-section"
        id="offgrid-weekend"
        aria-labelledby="weekend-title"
      >
        <p className="th-eyebrow">
          Three days. One community.
        </p>

        <h2
          className="th-section-title"
          id="weekend-title"
        >
          Make yourself at camp.
        </h2>

        <p className="th-section-description">
          Join us for Peach State Off-Road &amp;
          Overlanding’s first-anniversary gathering.
          Choose a trail ride, learn something new, or
          simply enjoy the weekend. This is the planned
          program; the detailed schedule is still being
          finalized.
        </p>

        <div className="th-program">
          {weekend.map((day) => (
            <article key={day.day}>
              <p className="th-eyebrow">{day.day}</p>
              <h3>{day.title}</h3>

              <ul className="th-list">
                {day.activities.map((activity) => (
                  <li key={activity}>{activity}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section
        className="th-section th-offgrid-feature"
        aria-labelledby="under-stars-title"
      >
        <div>
          <p className="th-eyebrow">
            The evening gathering
          </p>

          <h2
            className="th-section-title"
            id="under-stars-title"
            style={{
              fontSize: "clamp(30px, 4vw, 43px)",
              lineHeight: 1.15,
            }}
          >
            Under the Stars
          </h2>

          <p>
            Gather for Saturday’s chili dinner, settle
            in for acoustic music, and share a few
            stories by the fire. When the sky
            cooperates, take a closer look through the
            telescope.
          </p>
        </div>

        <div className="th-weekend-summary">
          <div>
            <strong>EAT</strong>
            <span>A shared Saturday dinner.</span>
          </div>

          <div>
            <strong>STAY</strong>
            <span>Campfires, music, and s’mores.</span>
          </div>

          <div>
            <strong>LOOK</strong>
            <span>A little wonder after dark.</span>
          </div>
        </div>
      </section>

      <section
        className="th-section"
        aria-labelledby="camping-title"
      >
        <p className="th-eyebrow">
          Settle in for the weekend
        </p>

        <h2
          className="th-section-title"
          id="camping-title"
        >
          Your spot at camp.
        </h2>

        <p className="th-section-description">
          Shared field camping brings the community
          together. Cabin options are also being
          finalized. The pass prices below are planned,
          with final options confirmed before
          registration opens.
        </p>

        <div className="th-price-grid">
          <article className="th-price-card">
            <p className="th-eyebrow">
              Planned early bird
            </p>

            <h3>Weekend camping pass</h3>

            <p className="th-price">
              $40{" "}
              <small>per person, ages 10+</small>
            </p>

            <p className="th-price-caption">
              December 15, 2026–January 15, 2027
            </p>
          </article>

          <article className="th-price-card">
            <p className="th-eyebrow">
              Planned standard registration
            </p>

            <h3>Weekend camping pass</h3>

            <p className="th-price">
              $50{" "}
              <small>per person, ages 10+</small>
            </p>

            <p className="th-price-caption">
              January 16–February 20, 2027
            </p>
          </article>
        </div>

        <div
          className="th-included"
          aria-label="Planned camping pass inclusions"
        >
          <p>Weekend field camping</p>
          <p>Friday movie night</p>
          <p>Skills classes and kids’ activities</p>
          <p>Friday and Saturday s’mores</p>
          <p>Saturday chili dinner</p>
          <p>Under the Stars gathering</p>
        </div>

        <p className="th-section-description">
          Children under 10 attend free. Trail access is
          separate and paid directly to the park. Cabin
          booking terms and admission details will be
          provided with registration.
        </p>
      </section>

      <section
        className="th-section th-registration"
        id="offgrid-registration"
        aria-labelledby="registration-title"
      >
        <p className="th-eyebrow">
          Your weekend starts here
        </p>

        <h2
          className="th-section-title"
          id="registration-title"
        >
          {checkoutIsLive
            ? "Register. Get your pass. Come camp."
            : "Registration opens December 15, 2026."}
        </h2>

        <p>
          Registration will take place in the PSO
          webapp, with payment through our PayPal
          storefront. Final pass options, cabin
          information, and event details will be
          available before registration opens.
        </p>

        <ol className="th-registration-steps">
          <li>
            <strong>Register in the app.</strong>
            Add your group’s information to the
            Offgrid event.
          </li>

          <li>
            <strong>Purchase your passes.</strong>
            Use the PayPal button to complete your
            payment.
          </li>

          <li>
            <strong>Keep your receipt.</strong>
            Have your registration and payment details
            available for check-in.
          </li>
        </ol>

        {checkoutIsLive ? (
          <div className="th-actions">
            <a
              href={appEventUrl}
              className="th-button"
            >
              Register in the PSO app{" "}
              <span aria-hidden="true">→</span>
            </a>

            <a
              href={paypalStorefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="th-button th-button-secondary"
            >
              Purchase passes with PayPal{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : (
          <p className="th-status" role="status">
            Registration and payment links are coming
            soon.
          </p>
        )}

        <p>
          An app RSVP alone does not complete payment.
          Registration is planned to close February 20,
          2027.
        </p>
      </section>

      <section
        className="th-section"
        aria-labelledby="offgrid-questions-title"
      >
        <p className="th-eyebrow">Before you pack</p>

        <h2
          className="th-section-title"
          id="offgrid-questions-title"
        >
          A few things to know.
        </h2>

        <div
          className="th-faq"
          style={{ marginTop: 24 }}
        >
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>

              <div className="th-faq-answer">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      <div className="th-section th-bottom-links">
        <a
          href="https://www.facebook.com/thetrailhead.ga"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <strong>
              Follow the plans as they unfold.
            </strong>

            <small>
              Updates from The Trailhead on Facebook.
            </small>
          </div>

          <span
            className="th-arrow"
            aria-hidden="true"
          >
            ↗
          </span>
        </a>

        <Link href="/thetrailhead">
          <div>
            <strong>
              Meet us before the weekend.
            </strong>

            <small>
              Explore the free monthly Trailhead meet.
            </small>
          </div>

          <span
            className="th-arrow"
            aria-hidden="true"
          >
            ↗
          </span>
        </Link>
      </div>
    </div>
  );
}