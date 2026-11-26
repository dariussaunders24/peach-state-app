import Link from "next/link";

const faqs = [
  {
    question: "What is The Trailhead?",
    answer:
      "The Trailhead is a free monthly off-road, overland, outdoor, and automotive community meet hosted by Peach State Off-Road & Overlanding. It brings together enthusiasts, families, local businesses, and the outdoor community in a relaxed, welcoming environment.",
  },
  {
    question: "Is The Trailhead open to the public?",
    answer:
      "Yes. You do not need a Peach State membership or app account to attend the monthly meet.",
  },
  {
    question: "Does it cost anything to attend?",
    answer:
      "The monthly Trailhead meet is free to attend. Food, drinks, and merchandise are available for purchase. Special events such as Trailhead: Offgrid have their own registration and pricing.",
  },
  {
    question: "Do I need to RSVP?",
    answer:
      "There is no RSVP or registration requirement for the monthly meet. Just show up and enjoy it. Offgrid is a separate camping event and requires registration and payment.",
  },
  {
    question: "When and where is The Trailhead?",
    answer:
      "The Trailhead is held monthly. Visit the Event Info page for the next meet’s date, time, location, and details. Monthly events and updates are also shared on The Trailhead’s Facebook page.",
  },
  {
    question: "What happens at The Trailhead?",
    answer:
      "Check out vehicles and Featured Rigs, connect with vendors, grab food or coffee, and spend time with people who share your interest in vehicles and the outdoors. Kids can enjoy simple Little Explorers activities. Special features and activities vary each month.",
  },
  {
    question: "Do I need an off-road vehicle?",
    answer:
      "No. All makes, models, and build levels are welcome, including stock vehicles and daily drivers. You do not need to bring a vehicle specifically for display.",
  },
  {
    question: "Do I have to be a Peach State member?",
    answer:
      "No. The Trailhead is hosted by Peach State Off-Road & Overlanding, but the monthly meet is open to everyone.",
  },
  {
    question: "Is The Trailhead family friendly?",
    answer:
      "Yes. Families and kids are welcome. Little Explorers offers stickers and simple activities that change each month, giving younger attendees their own way to enjoy the meet.",
  },
  {
    question: "What can kids do at The Trailhead?",
    answer:
      "Stop by the Trailhead / PSO tent for Little Explorers stickers and the month’s simple activity. Activities may include crafts or other hands-on fun. You can find the current activity on the homepage when details are available.",
  },
  {
    question: "What is Trailhead: Offgrid?",
    answer:
      "Offgrid takes the community beyond the monthly meet for a camping weekend with trails, skills sessions, family activities, and time together at camp. The March 5–7, 2027 weekend celebrates Peach State’s first anniversary. Visit the Offgrid page for its planned program and registration updates.",
  },
  {
    question: "Can I bring my pet?",
    answer:
      "Yes. The monthly meet is pet friendly. Owners are responsible for keeping pets under control and cleaning up after them. Check the Offgrid event information for its venue-specific guidance.",
  },
  {
    question: "Can I bring something to sell or trade?",
    answer:
      "Yes. Attendees may bring off-road, overland, camping, recovery, and vehicle-related gear to buy, sell, or trade. Items remain the responsibility of the individual attendees involved.",
  },
  {
    question: "How do I become a Featured Rig?",
    answer:
      "Featured Rig submissions are open to everyone. Visit the Featured Rigs page and submit your vehicle using the online form. Selected vehicles may receive a dedicated display spot at an upcoming Trailhead.",
  },
  {
    question:
      "Does my vehicle have to be heavily modified to be a Featured Rig?",
    answer:
      "No. Featured Rigs are not selected only by modification level or cost. Interesting builds, unique platforms, purpose-built vehicles, creative setups, and rigs with a great story are all encouraged to apply.",
  },
  {
    question: "Can my business become a vendor?",
    answer:
      "Businesses and organizations can submit a vendor inquiry through the Vendors page. Submitting an inquiry does not guarantee vendor space. Participation is subject to approval and available space.",
  },
];

export default function TrailheadFAQPage() {
  return (
    <div className="th-page">
      <section className="th-page-intro">
        <p className="th-eyebrow">
          A little more information
        </p>

        <h1>Before you head over.</h1>

        <p>
          Your first Trailhead should feel easy. Here are
          the answers to a few common questions about the
          monthly meet and Offgrid.
        </p>
      </section>

      <div className="th-faq">
        {faqs.map((faq) => (
          <details key={faq.question}>
            <summary>{faq.question}</summary>

            <div className="th-faq-answer">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>

      <section className="th-section th-note">
        <p className="th-eyebrow">
          We’ll see you at the meet
        </p>

        <h2 className="th-section-title">
          Come find your people.
        </h2>

        <p>
          No membership. No special vehicle required.
          Check the next monthly meet’s details and come
          hang out with the community.
        </p>

        <div className="th-actions">
          <Link
            href="/thetrailhead/event"
            className="th-button"
          >
            View the next Trailhead →
          </Link>

          <Link
            href="/thetrailhead/offgrid"
            className="th-text-link"
          >
            Explore Offgrid →
          </Link>
        </div>
      </section>
    </div>
  );
}