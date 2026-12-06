import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { user, loading: authLoading, register, openLogin } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Redirects users who are already logged in
  if (!authLoading && user) {
    return <Navigate to="/" replace />;
  }

  // Handles registration and displays any errors returned by the server
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);

    try {
      await register({ full_name: fullName, email, password, confirmPassword });
      navigate("/");
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || {});
    }

    setLoading(false);
  };

  return (
    <section className="w-[90%] max-w-md mx-auto py-12">
      <div className="panel bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#24213f]">
            Create your account
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Sign up to report lost items, post found items, and claim yours.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="field flex flex-col gap-1">
            <label
              htmlFor="fullName"
              className="text-sm font-semibold text-gray-700"
            >
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              maxLength={100}
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-teal-700 focus:outline-none"
              placeholder="Enter your name"
            />
            {fieldErrors.full_name && (
              <span className="field-error text-xs font-medium text-red-600">
                {fieldErrors.full_name}
              </span>
            )}
          </div>

          <div className="field flex flex-col gap-1">
            <label
              htmlFor="register-email"
              className="text-sm font-semibold text-gray-700"
            >
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={150}
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-teal-700 focus:outline-none"
              placeholder="Enter your email"
            />
            {fieldErrors.email && (
              <span className="field-error text-xs font-medium text-red-600">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="field flex flex-col gap-1">
            <label
              htmlFor="register-password"
              className="text-sm font-semibold text-gray-700"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              maxLength={200}
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-teal-700 focus:outline-none"
              placeholder="Enter your password"
            />
            {fieldErrors.password && (
              <span className="field-error text-xs font-medium text-red-600">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div className="field flex flex-col gap-1">
            <label
              htmlFor="confirm-password"
              className="text-sm font-semibold text-gray-700"
            >
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              className="input w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-teal-700 focus:outline-none"
              placeholder="Confirm your password"
            />
            {fieldErrors.confirmPassword && (
              <span className="field-error text-xs font-medium text-red-600">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="alert-error rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn w-full py-3 mt-2 rounded-lg bg-[#30285e] text-white font-bold hover:bg-[#453399] disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Please wait..." : "Sign up"}
          </button>
        </form>

        <p className="text-[#4b5563] text-sm mt-5 text-center">
          Already have an account?{" "}
          <button
            type="button"
            onClick={openLogin}
            className="font-semibold text-teal-800 underline hover:text-teal-950 cursor-pointer"
          >
            Log in
          </button>
        </p>

        <p className="text-center text-sm mt-2">
          <Link to="/" className="text-gray-500 underline hover:text-gray-700">
            Back to browsing
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Register;
