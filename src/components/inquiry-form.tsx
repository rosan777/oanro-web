"use client";
import { useState, type FormEvent } from "react";
import Link from "@/components/locale-link";
import { useLocale } from "./locale";

type Kind = "product" | "restock" | "service" | "general" | "privacy";
const L = (bn: boolean, en: string, b: string) => (bn ? b : en);
/** Customer inquiry form. Saves to the owner's inbox; nothing is sent to third parties. */
export function InquiryForm({
  kind,
  productSlug,
  productName,
  size,
  services = [],
  brief = false,
  prefill,
  defaultType,
  defaultService,
}: {
  kind: Kind;
  productSlug?: string;
  productName?: string;
  size?: string;
  services?: { slug: string; title: string }[];
  /** Show the project brief questions (type, budget, timeline) used by the Studio. */
  brief?: boolean;
  /** Signed-in customers: their name and email filled in. */
  prefill?: { name?: string; email?: string };
  /** Pre-selected project type for the brief (for example "software" from the Software page). */
  defaultType?: string;
  /** Pre-selected "About" choice: a service page asks about its own service, so the lead reaches staff under it. */
  defaultService?: string;
}) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [topic, setTopic] = useState(
    defaultService && services.some(s => s.slug === defaultService) ? defaultService : "",
  );

  // What to tell the visitor when the server reports a particular field as invalid.

  const fieldText: Record<string, [string, string]> = {
    phone: [
      "Enter a phone number we can reach (or an email).",
      "যোগাযোগের জন্য একটি ফোন নম্বর (অথবা ইমেইল) দিন।",
    ],
    email: ["Check the email address.", "ইমেইল ঠিকানাটি দেখে নিন।"],
    name: ["Please enter your name.", "আপনার নাম লিখুন।"],
    message: ["Please write a short message.", "একটি ছোট বার্তা লিখুন।"],
    consent: ["Please agree to the privacy notice.", "প্রাইভেসি নোটিশে সম্মতি দিন।"],
    quantity: ["Quantity must be between 1 and 100.", "পরিমাণ ১ থেকে ১০০-এর মধ্যে হতে হবে।"],
    orderCode: [
      "Order numbers look like OA-XXXXXXXX. Leave it empty if you're not sure.",
      "অর্ডার নম্বর দেখতে OA-XXXXXXXX এর মতো। নিশ্চিত না হলে খালি রাখুন।",
    ],
    requestType: ["Choose what you'd like us to do.", "আপনি কী চান তা বেছে নিন।"],
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setState("sending");
    const form = new FormData(event.currentTarget);
    // "__payment" is a topic of a general message, not a service.
    const payment = form.get("serviceSlug") === "__payment";
    const entries = Object.fromEntries(form.entries());
    if (payment) {
      delete entries.serviceSlug;
      entries.topic = "payment";
    }
    const body = {
      ...entries,
      kind: kind === "general" && form.get("serviceSlug") && !payment ? "service" : kind,
      productSlug,
      size: size ?? form.get("size") ?? "",
      consent: form.get("consent") === "on",
      locale,
    };
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
        field?: string;
      };
      if (response.ok) {
        setState("sent");
        return;
      }
      setError(
        result.error === "RATE_LIMITED"
          ? L(
              bn,
              "Too many messages from this connection. Please try again in an hour, or message us on Messenger.",
              "এই সংযোগ থেকে অনেক বার্তা এসেছে। এক ঘণ্টা পর আবার চেষ্টা করুন, অথবা মেসেঞ্জারে লিখুন।",
            )
          : result.field && fieldText[result.field]
            ? fieldText[result.field][bn ? 1 : 0]
            : L(bn, "Couldn't send. Please try again.", "পাঠানো যায়নি। আবার চেষ্টা করুন।"),
      );
    } catch {
      setError(
        L(
          bn,
          "Couldn't reach the server. Please try again.",
          "সার্ভারে পৌঁছানো যায়নি। আবার চেষ্টা করুন।",
        ),
      );
    }
    setState("idle");
  }
  if (state === "sent")
    return (
      <div className="inquiry-done" role="status">
        <strong>
          {L(bn, "Thank you! We've received your message.", "ধন্যবাদ! আপনার বার্তা আমরা পেয়েছি।")}
        </strong>
        <p>
          {kind === "restock"
            ? L(
                bn,
                "We'll contact you when it's back in stock.",
                "পণ্যটি আবার এলে আমরা আপনাকে জানাব।",
              )
            : kind === "privacy"
              ? L(
                  bn,
                  "We'll confirm your identity and reply within 30 days.",
                  "পরিচয় নিশ্চিত করে ৩০ দিনের মধ্যে আমরা উত্তর দেব।",
                )
              : L(
                  bn,
                  "We usually reply within one working day.",
                  "সাধারণত এক কর্মদিবসের মধ্যে উত্তর দিই।",
                )}
        </p>
      </div>
    );
  const title =
    kind === "restock"
      ? L(bn, "Notify me when it's back", "আবার এলে আমাকে জানান")
      : kind === "privacy"
        ? L(bn, "Privacy request", "প্রাইভেসি অনুরোধ")
        : kind === "product"
          ? L(bn, "Send an inquiry", "জিজ্ঞাসা পাঠান")
          : L(bn, "Send us a message", "আমাদের বার্তা পাঠান");
  return (
    <form className="inquiry-form" onSubmit={submit} noValidate={false}>
      <h3>{title}</h3>
      {productName && (
        <p className="inquiry-about">
          {productName}
          {size ? ` · ${size}` : ""}
        </p>
      )}
      {/* Honeypot: hidden from people, bots tend to fill it in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="inquiry-trap"
        aria-hidden="true"
      />
      {kind === "privacy" && (
        <label>
          {L(bn, "What would you like us to do?", "আপনি কী চান?")}
          <select name="requestType" required defaultValue="">
            <option value="" disabled>
              {L(bn, "Choose…", "বেছে নিন…")}
            </option>
            <option value="access">
              {L(bn, "Send me a copy of my data", "আমার তথ্যের কপি পাঠান")}
            </option>
            <option value="correct">{L(bn, "Correct my data", "আমার তথ্য সংশোধন করুন")}</option>
            <option value="delete">{L(bn, "Delete my data", "আমার তথ্য মুছে ফেলুন")}</option>
          </select>
        </label>
      )}
      {kind === "general" && (
        <label>
          {L(bn, "About (optional)", "বিষয় (ঐচ্ছিক)")}
          <select name="serviceSlug" value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="">{L(bn, "General question", "সাধারণ প্রশ্ন")}</option>
            <option value="__payment">
              {L(
                bn,
                "Payment, refund or order question",
                "পেমেন্ট, রিফান্ড বা অর্ডার সংক্রান্ত প্রশ্ন",
              )}
            </option>
            {services.map(s => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
      )}
      {kind === "general" && topic === "__payment" && (
        <label>
          {L(bn, "Order number (optional)", "অর্ডার নম্বর (ঐচ্ছিক)")}
          <input
            name="orderCode"
            maxLength={20}
            autoCapitalize="characters"
            placeholder="OA-XXXXXXXX"
          />
          <small>
            {L(
              bn,
              "Find it in My account → My orders. Please don't write your bKash/Nagad PIN or password here.",
              "My account → My orders-এ পাবেন। এখানে কখনো bKash/Nagad-এর PIN বা পাসওয়ার্ড লিখবেন না।",
            )}
          </small>
        </label>
      )}
      <div className="product-form-row">
        <label>
          {L(bn, "Your name", "আপনার নাম")}
          <input
            name="name"
            required
            maxLength={80}
            autoComplete="name"
            defaultValue={prefill?.name}
          />
        </label>
        <label>
          {L(bn, "Phone / WhatsApp", "ফোন / হোয়াটসঅ্যাপ")}
          <input
            name="phone"
            type="tel"
            maxLength={20}
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
          />
        </label>
      </div>
      <div className="product-form-row">
        <label>
          {L(bn, "Email (optional)", "ইমেইল (ঐচ্ছিক)")}
          <input
            name="email"
            type="email"
            maxLength={200}
            autoComplete="email"
            defaultValue={prefill?.email}
          />
        </label>
        <label>
          {L(bn, "Best way to reach you", "যোগাযোগের সুবিধাজনক উপায়")}
          <select name="preferredContact" defaultValue="phone">
            <option value="phone">{L(bn, "Phone call", "ফোন কল")}</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="messenger">Messenger</option>
            <option value="email">{L(bn, "Email", "ইমেইল")}</option>
          </select>
        </label>
      </div>
      {brief && (
        <div className="product-form-row inquiry-brief">
          <label>
            {L(bn, "What are you building?", "কী বানাতে চান?")}
            <select name="projectType" defaultValue={defaultType ?? ""}>
              <option value="">{L(bn, "Choose…", "বেছে নিন…")}</option>
              <option value="website">{L(bn, "Website", "ওয়েবসাইট")}</option>
              <option value="ecommerce">{L(bn, "Online store", "অনলাইন স্টোর")}</option>
              <option value="mobile-app">{L(bn, "Mobile app", "মোবাইল অ্যাপ")}</option>
              <option value="software">{L(bn, "Business software", "বিজনেস সফটওয়্যার")}</option>
              <option value="strategy">{L(bn, "Strategy & support", "পরিকল্পনা ও সাপোর্ট")}</option>
              <option value="other">{L(bn, "Something else", "অন্য কিছু")}</option>
            </select>
          </label>
          <label>
            {L(bn, "Budget", "বাজেট")}
            <select name="budgetRange" defaultValue="">
              <option value="">{L(bn, "Choose…", "বেছে নিন…")}</option>
              <option value="discuss">{L(bn, "Let’s discuss", "আলোচনা করতে চাই")}</option>
              <option value="starter">{L(bn, "Starter project", "ছোট প্রজেক্ট")}</option>
              <option value="growing">{L(bn, "Growing business", "বড় হচ্ছে এমন ব্যবসা")}</option>
              <option value="custom">{L(bn, "Custom platform", "কাস্টম প্ল্যাটফর্ম")}</option>
            </select>
          </label>
          <label>
            {L(bn, "When do you want to start?", "কবে শুরু করতে চান?")}
            <select name="timeline" defaultValue="">
              <option value="">{L(bn, "Choose…", "বেছে নিন…")}</option>
              <option value="exploring">{L(bn, "Exploring options", "ভেবে দেখছি")}</option>
              <option value="this-month">{L(bn, "This month", "এই মাসে")}</option>
              <option value="next-quarter">{L(bn, "Next quarter", "আগামী তিন মাসে")}</option>
              <option value="later">{L(bn, "Later", "পরে")}</option>
            </select>
          </label>
        </div>
      )}
      {kind === "product" && (
        <label className="inquiry-qty">
          {L(bn, "Quantity", "পরিমাণ")}
          <input
            name="quantity"
            type="number"
            min={1}
            max={100}
            defaultValue={1}
            inputMode="numeric"
          />
        </label>
      )}
      <label>
        {kind === "product" || kind === "restock"
          ? L(bn, "Message (optional)", "বার্তা (ঐচ্ছিক)")
          : L(bn, "Message", "বার্তা")}
        <textarea
          name="message"
          rows={3}
          maxLength={1000}
          required={kind === "general" || kind === "privacy"}
        />
      </label>
      <label className="inquiry-consent">
        <input type="checkbox" name="consent" required />
        <span>
          {L(
            bn,
            "I agree that OANRO may use these details to reply to me, as described in the ",
            "উত্তর দেওয়ার জন্য OANRO এই তথ্য ব্যবহার করতে পারবে — বিস্তারিত ",
          )}
          <Link href="/privacy">{L(bn, "privacy notice", "প্রাইভেসি নোটিশে")}</Link>
          {bn ? " দেখুন।" : "."}
        </span>
      </label>
      {error && (
        <p className="inquiry-error" role="alert">
          {error}
        </p>
      )}
      <button className="button brand-button" disabled={state === "sending"}>
        {state === "sending" ? L(bn, "Sending…", "পাঠানো হচ্ছে…") : L(bn, "Send", "পাঠান")}
      </button>
    </form>
  );
}
