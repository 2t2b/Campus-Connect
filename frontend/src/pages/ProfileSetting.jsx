import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function ProfileSettings() {
  // Gets the logged-in user and function for updating user information.
  const { user, updateUser } = useAuth();

  // Stores the form values and loading states.
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loadingName, setLoadingName] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  // Stores success and error messages.
  const [nameMessage, setNameMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [nameError, setNameError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Updates the user's full name.
  const handleNameSubmit = async (e) => {
    e.preventDefault();
    setNameMessage("");
    setNameError("");

    setLoadingName(true);

    try {
      const result = await api.updateProfile(fullName);
      updateUser(result.user);
      setNameMessage(result.message);
    } catch (err) {
      setNameError(err.message);
    } finally {
      setLoadingName(false);
    }
  };

  // Changes the user's password after verifying the current password.
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    setLoadingPassword(true);

    try {
      const result = await api.changePassword(
        currentPassword,
        newPassword
      );

      setPasswordMessage(result.message);

      // Clears the password fields after a successful update.
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <section className="mx-auto w-[90%] max-w-[1120px] py-8">
      {/* Page heading and description */}
      <h1 className="text-3xl font-bold text-[#24213f] md:text-4xl">
        Profile Settings
      </h1>

      <p className="mt-2 text-gray-500">
        Manage your account information and password.
      </p>

      {/* Account Information */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-[#24213f]">
          Account Information
        </h2>

        {/* Displays the user's registered email address */}
        <p className="text-sm text-gray-500">Email address</p>
        <p className="font-medium text-[#24213f]">
          {user?.email}
        </p>

        {/* Form for updating the user's full name */}
        <form onSubmit={handleNameSubmit} className="mt-5 space-y-3">
          <label
            htmlFor="fullName"
            className="block text-sm font-semibold text-gray-700"
          >
            Full Name
          </label>

          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#5944B5] focus:ring-1 focus:ring-[#5944B5]"
          />

          {/* Displays name update errors or success messages */}
          {nameError && (
            <p className="text-sm text-[#A6192E]">{nameError}</p>
          )}

          {nameMessage && (
            <p className="text-sm text-green-700">{nameMessage}</p>
          )}

          {/* Saves the updated full name */}
          <button
            type="submit"
            disabled={loadingName}
            className="rounded-lg bg-[#8B0000] px-5 py-2.5 font-semibold text-white transition hover:bg-[#700000] disabled:opacity-50"
          >
            {loadingName ? "Saving..." : "Save Name"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-[#24213f]">
          Change Password
        </h2>

        {/* Form for changing the user's password */}
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Current Password
            </label>

            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#5944B5] focus:ring-1 focus:ring-[#5944B5]"
            />
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              New Password
            </label>

            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              maxLength={200}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#5944B5] focus:ring-1 focus:ring-[#5944B5]"
            />

            {/* Displays the minimum password requirement */}
            <p className="mt-1 text-xs text-gray-500">
              Password must be at least 6 characters.
            </p>
          </div>

          {/* Displays password update errors or success messages */}
          {passwordError && (
            <p className="text-sm text-[#A6192E]">{passwordError}</p>
          )}

          {passwordMessage && (
            <p className="text-sm text-green-700">{passwordMessage}</p>
          )}

          {/* Submits the new password */}
          <button
            type="submit"
            disabled={loadingPassword}
            className="rounded-lg bg-[#8B0000] px-5 py-2.5 font-semibold text-white transition hover:bg-[#700000] disabled:opacity-50"
          >
            {loadingPassword ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default ProfileSettings;
