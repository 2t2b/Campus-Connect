import { Link } from "react-router-dom";

const linkClass =
  "text-xs text-[#F5EBEB] transition-colors hover:text-white hover:underline";

function Footer() {
  return (
    <footer className="bg-[#8B0000] py-4 text-white">
      <div className="mx-auto flex w-[90%] max-w-[1120px] flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <p className="max-w-xs text-xs text-[#F5EBEB]">
          &copy; 2026 CampusConnect. Helping lost things find their way back.
        </p>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 sm:gap-x-16">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">Quick Links</p>
            <Link to="/" className={linkClass}>Home</Link>
            <Link to="/about" className={linkClass}>About</Link>
            <Link to="/register" className={linkClass}>Register</Link>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">Browse</p>
            <Link to="/browse" className={linkClass}>All items</Link>
            <Link to="/browse?type=lost" className={linkClass}>Lost items</Link>
            <Link to="/browse?type=found" className={linkClass}>Found items</Link>
          </div>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;