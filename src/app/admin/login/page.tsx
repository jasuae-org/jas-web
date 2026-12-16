"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { JasLogo } from "@/components/brand/JasLogo";
import { Input } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid credentials");
        return;
      }
      toast.success("Signed in to JAS Middle East CMS");
      router.replace("/admin");
      router.refresh();
    } catch {
      toast.error("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7F6] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#042B29] bg-dark-stripes text-white flex-col justify-between p-12">
        <div>
          <JasLogo variant="dark" />
          <div className="mt-16 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#35C6B3]">
              <ShieldCheck className="h-3.5 w-3.5" /> Protected CMS Portal
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-[-0.03em]">
              Manage your UAE{" "}
              <span className="text-[#35C6B3]">supply catalog</span> in real
              time.
            </h1>
            <p className="text-sm leading-relaxed text-[#B5CFCC] max-w-md">
              Update all 19 product divisions, upload auto-optimized WebP media
              to Cloudinary, manage global partner brands, and track incoming
              commercial BOQ enquiries.
            </p>
          </div>
        </div>

        <p className="text-xs text-[#89A5A2]">
          © {new Date().getFullYear()} JAS Middle East Building &amp;
          Construction Materials Trading LLC
        </p>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <JasLogo variant="light" />
          </div>

          <div className="rounded-2xl border border-[#DCE6E4] bg-white p-7 sm:p-9 shadow-[0_12px_36px_rgba(4,43,41,0.06)]">
            <span className="mb-3 block h-[2px] w-7 rounded-full bg-[#35C6B3]" />
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0D1B1A]">
              Admin Sign In
            </h2>
            <p className="mt-1 text-xs text-[#556B68]">
              Sign in with your authorized administrator account.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Admin Email"
                type="email"
                placeholder="admin@jasmeuae.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Button
                type="submit"
                variant="dark"
                size="lg"
                className="w-full rounded-xl mt-2"
                loading={loading}
                iconLeft={<Lock className="h-4 w-4" />}
              >
                Sign In to CMS
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-[#EDF3F2] pt-4 text-xs">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-semibold text-[#0B7A6E] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
              </Link>
              <span className="text-[#788D8A]">Authorized Staff Only</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
