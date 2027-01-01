import type { Metadata } from "next";
import Link from "next/link";
import { canCheckout } from "../../lib/offgrid-server";
import { ADMISSION_PRICES, DINNER_PRICES, registrationWindow } from "../../lib/offgrid";
import "./offgrid-polish.css";
import OffgridRegistrationAction from "./OffgridCapacity";
import OffgridFilm from "./OffgridFilm";

export const dynamic = "force-dynamic";

const eventUrl = "https://www.peachstateoffroad.com/thetrailhead/offgrid";
const shareImage = "https://www.peachstateoffroad.com/offgrid-assets/social-preview-skeenah.jpg";
const description = "March 5-7, 2027 at Skeenah Creek Campground & Mill in Suches, GA. Private open field camping, creekside fishing, optional trail rides, practical workshops and PSO’s first anniversary. Camping from $40; children under 12 free. Limited to 40 attendee rigs.";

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
    images: [{ url: shareImage, width: 1200, height: 630, alt: "The Trailhead Offgrid 2027, March 5-7 in Suches, Georgia" }],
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
      "Optional chili dinner, anniversary celebration and Under the Stars",
    ],
  },
  {
    day: "SUNDAY / MARCH 7",
    title: "One more camp morning",
    activities: ["Offgrid Power & Camp Systems workshop", "Coffee and conversations", "Pack up, leave camp clean and head home"],
  },
];

const highlights = [
  { title: "Life at camp", items: ["Private open field camping for your selected night(s)", "Bathhouse and covered pavilion", "Historic mill, waterfall and creekside fishing below the falls", "Plenty of unstructured time to relax"] },
  { title: "Adventure & skills", items: ["onX Navigation workshop", "GMRS Communications workshop", "Offgrid Power & Camp Systems workshop", "Optional easy, moderate and hard trail rides"] },
  { title: "Food & family", items: ["Optional Saturday chili dinner preorder", "Little Explorers scavenger hunt, nature bingo and trail badge craft", "Friday and Saturday campfires and s’mores", "Family movie night under the stars"] },
  { title: "Community & celebration", items: ["Three-category judged rig and camp competition", "Free prize giveaways (no purchase necessary)", "PSO first anniversary celebration and slideshow", "Saturday music and stargazing with a provided telescope"] },
];

const competitions = [
  { title: "Best Camp Setup", description: "Organization, functionality, comfort and presentation." },
  { title: "Best Offgrid Power Setup", description: "Practical, efficient and safely organized power solutions." },
  { title: "Most Resourceful Setup", description: "Creative problem-solving and thoughtful use of gear and budget." },
];

const photos = [
  { src: "/offgrid-assets/trail.jpg", alt: "A community member’s overland Tacoma crossing a creek", caption: "Explore the trails" },
  { src: "/offgrid-assets/skeenah-camp.webp", alt: "Overlanding rigs set up at Skeenah Creek Campground", caption: "Make camp your way" },
  { src: "/offgrid-assets/community.jpg", alt: "Peach State members gathered together on a previous ride", caption: "Find your people" },
];

