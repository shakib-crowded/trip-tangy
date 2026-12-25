"use client";

import { useState } from "react";

export default function PartnerLogoutButton() {
  const [error, setError] = useState("");

  async function logout() {
    setError("");
    try {
      const response = await fetch("/api/partners/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Unable to log out");
      }
      window.location.assign("/partners/login");
    } catch {
      setError("Could not log out. Please try again.");
    }
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={logout}
        className="rounded-full border border-secondary/15 px-4 py-2 text-sm font-medium text-secondary transition hover:border-primary/40 hover:text-primary"
      >
        Log out
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
