import type { Metadata } from "next";
import Link from "next/link";
import { canCheckout } from "../../lib/offgrid-server";
import { ADMISSION_PRICES, registrationWindow } from "../../lib/offgrid";
import "./offgrid-polish.css";

export const dynamic = "force-dynamic";

const eventUrl = "https://www.peachstateoffroad.com/thetrailhead/offgrid";
const shareImage = "https://www.peachstateoffroad.com/offgrid-assets/social-preview.jpg";
const description = "March 5-7, 2027 at Adventure Off Road Park. Reserved group camping, optional trail rides, practical overlanding workshops, community chili dinner and PSO's first anniversary. Camping from $45; kids 10 and under free.";

export const metadata: Metadata = {
  title: "The Trailhead: Offgrid 2027 | March 5-7",
  description,
  alternates: { canonical: eventUrl },
  openGraph: {
    type: "website",
    title: "The Trailhead: Offgrid 2027",
    description,
    url: eventUrl,
    siteName: "The Trailhead",
    images: [{ url: shareImage, width: 1200, height: 630, alt: "The Trailhead Offgrid 2027, March 5-7 at Adventure Off Road Park" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Trailhead: Offgrid 2027",
    description,
    images: [shareImage],
  },
};

const weekend = [
  {
    day: "FRIDAY / MARCH 5",
    title: "Settle into camp",
    activities: ["Arrival, check-in and camp setup", "Meet your neighbors", "Campfires, s’mores and a planned family movie"],
  },
  {
    day: "SATURDAY / MARCH 6",
    title: "Make the day yours",
    activities: [
      "onX navigation and GMRS workshops",
      "Optional easy, moderate and hard guided rides",
      "Kids’ activities, rig judging and open camp time",
      "Chili dinner, anniversary celebration and Under the Stars",
    ],
  },
  {
    day: "SUNDAY / MARCH 7",
    title: "One more camp morning",
    activities: ["Offgrid Power & Camp Systems workshop", "Coffee and conversations", "Pack up, leave camp clean and head home"],
  },
];

const highlights = [
  { title: "Life at camp", items: ["Full weekend admission", "Two nights of primitive camping with a camping pass", "A designated group camping area reserved for Offgrid attendees", "Plenty of unstructured time to relax"] },
  { title: "Adventure & skills", items: ["onX Navigation workshop", "GMRS Communications workshop", "Offgrid Power & Camp Systems workshop", "Optional easy, moderate and hard guided trail rides (park fees separate)"] },
  { title: "Food & family", items: ["Saturday chili dinner, toppings, crackers and a cookie", "Little Explorers scavenger hunt, nature bingo and trail badge craft", "Friday and Saturday campfires and s’mores", "Planned Friday family movie"] },
  { title: "Community & celebration", items: ["Three-category judged rig and camp competition", "Free prize giveaways (no purchase necessary)", "PSO first anniversary celebration and slideshow", "Saturday music and stargazing with a provided telescope"] },
];

const competitions = [
  { title: "Best Camp Setup", description: "Organization, functionality, comfort and presentation." },
  { title: "Best Offgrid Power Setup", description: "Practical, efficient and safely organized power solutions." },
  { title: "Most Resourceful Setup", description: "Creative problem-solving and thoughtful use of gear and budget." },
];

const photos = [
  { src: "/offgrid-assets/trail.jpg", alt: "A community member’s overland Tacoma crossing a creek", caption: "Explore the trails" },
  { src: "/offgrid-assets/camp.jpg", alt: "A member’s Toyota 4Runner with an awning and camp setup", caption: "Put your gear to use" },
  { src: "/offgrid-assets/community.jpg", alt: "Peach State members gathered together on a previous ride", caption: "Find your people" },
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
    <div className="th-page th-offgrid-page th-offgrid-landing">
      <section className="th-offgrid-hero" aria-labelledby="offgrid-title">
        <div className="th-offgrid-hero-content">
          <div className="th-offgrid-hero-copy">
            <p className="th-eyebrow">Reserved group camping • Overlanding • Community</p>
            <h1 id="offgrid-title"><span>The Trailhead:</span>OFFGRID</h1>
            <div className="og-event-facts">
              <strong>March 5-7, 2027</strong>
              <span>Adventure Off Road Park | South Pittsburg, TN</span>
            </div>
            <p className="th-offgrid-lead">
              Pack the rig, put your camping gear to use and leave the everyday routine behind.
              Enjoy a dedicated camping area reserved for Offgrid attendees, optional trail rides,
              practical workshops, campfires and time with good company.
            </p>
            <p className="og-hero-anniversary">Featuring the first anniversary celebration of Peach State Off-Road &amp; Overlanding.</p>
            <div className="og-hero-price">
              <strong>${ADMISSION_PRICES.camping.solo / 100} solo</strong>
              <strong>${ADMISSION_PRICES.camping.duo / 100} for two</strong>
              <span>Kids 10 &amp; under free</span>
            </div>
            <div className="th-actions">
              <a href="#offgrid-registration" className="th-button">
                {checkoutIsLive ? "Register for Offgrid" : registerLabel}
              </a>
              <a href="#offgrid-pricing" className="th-text-link">View passes &amp; pricing</a>
            </div>
          </div>
          <div className="th-offgrid-logo-wrap">
            <img src="/offgrid-logo.png" alt="The Trailhead: Offgrid logo" width={1254} height={1254}
              className="th-offgrid-logo" loading="eager" decoding="async" />
          </div>
        </div>
      </section>

      <section className="og-photo-strip" aria-label="Our overlanding community">
        {photos.map(photo => (
          <figure key={photo.src}>
            <img src={photo.src} alt={photo.alt} width={900} height={580} loading="eager" decoding="async" />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </section>
      <p className="og-photo-credit">Real moments from previous rides and campouts with our community.</p>

      <nav className="og-section-nav" aria-label="Offgrid page sections">
        <a href="#offgrid-pricing">Passes &amp; pricing</a>
        <a href="#offgrid-weekend">Weekend lineup</a>
        <a href="#offgrid-included">What's included</a>
        <a href="#offgrid-questions">FAQ</a>
      </nav>

      <section className="th-section" id="offgrid-pricing" aria-labelledby="camping-title">
        <p className="th-eyebrow">Settle in for the weekend</p>
        <h2 className="th-section-title" id="camping-title">Your spot at camp</h2>
        <p className="th-section-description">
          Our primitive field camping area is reserved exclusively for Offgrid attendees.
          AOP will provide a dedicated field or private section of a larger field for our group.
          Cabin lodging is booked and paid directly to AOP.
        </p>
        <div className="th-price-grid og-prices">
          {([
            { kind: "camping", label: "Reserved group camping + event", title: "Weekend camping pass", description: "Includes two nights of reserved primitive field camping and weekend activities." },
            { kind: "cabin", label: "Cabin guest admission only", title: "Weekend event pass", description: "Includes weekend activities. Cabin lodging is separate and paid directly to AOP." },
          ] as const).map(option => (
            <article className="th-price-card" key={option.kind}>
              <p className="th-eyebrow">{option.label}</p>
              <h3>{option.title}</h3>
              <div className="og-price-pair">
                <div><strong>${ADMISSION_PRICES[option.kind].solo / 100}</strong><span>Solo</span></div>
                <div><strong>${ADMISSION_PRICES[option.kind].duo / 100}</strong><span>For two</span></div>
              </div>
              <p className="og-additional">${ADMISSION_PRICES[option.kind].additional / 100} each additional guest ages 11+</p>
              <p className="og-pass-description">{option.description}</p>
            </article>
          ))}
        </div>
        <div className="og-price-notes">
          <p><strong>Kids 10 and under attend free.</strong> Dinner and family activities are included. Register every attendee.</p>
          <p><strong>Optional trail access is separate.</strong> $20/person/day for ages 11+, paid directly to AOP. Children 10 and under ride free.</p>
        </div>
        <div className="th-actions og-price-action">
          <a className="th-button" href="#offgrid-registration">{checkoutIsLive ? "Get your pass" : "Registration details"}</a>
        </div>
      </section>

      <section className="th-section" id="offgrid-weekend" aria-labelledby="weekend-title">
        <p className="th-eyebrow">Three days. One community.</p>
        <h2 className="th-section-title" id="weekend-title">The weekend lineup</h2>
        <p className="th-section-description">Explore, learn or slow down at camp. All activities are optional, and Saturday afternoon is kept open for the trails or relaxing. Specific activity times will be shared closer to the event.</p>
        <div className="th-program og-program">
          {weekend.map(day => (
            <article key={day.day}>
              <p className="th-eyebrow">{day.day}</p>
              <h3>{day.title}</h3>
              <ul className="th-list">{day.activities.map(activity => <li key={activity}>{activity}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className="th-section og-evening" aria-labelledby="under-stars-title">
        <div className="og-anniversary">
          <div>
            <p className="th-eyebrow">A milestone worth celebrating</p>
            <h2 className="th-section-title">One year of Peach State Off-Road &amp; Overlanding</h2>
            <p>Saturday evening, join the community that built PSO for its first anniversary celebration, slideshow, rig awards and prize giveaways. Everyone is welcome.</p>
          </div>
          <img src="/logo.png" alt="Peach State Off-Road & Overlanding" width={3456} height={576} loading="eager" decoding="async" />
        </div>
        <div className="og-stars">
          <img src="/offgrid-assets/campfire.jpg" alt="Our community sharing a campfire during a previous Coalmont campout" width={800} height={500} loading="lazy" decoding="async" />
          <div>
            <p className="th-eyebrow">Saturday evening</p>
            <h2 className="th-section-title" id="under-stars-title">Under the Stars</h2>
            <p>Gather for a community chili dinner, campfires, music and s’mores. Enjoy telescope viewing, weather permitting. A telescope will be provided, and you're welcome to bring your own.</p>
            <div className="og-evening-tags"><span>Community dinner</span><span>Campfire &amp; music</span><span>Stargazing</span></div>
          </div>
        </div>
      </section>

      <section className="th-section" id="offgrid-included" aria-labelledby="included-title">
        <p className="th-eyebrow">A full weekend experience</p>
        <h2 className="th-section-title" id="included-title">What's included</h2>
        <div className="og-benefits">
          {highlights.map(group => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <ul className="th-list">{group.items.map(item => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </div>
        <p className="og-fine-print">Guided ride interest during registration does not reserve a spot. Sign up on-site using the printed QR code at PSO check-in. Bring your own drinks and other meals. Cabin lodging and trail fees are separate.</p>
      </section>

      <section className="th-section" aria-labelledby="awards-title">
        <p className="th-eyebrow">Celebrate creativity and community</p>
        <h2 className="th-section-title" id="awards-title">Giveaways &amp; rig competition</h2>
        <p className="th-section-description">Show us how you make life off the grid work for you, whether you camp with a simple ground tent or a fully equipped overland rig. Every eligible attending setup is considered automatically, with no sign-up required.</p>
        <div className="th-program og-program og-awards">
          {competitions.map((category, index) => (
            <article key={category.title}>
              <p className="th-eyebrow">Category 0{index + 1}</p>
              <h3>{category.title}</h3>
              <p>{category.description}</p>
            </article>
          ))}
        </div>
        <p className="og-fine-print">One judged award per rig. Winners are recognized Saturday evening. A free prize drawing is also planned: one entry and one drawing prize per eligible rig. Winners must be present. No purchase necessary.</p>
      </section>

      <section
        className="th-section th-registration"
        id="offgrid-registration"
        aria-labelledby="registration-title"
        style={{ padding: "clamp(18px, 2.5vw, 28px)" }}
      >
        <p className="th-eyebrow">Your weekend starts here</p>

        <h2
          className="th-section-title"
          id="registration-title"
          style={{ fontSize: "clamp(24px, 2.8vw, 34px)", marginBottom: 12 }}
        >
          {checkoutIsLive
            ? "Register for Offgrid"
            : registerLabel}
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
            gap: "12px 24px",
            fontSize: 14,
            lineHeight: 1.55,
            color: "var(--th-muted)",
          }}
        >
          <div>
            <strong style={{ color: "var(--th-cream)", display: "block", marginBottom: 4 }}>
              Get your weekend pass
            </strong>
            <p style={{ margin: 0 }}>
              Register every attendee, including free children. Successful payment
              confirms your registration. Optional $25 Trailhead and PSO shirts
              (S-XXL) are available for event pickup.
            </p>
          </div>
          <div>
            <strong style={{ color: "var(--th-cream)", display: "block", marginBottom: 4 }}>
              Arrive and check in
            </strong>
            <p style={{ margin: 0 }}>
              Visit the AOP office first to sign the park waiver. Then complete
              your paper PSO waivers and collect wristbands at camp check-in.
            </p>
          </div>
        </div>

        {checkoutIsLive || isPreview ? (
          <div className="th-actions" style={{ marginTop: 16 }}>
            <Link href="/thetrailhead/offgrid/register" className="th-button">
              {checkoutIsLive ? "Register for Offgrid" : "Preview registration"}
            </Link>
          </div>
        ) : null}

        <div
          style={{
            borderTop: "1px solid var(--th-earth)",
            marginTop: 16,
            paddingTop: 12,
            fontSize: 13,
            lineHeight: 1.6,
            color: "var(--th-muted)",
          }}
        >
          <p style={{ margin: "0 0 5px" }}>
            <strong style={{ color: "var(--th-cream)" }}>
              Advance registration only. Closes February 20 at 11:59 PM Eastern.
            </strong>
          </p>
          <p style={{ margin: 0 }}>
            Eligible admission refunds must be requested within seven days of
            purchase and no later than February 13 at 11:59 PM Eastern. Shirts are
            final sale. <Link href="/thetrailhead/offgrid/rules">Read event rules and terms.</Link>
          </p>
        </div>
      </section>


      <section className="th-section" id="offgrid-questions" aria-labelledby="offgrid-questions-title">
        <p className="th-eyebrow">Before you pack</p>
        <h2 className="th-section-title" id="offgrid-questions-title">A few things to know</h2>
        <div className="th-faq" style={{ marginTop: 18 }}>
          {faqs.map(faq => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <div className="th-faq-answer">{faq.answer}</div>
            </details>
          ))}
        </div>
      </section>

      <div className="th-section th-bottom-links">
        <a href="https://www.facebook.com/thetrailhead.ga" target="_blank" rel="noopener noreferrer"><div><strong>Offgrid updates</strong><small>Updates from The Trailhead on Facebook.</small></div></a>
        <Link href="/thetrailhead"><div><strong>Monthly Trailhead meets</strong><small>Explore the free monthly Trailhead meet.</small></div></Link>
      </div>
    </div>
  );
}