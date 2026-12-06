import { Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext";

function Home() {
  // Get the logged-in user and login function
  const { user, openLogin } = useAuth();

  // Steps displayed in the "How it works" section
  const steps = [
    {
      title: "Report it",
      description:
        "Lost something or found something? Add a photo, a description, and where it happened.",
    },
    {
      title: "Search and filter",
      description:
        "Browse by category, date, or location to see if someone already posted it.",
    },
    {
      title: "Submit a claim",
      description:
        "Think it's yours? Describe details only the owner would know.",
    },
    {
      title: "Get it back",
      description:
        "An admin checks your details. Track the claim from pending to approved.",
    },
  ];

  return (
    <>
      {/* Main homepage banner  */}
      <section className="mx-auto w-[90%] max-w-[1120px] mt-8 rounded-3xl bg-gradient-to-br from-[#f3f1ff] to-[#dfe3ff] px-6 py-14 md:px-12 md:py-20">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#24213f] md:text-5xl">
            CampusConnect
          </h1>

          <h2 className="mt-3 text-xl font-bold text-[#29264a] md:text-2xl">
            Lost something? Found something?
            <br />
            Get it back to its owner.
          </h2>

          <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">
            Post lost and found items, search what others have posted, and claim
            what's yours. Every claim is verified before an item is handed over.
          </p>

          {/* Show report link if logged in, otherwise open login */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/browse"
              className="rounded-lg bg-[#30285e] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#453399] active:scale-95 transition-all duration-200 hover:scale-105"
            >
              Browse items
            </Link>

            {user ? (
              <Link
                to="/report"
                className="rounded-lg bg-[#A6192E] px-6 py-3 text-sm font-bold transition hover:bg-[#861323] text-white "
              >
                Report an item
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className="rounded-lg border-2 border-[#5944b5] bg-white px-6 py-3 text-sm font-bold text-[#5944b5] transition hover:bg-[#5944b5] hover:text-white"
              >
                Report an item
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Explain how users can use CampusConnect */}
      <section className="mx-auto mt-12 w-[90%] max-w-[1120px]">
        <h2 className="text-2xl font-bold text-[#24213f]">How it works</h2>

        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ede9ff] text-sm font-bold text-[#5944b5]">
                {index + 1}
              </span>

              <h3 className="mt-4 text-base font-bold text-[#30285e]">
                {step.title}
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Encourage users to report found items */}
      <section className="mx-auto mt-12 mb-8 flex w-[90%] max-w-[1120px] flex-col items-start justify-between gap-4 rounded-3xl bg-[#30285e] px-6 py-8 md:flex-row md:items-center md:px-10">
        <div>
          <h2 className="text-xl font-bold text-white">
            Found something that isn't yours?
          </h2>

          <p className="mt-1 text-sm text-indigo-100">
            Post it so the owner can find it.
          </p>
        </div>

        {user ? (
          <Link
            to="/report"
            className="rounded-full bg-white px-6 py-3 text-sm font-bold text-[#30285e] transition hover:bg-[#ede9ff]"
          >
            Post a found item
          </Link>
        ) : (
          <button
            type="button"
            onClick={openLogin}
            className="rounded-full bg-[white] px-6 py-3 text-sm font-bold text-[#30285e] transition hover:bg-[#ede9ff]"
          >
            Post a found item
          </button>
        )}
      </section>
    </>
  );
}

export default Home;
