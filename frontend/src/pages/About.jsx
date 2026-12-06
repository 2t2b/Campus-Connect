import { Link } from "react-router-dom";

const steps = [
  {
    title: "Report it",
    text: "Lost something or found something? Post the item with a description, a photo, and where it happened.",
  },
  {
    title: "Search and match",
    text: "Browse posted items and filter by category, date, or location to find a match.",
  },
  {
    title: "Submit a claim",
    text: "See your item? Send a claim with details only the owner would know.",
  },
  {
    title: "Get it verified",
    text: "An admin reviews your claim. Once approved, you can arrange to pick up your item.",
  },
];

const audiences = [
  {
    title: "Students",
    text: "Lost your ID, charger, or notebook between classes? Post it and check back for matches.",
  },
  {
    title: "Faculty and staff",
    text: "Turn in items you find around campus so they reach their owners instead of a drawer.",
  },
  {
    title: "Admins",
    text: "Review claims, verify ownership, and keep every report organized in one place.",
  },
];

export default function About() {
  return (
    <main className="mx-auto max-w-[1008px] px-5 pb-16 pt-7 font-sans leading-relaxed text-[#26214f]">

      <section className="rounded-3xl bg-gradient-to-br from-[#f4f1ff] to-[#dfe3ff] px-6 py-8 sm:px-11 sm:py-12">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          About CampusConnect
        </h1>
        <p className="mt-4 max-w-[62ch] text-lg text-[#4a4d63]">
          CampusConnect is a lost and found system that helps students and
          school personnel return lost items to their owners, quickly and
          safely.
        </p>
      </section>

      <section className="mt-14 grid items-start gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="mb-4 text-2xl font-bold">Why we built it</h2>
          <p className="max-w-[62ch] text-[#4a4d63]">
            Lost items usually end up in a bin at the guard house or in a group
            chat that scrolls away in an hour. Owners don't know where to look,
            and finders don't know who to hand things to.
          </p>
          <p className="mt-3 max-w-[62ch] text-[#4a4d63]">
            CampusConnect puts every lost and found report in one searchable
            place, so the person who lost an item and the person who found it
            can actually meet.
          </p>
        </div>
        <aside className="rounded-r-2xl border-l-[5px] border-[#8b0000] bg-white p-6 shadow-md shadow-[#26214f]/10">
          <h3 className="mb-2 text-lg font-bold text-[#8b0000]">
            Every claim is verified
          </h3>
          <p className="text-[#4a4d63]">
            Anyone can say an item is theirs. Before anything is handed over,
            the claimant provides identifying details, and an admin checks them
            against the original report. Only approved claims move forward.
          </p>
        </aside>
      </section>

      {/* Displays each step by looping through the steps array */}
      <section className="mt-14">
        <h2 className="mb-4 text-2xl font-bold">How it works</h2>
        <ol className="grid gap-5">
          {steps.map((step, i) => (
            <li key={step.title} className="flex items-start gap-4">
              {/* Displays the step number automatically */}
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[#8b0000] font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold">{step.title}</h3>
                <p className="max-w-[62ch] text-[#4a4d63]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Displays the intended users by looping through the audiences array */}
      <section className="mt-14">
        <h2 className="mb-4 text-2xl font-bold">Who it's for</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {audiences.map((a) => (
            <div
              key={a.title}
              className="rounded-2xl border border-[#d9dcec] bg-white p-5"
            >
              <h3 className="mb-2 font-bold">{a.title}</h3>
              <p className="text-[#4a4d63]">{a.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final section with links to browse and report items */}
      <section className="mt-16 rounded-3xl bg-[#26214f] px-6 py-8 text-white sm:px-11 sm:py-10">
        <h2 className="mb-2 text-2xl font-bold">Lost or found something?</h2>
        <p className="text-[#d6d8f0]">
          It takes a minute to post, and it might save someone's day.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/browse"
            className="rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#26214f] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffb3bd]"
          >
            Browse items
          </Link>
          <Link
            to="/report"
            className="rounded-lg bg-[#a51c30] px-5 py-3 text-sm font-bold text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#ffb3bd]"
          >
            Report an item
          </Link>
        </div>
      </section>
    </main>
  );
}
