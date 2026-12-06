import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-[#8B0000] text-white py-6">
      <div className="w-[90%] max-w-[1120px] mx-auto">
        <div className="flex gap-24">
          <p className="text-sm text-[#F5EBEB mt-8">
            &copy; 2026 CampusConnect. Helping lost things find their way back.
          </p>

          <div className="flex flex-col">
            <p className="text-md font-medium mb-2">Quick Links</p>

            <Link
              to="/"
              className="text-sm text-[#F5EBEB] hover:text-blue-400 transition-colors"
            >
              Home
            </Link>

            <Link
              to="about"
              className="text-sm text-[#F5EBEB] hover:text-blue-400 transition-colors"
            >
              About
            </Link>

            <Link
              to="register"
              className="text-sm text-[#F5EBEB] hover:text-blue-400 transition-colors"
            >
              Register
            </Link>
          </div>
          <div className="mt-6 flex flex-col">
            <Link
              to="browse"
              className="text-sm text-[#F5EBEB] hover:text-blue-400 transition-colors mt-2"
            >
              Browse
            </Link>

            <Link
              to="/browse?type=lost"
              className="text-sm text-[#F5EBEB] hover:text-blue-400 transition-colors"
            >
              Lost item
            </Link>

            <Link
              to="/browse?type=found"
              className="text-sm text-[#F5EBEB] hover:text-blue-400 transition-colors"
            >
              Found item
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
