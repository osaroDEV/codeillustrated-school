"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { User, Mail, Lock, Save, Loader2, CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function ProfilePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [enrolledAt, setEnrolledAt] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [courseEmails, setCourseEmails] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserId(user.id);
      setEmail(user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, created_at, email_notifications")
        .eq("id", user.id)
        .single();

      if (profile) {
        setFullName(profile.full_name || "");
        setEnrolledAt(profile.created_at);
        setCourseEmails(profile.email_notifications !== false);
      }
    }
    load();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setError("");
    setProfileSuccess(false);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name: fullName, email_notifications: courseEmails })
      .eq("id", userId);

    setSaving(false);
    if (profileError) {
      setError("Failed to update profile. Please try again.");
    } else {
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    setChangingPassword(true);
    const { error: pwError } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);

    if (pwError) {
      setPasswordError(pwError.message);
    } else {
      setPasswordSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    }
  }

  const initials = fullName
    ? fullName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : email.slice(0, 2).toUpperCase();

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink">Profile</h1>
        <p className="text-ink-subtle text-sm mt-1">Manage your account information</p>
      </div>

      {/* Avatar + name */}
      <div className="flex items-center gap-5 mb-8 p-6 bg-white border border-surface-line rounded-2xl">
        <div className="w-16 h-16 rounded-2xl bg-primary-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
          {initials}
        </div>
        <div>
          <p className="text-ink font-semibold text-lg">{fullName || email.split("@")[0]}</p>
          <p className="text-ink-subtle text-sm">{email}</p>
          {enrolledAt && (
            <p className="text-ink-subtle text-xs mt-1">
              Member since {new Date(enrolledAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
            </p>
          )}
        </div>
      </div>

      {/* Profile form */}
      <div className="bg-white border border-surface-line rounded-2xl p-6 mb-6">
        <h2 className="text-ink font-semibold mb-5 flex items-center gap-2">
          <User className="w-4 h-4 text-ink-subtle" /> Personal Information
        </h2>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-ink-muted text-sm font-medium mb-2">Full name</label>
            <input
              id="profile-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full bg-surface-mist border border-surface-line rounded-xl px-4 py-3 text-ink placeholder:text-ink-subtle/70 text-sm focus:outline-none focus:border-primary-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-ink-muted text-sm font-medium mb-2">Email address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-subtle/40" />
              <input
                type="email"
                value={email}
                disabled
                className="w-full bg-white border border-surface-line rounded-xl px-4 py-3 pl-11 text-ink-subtle text-sm cursor-not-allowed"
              />
            </div>
            <p className="text-ink-subtle text-xs mt-1.5">Email cannot be changed</p>
          </div>
          <label className="flex items-start gap-2.5 text-sm text-ink">
            <input type="checkbox" checked={courseEmails} onChange={(e) => setCourseEmails(e.target.checked)} className="mt-0.5 accent-primary-500" />
            <span>
              Email me class reminders, announcements and feedback
              <span className="block text-ink-subtle text-xs">Payment receipts and account emails are always sent.</span>
            </span>
          </label>
          <button
            id="save-profile-btn"
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-full transition-all duration-200 disabled:opacity-60"
          >
            {saving ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
            ) : profileSuccess ? (
              <><CheckCircle2 className="w-4 h-4" /> Saved!</>
            ) : (
              <><Save className="w-4 h-4" /> Save changes</>
            )}
          </button>
        </form>
      </div>

      {/* Password form */}
      <div className="bg-white border border-surface-line rounded-2xl p-6">
        <h2 className="text-ink font-semibold mb-5 flex items-center gap-2">
          <Lock className="w-4 h-4 text-ink-subtle" /> Change Password
        </h2>

        {passwordError && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{passwordError}</div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-ink-muted text-sm font-medium mb-2">New password</label>
            <div className="relative">
              <input
                id="profile-new-password"
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full bg-surface-mist border border-surface-line rounded-xl px-4 py-3 pr-12 text-ink placeholder:text-ink-subtle/70 text-sm focus:outline-none focus:border-primary-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink-muted transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-ink-muted text-sm font-medium mb-2">Confirm new password</label>
            <input
              id="profile-confirm-password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className="w-full bg-surface-mist border border-surface-line rounded-xl px-4 py-3 text-ink placeholder:text-ink-subtle/70 text-sm focus:outline-none focus:border-primary-500 transition-all"
            />
          </div>
          <button
            id="change-password-btn"
            type="submit"
            disabled={changingPassword || !newPassword}
            className="flex items-center gap-2 bg-surface-mist hover:bg-surface-line text-ink font-semibold px-6 py-3 rounded-xl transition-all duration-200 disabled:opacity-60 border border-surface-line"
          >
            {changingPassword ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</>
            ) : passwordSuccess ? (
              <><CheckCircle2 className="w-4 h-4 text-green-700" /> Password updated!</>
            ) : (
              <><Lock className="w-4 h-4" /> Update password</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