const faqs = [
  {
    question: "Are other private accommodations available?",
    answer: (<><p>Yes. Skeenah offers a limited selection of private accommodations, subject to availability:</p><ul className="th-list"><li>Glamping Tent (sleeps 2): $50/night</li><li>Vintage Shasta (sleeps 2): $70/night</li><li>Bunkhouse (sleeps up to 6): $75/night</li><li>Red Dragon Cabin (two twin beds): $100/night + $50 cleaning fee</li><li>Tiny Home on the Hill (sleeps 2): $125/night + $50 cleaning fee</li></ul><p>Two-night minimum, plus applicable taxes. Pet policies vary by accommodation. Lodging must be booked and paid directly through Skeenah.</p><p><strong>Offgrid weekend admission for lodging guests:</strong> $30 solo, $50 for two, $15 each additional guest age 12+. Children under 12 attend free. Dinner and shirts are optional. After booking lodging, register separately and select the private accommodations option.</p><p>Call Brian at <a href="tel:7068385500">706-838-5500</a>. <a className="th-text-link" href="https://skeenahcampground.com/ways-to-stay" target="_blank" rel="noopener noreferrer">View photos and lodging details.</a> <Link className="th-text-link" href="/thetrailhead/offgrid/register">Offgrid registration.</Link></p></>),
  },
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
    question: "What does registration include?",
    answer:
      "Camping for your selected night(s) and event activities are included in camping admission. Optional chili dinner and shirt preorders are available separately.",
  },
  {
    question: "Can I bring the family?",
    answer:
      "Yes. Children under 12 attend free and can join family activities. Ages 12 and up require paid admission. Optional chili dinner is available separately for all ages. Include everyone in your registration.",
  },
  {
    question: "What camping setups are welcome?",
    answer:
      "Vehicle camping, rooftop tents, ground tents and overland trailers. Tell us your setup during registration so we can plan the space. This event offers private open field camping, not reserved RV hookups.",
  },
  {
    question: "How will registration and payment work?",
    answer:
      "Complete your party information, review the total and pay through the event registration page. One registration covers one rig. Limited to 40 attendee rigs. A spot is temporarily held during checkout and registration is confirmed after successful payment. Advance registration only; no admission sales at the gate.",
  },
  {
    question: "Can I bring my pet?",
    answer:
      "Yes, Skeenah is pet friendly. Keep pets under control, clean up after them and follow campground rules.",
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
      <OffgridFilm />
      <section className="th-offgrid-hero" aria-labelledby="offgrid-title">
        <div className="th-offgrid-hero-content">
          <div className="th-offgrid-hero-copy">
            <p className="th-eyebrow">Private open field camping • Overlanding • Community</p>
            <h1 id="offgrid-title"><span>The Trailhead:</span>OFFGRID</h1>
            <div className="og-event-facts">
              <strong>March 5-7, 2027</strong>
              <span>Skeenah Creek Campground &amp; Mill | Suches, GA</span>
            </div>
            <p className="th-offgrid-lead">
              Pack the rig, put your camping gear to use and leave the everyday routine behind.
             Wake up in the North Georgia mountains, fish below the waterfall, explore scenic trails or simply unwind at camp. Enjoy optional trail rides, practical workshops and evenings around the fire.
            </p>
            <p className="og-hero-anniversary">Featuring the first anniversary celebration of Peach State Off-Road &amp; Overlanding.</p>
            <div className="og-hero-price">
              <strong>From ${ADMISSION_PRICES.friday.solo / 100} solo</strong>
              <strong>From ${ADMISSION_PRICES.friday.duo / 100} for two</strong>
              <span>Kids under 12 free</span>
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

      <nav className="og-section-nav" aria-label="Offgrid page sections">
        <a href="#offgrid-pricing">Passes &amp; pricing</a>
        <a href="#offgrid-destination">The destination</a>
        <a href="#offgrid-weekend">Weekend lineup</a>
        <a href="#offgrid-included">What's included</a>
        <a href="#offgrid-questions">FAQ</a>
      </nav>

      <section className="th-section" id="offgrid-pricing" aria-labelledby="camping-title">
        <p className="th-eyebrow">Settle in for the weekend</p>
        <h2 className="th-section-title" id="camping-title">Your spot at camp</h2>
        <p className="th-section-description">
          Choose the night that works for you or stay the entire weekend. Enjoy private open field camping, our covered pavilion, the heated bathhouse with hot showers, and the campground’s outdoor spaces. Friday-only campers are welcome to enjoy Saturday’s activities before departing that evening.
        </p>
        <div className="th-price-grid og-prices">
          {([
            { kind: "friday", label: "Friday or Saturday", title: "One-night camping", description: "Choose Friday night or Saturday night during registration." },
            { kind: "both", label: "Friday and Saturday", title: "Full weekend camping", description: "Stay both nights and enjoy the full Offgrid experience." },
          ] as const).map(option => (
            <article className="th-price-card" key={option.kind}>
              <p className="th-eyebrow">{option.label}</p>
              <h3>{option.title}</h3>
              <div className="og-price-pair">
                <div><strong>${ADMISSION_PRICES[option.kind].solo / 100}</strong><span>Solo</span></div>
                <div><strong>${ADMISSION_PRICES[option.kind].duo / 100}</strong><span>For two</span></div>
              </div>
              <p className="og-additional">${ADMISSION_PRICES[option.kind].additional / 100} each additional guest ages 12+</p>
              <p className="og-pass-description">{option.description}</p>
            </article>
          ))}
        </div>
        <div className="og-price-notes">
          <p><strong>Children under 12 attend free.</strong> Register every attendee. One registration reserves one of 40 rig spots for the event, regardless of camping nights.</p>
          <p><strong>Saturday chili dinner is optional.</strong> Preorder for ${DINNER_PRICES.adult/100} ages 12+ or ${DINNER_PRICES.child/100} under 12. Shirts are available separately for $25 each.</p>
        </div>
        <div className="th-actions og-price-action">
          <a className="th-button" href="#offgrid-registration">{checkoutIsLive ? "Get your pass" : "Registration details"}</a>
        </div>
      </section>

      <section className="th-section" id="offgrid-destination" aria-labelledby="destination-title">
        <p className="th-eyebrow">A mountain retreat in Suches, Georgia</p>
        <h2 className="th-section-title" id="destination-title">Explore at your own pace</h2>
        <p className="th-section-description">Skeenah Creek Campground &amp; Mill is nestled beside a historic grist mill with a scenic waterfall. The campground is part of the experience, not just a place to park.</p>
        <div className="og-destination-grid">
          <div className="og-destination-photos"><img src="/offgrid-assets/skeenah-mill.webp" alt="Historic Skeenah mill and waterfall" width={800} height={500} loading="lazy" decoding="async"/><img src="/offgrid-assets/skeenah-mountains.webp" alt="Mountain scenery from the Skeenah campground gallery" width={800} height={500} loading="lazy" decoding="async"/></div>
          <div>
            <h3>Stay close to camp</h3>
            <ul className="th-list"><li>Creekside fishing below the waterfall only (valid fishing license and regulations as applicable)</li><li>Historic mill and scenic waterfall</li><li>Private open field camping, bathhouse and covered pavilion</li><li>Pet friendly and plenty of room to slow down</li></ul>
            <h3>Venture a little farther</h3><p>Nearby hiking, waterfall walks, the Toccoa River Swinging Bridge and scenic mountain drives. Explore independently at your own pace.</p>
            <p><strong>20 Skeenah Gap Road, Suches, GA 30572</strong></p><a className="th-text-link" href="https://skeenahcampground.com/" target="_blank" rel="noreferrer">Explore the campground</a>
          </div>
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
            <p>Bring your camp meal or preorder our chili dinner, then gather for campfires, music and s’mores. Enjoy telescope viewing, weather permitting. A telescope will be provided, and you're welcome to bring your own.</p>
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
        <p className="og-fine-print">Guided ride interest during registration does not reserve a spot. Sign up on-site using the printed QR code at PSO check-in. Bring your own drinks and other meals.</p>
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
              Get your camping pass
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
              Check in with PSO, complete paper waivers and collect wristbands. We will share detailed arrival instructions before the event.
            </p>
          </div>
        </div>

        {(checkoutIsLive || isPreview) && <OffgridRegistrationAction checkoutEnabled={checkoutIsLive} preview={isPreview}/>}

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
              Advance registration only. Limited to 40 attendee rigs. Closes when full or February 20 at 11:59 PM Eastern.
            </strong>
          </p>
          <p style={{ margin: 0 }}>
            Eligible admission and dinner refunds must be requested within seven days of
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