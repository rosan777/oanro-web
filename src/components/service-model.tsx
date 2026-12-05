import Link from "./locale-link";
import { ModelFrame } from "./model-frame";

// name: the service title. Each card's link says the same words, so its accessible name adds the
// service ("Service details and enquiry: Websites") and screen readers can tell the four links apart.
export default function ServiceModel({ slug, bn, compact = false, name }: { slug: string; bn: boolean; compact?: boolean; name?: string }) {
  const file = slug === "web" ? "instrument/booking.html" :
    ["systems", "app", "strategy"].includes(slug) ? `instrument/service.html?model=${slug}` : null;
  if (!file) return null;
  return <div className="service-model">
    <ModelFrame src={`/studies/${file}${file.includes("?") ? "&" : "?"}lang=${bn ? "bn" : "en"}${compact ? "&compact=1" : ""}`} title={`${bn ? "ইন্টার‌্যাকটিভ মডেল" : "Interactive model"} — ${slug}`} />
    <Link
      href={`/services/${slug}`}
      aria-label={name ? `${bn ? "সেবার বিস্তারিত ও যোগাযোগ" : "Service details and enquiry"}: ${name}` : undefined}
    >
      {bn ? "সেবার বিস্তারিত ও যোগাযোগ" : "Service details and enquiry"} →
    </Link>
  </div>;
}
