import Link from "next/link";

import { canCheckout } from "../../lib/offgrid-server";
import { ADMISSION_PRICES, registrationWindow } from "../../lib/offgrid";

export const dynamic = "force-dynamic";

const weekend = [
  {
    day: "FRIDAY / MARCH 5",
    title: "Welcome to camp.",
    activities: [
      "Arrival, check-in, and camp setup",
      "Meet your neighbors for the weekend",
      "Campfire, s’mores and a planned family movie",
    ],
  },
  {
    day: "SATURDAY / MARCH 6",
    title: "Choose your adventure.",
    activities: [
      "onX navigation workshop",
      "GMRS communications workshop",
      "Optional easy, moderate and hard guided trail rides, kids’ activities and relaxed time at camp",
      "Community chili dinner",
      "PSO first anniversary celebration, rig competition awards and planned prize giveaways",
      "Campfire and music",
      "Stargazing with a provided telescope; bring your own if you like (weather permitting)",
    ],
  },
  {
    day: "SUNDAY / MARCH 7",
    title: "One more camp morning.",
    activities: [
      "Offgrid power and camp systems workshop",
      "Coffee, pack up and say your goodbyes",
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
      "No. Guided rides are optional, with easy, moderate and hard ride options subject to conditions, vehicle requirements and group availability. You can spend the day enjoying camp and the community. Ride interest during registration does not reserve a spot. Sign up on-site using the QR code at PSO check-in.",
  },
  {
    question: "Are trail fees included?",
    answer:
      "No. Optional trail riding is $20 per person per day for ages 11 and up, paid directly to AOP. Children 10 and under ride free.",
  },
  {
    question: "Can I bring the family?",
    answer:
      "Yes. Children 10 and under attend free, including the Saturday dinner and kids’ activities. Adults and children ages 11 and up need paid admission. Include everyone in your registration.",
  },
  {
    question: "Will there be cabins?",
    answer:
      "Cabin guest admission is available separately. Reserve and pay for cabin lodging directly with AOP; event admission does not reserve a cabin. Cabin rates and availability are determined by the park.",
  },
  {
    question: "How will registration and payment work?",
    answer:
      "Complete your party information, review the total and pay through the event registration page. Registration is confirmed after successful payment. Advance registration only; no admission sales at the gate.",
  },
  {
    question: "Can I bring my pet?",
    answer:
      "The weekend is planned as pet friendly. Owners are responsible for their pet’s behavior and cleanup. Final venue guidance will be included with the event information.",
  },
  {
    question: "When will the full schedule be available?",
    answer:
      "The planned weekend activities are listed above. Activity times, guided ride departures and park check-in hours will be finalized closer to the event. Classes and rides are optional; Saturday afternoon is open camp time.",
  },
];

export default function OffgridPage() {
  const checkoutIsLive = canCheckout();
  const isPreview = process.env.NODE_ENV === "development";
  const closed = registrationWindow() === "closed";
  const registerLabel = closed ? "Registration closed" : "Registration opens January 10 at 10 AM ET";

  return (
    <div className="th-page th-offgrid-page">
      <section
        className="th-offgrid-hero"
        aria-labelledby="offgrid-title"
      >
        <div className="th-offgrid-hero-content">
          <div className="th-offgrid-hero-copy">
            <p className="th-eyebrow">
              Reserved Group Camping • Overlanding • Community
            </p>

            <h1 id="offgrid-title">
              <span>The Trailhead:</span>
              OFFGRID
            </h1>

            <p className="th-offgrid-lead">
              Pack the rig, put your camping gear to use and leave the everyday
              routine behind. Spend a weekend in our dedicated camping area
              reserved for Offgrid attendees, with optional trail rides,
              practical workshops, campfires and time to enjoy good company.
            </p>

            <p className="th-offgrid-lead">
              <strong>Join us at Offgrid 2027 as we celebrate the first anniversary of Peach State Off-Road &amp; Overlanding.</strong>
            </p>

            <div className="th-badges">
              <span className="th-badge">
                March 5-7, 2027
              </span>

              <span className="th-badge">
                Adventure Off Road Park · South Pittsburg, TN
              </span>

              <span className="th-badge">
                Friday-Sunday
              </span>
            </div>

            <div className="th-actions">
              <a
                href="#offgrid-registration"
                className="th-button"
              >
                {checkoutIsLive
                  ? "Registration & passes"
                  : registerLabel}
              </a>

              <a
                href="#offgrid-weekend"
                className="th-text-link"
              >
                Explore the weekend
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
          The weekend lineup
        </h2>

        <p className="th-section-description">
          Spend the weekend outdoors at your own pace. Explore the trails,
          learn practical skills or settle in at camp with family and friends.
          All activities are optional. Saturday afternoon is open for trail rides
          or relaxing at camp. Specific activity times will be shared closer to the event.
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
        aria-labelledby="anniversary-title"
        style={{
          padding: "clamp(20px, 3vw, 28px)",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div>
          <p className="th-eyebrow">A milestone worth celebrating</p>
          <h2
            className="th-section-title"
            id="anniversary-title"
            style={{ fontSize: "clamp(26px, 3vw, 36px)", lineHeight: 1.15 }}
          >
            One Year of Peach State Off-Road &amp; Overlanding
          </h2>
          <p>
            Join us Saturday evening for a celebration of PSO's first year
            of trail adventures, friendships and community. We'll share a
            chili dinner, anniversary slideshow, rig awards and time around
            the campfire. Everyone is welcome, whether you've been with
            PSO from the beginning or are joining us for the first time.
          </p>
        </div>

        <div className="th-offgrid-logo-wrap">
          <img
            src="/logo.png"
            alt="Peach State Off-Road & Overlanding logo"
            className="th-offgrid-logo"
            style={{
              maxWidth: 380,
              maxHeight: "clamp(150px, 26vw, 250px)",
              height: "auto",
              width: "100%",
              objectFit: "contain",
            }}
            loading="lazy"
            decoding="async"
          />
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
            Join us for Saturday's community chili dinner, music and campfires.
            A telescope will be provided for shared stargazing, weather permitting.
            You're also welcome to bring your own telescope.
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
            <span>Telescope viewing, weather permitting.</span>
          </div>
        </div>
      </section>

      <section
        className="th-section"
        aria-labelledby="awards-title"
      >
        <p className="th-eyebrow">Celebrate creativity and community</p>

        <h2 className="th-section-title" id="awards-title">
          Giveaways &amp; Rig Competition
        </h2>

        <p className="th-section-description">
          Show us how you make life off the grid work for you. Our judged
          rig and camp competition recognizes practical, creative setups,
          whether you are camping with a simple ground tent or a fully
          equipped overland rig. Every eligible attending setup is
          considered automatically. No sign-up is required.
        </p>

        <div className="th-program">
          <article>
            <p className="th-eyebrow">Category 01</p>
            <h3>Best Camp Setup</h3>
            <p>Organization, functionality, comfort and overall presentation.</p>
          </article>

          <article>
            <p className="th-eyebrow">Category 02</p>
            <h3>Best Offgrid Power Setup</h3>
            <p>Practical, efficient and safely organized off-grid power solutions.</p>
          </article>

          <article>
            <p className="th-eyebrow">Category 03</p>
            <h3>Most Resourceful Setup</h3>
            <p>Creative problem-solving and thoughtful use of gear, materials and budget.</p>
          </article>
        </div>

        <p className="th-section-description">
          One judged award per rig. Winners will be recognized during
          Saturday evening's celebration. A separate free prize drawing
          is also planned, with one entry and one drawing prize per eligible
          rig. Winners must be present. No purchase necessary.
        </p>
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
          Our primitive field camping area is reserved exclusively for Offgrid
          attendees. AOP will provide a dedicated field or a private section
          of a larger field for our group. Choose reserved group camping or
          cabin guest event admission. Cabin lodging is reserved and paid
          directly to AOP.
        </p>

        <div className="th-price-grid">
          <article className="th-price-card">
            <p className="th-eyebrow">
              Reserved group camping + event
            </p>

            <h3>Weekend camping pass</h3>

            <p className="th-price">
              ${ADMISSION_PRICES.camping.solo / 100} <small>solo</small>
            </p>

            <p className="th-price-caption">
              ${ADMISSION_PRICES.camping.duo / 100} for two · ${ADMISSION_PRICES.camping.additional / 100} each additional guest ages 11+
            </p>
          </article>

          <article className="th-price-card">
            <p className="th-eyebrow">
              Cabin guest admission only
            </p>

            <h3>Weekend event pass</h3>

            <p className="th-price">
              ${ADMISSION_PRICES.cabin.solo / 100} <small>solo</small>
            </p>

            <p className="th-price-caption">
              ${ADMISSION_PRICES.cabin.duo / 100} for two · ${ADMISSION_PRICES.cabin.additional / 100} each additional guest ages 11+
            </p>
          </article>
        </div>

        <h3 className="th-section-title" style={{ fontSize: "clamp(23px, 3vw, 30px)", marginTop: 30 }}>
          Weekend admission and activities
        </h3>

        <div
          className="th-included"
          aria-label="Event pass inclusions"
        >
          <p>Full weekend event admission</p>
          <p>Two nights in our reserved group camping area with camping admission</p>
          <p>Friday evening campfire and planned family movie</p>
          <p>Saturday chili dinner, toppings, crackers and a cookie</p>
          <p>onX Navigation class</p>
          <p>GMRS Communications class</p>
          <p>Offgrid Power &amp; Camp Systems class</p>
          <p>Little Explorers scavenger hunt, nature bingo and trail badge craft</p>
          <p>Three-category judged rig and camp competition</p>
          <p>Free prize giveaways (no purchase necessary)</p>
          <p>PSO first anniversary celebration and slideshow</p>
          <p>Friday and Saturday s’mores</p>
          <p>Saturday campfire, music and stargazing with a provided telescope</p>
          <p>Relaxed camp time and optional community activities</p>
          <p>Optional easy, moderate and hard guided trail rides (park trail fees separate)</p>
        </div>

        <p className="th-section-description">
          Guided ride sign-ups take place on-site at PSO check-in using a QR code.
          Ride interest during registration does not reserve a spot. Children ages
          10 and under attend free and are included in the dinner
          and family activities. Bring your own drinks and other meals. Optional
          trail riding is $20 per day per person ages 11 and up, paid directly to
          AOP. Cabin lodging and trail fees are not included in admission.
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
            : registerLabel}
        </h2>

        <p>
          Complete one registration for your party and then continue to payment.
          Optional Trailhead and PSO shirt preorders are $25 each, S-XXL, picked up at the event.
        </p>

        <ol className="th-registration-steps">
          <li>
            <strong>Register your party.</strong>
            Include every attendee, including free children.
          </li>

          <li>
            <strong>Complete payment.</strong>
            Registration is confirmed only after successful payment.
          </li>

          <li>
            <strong>Check in at AOP first.</strong>
            Sign AOP’s waiver at the office before entering, then complete paper PSO waivers and receive wristbands at the camp check-in station.
          </li>
        </ol>

        {checkoutIsLive || isPreview ? (
          <div className="th-actions">
            <Link href="/thetrailhead/offgrid/register" className="th-button">
              {checkoutIsLive ? "Register for Offgrid" : "Preview registration"}
            </Link>
          </div>
        ) : (
          <p className="th-status" role="status">{closed ? "No admission sales at the gate." : "Registration and payment open January 10."}</p>
        )}

        <p>
          Advance registration only. Closes February 20 at 11:59 PM Eastern.
          Eligible admission refunds must be requested within seven days of purchase and no later than February 13 at 11:59 PM Eastern.
          Shirts are final sale. <Link href="/thetrailhead/offgrid/rules">Read event rules and terms.</Link>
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
              Offgrid updates
            </strong>

            <small>
              Updates from The Trailhead on Facebook.
            </small>
          </div>
        </a>

        <Link href="/thetrailhead">
          <div>
            <strong>
              Monthly Trailhead meets
            </strong>

            <small>
              Explore the free monthly Trailhead meet.
            </small>
          </div>
        </Link>
      </div>
    </div>
  );
}