import type { Metadata, ResolvingMetadata } from "next";
import { OrderTracker } from "@/components/order-tracker";
import { requestLocale } from "@/lib/request-locale";

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { locale } = await requestLocale();
  const page =
    locale === "bn"
      ? {
          title: "অর্ডার ট্র্যাক করুন",
          description: "OANRO অর্ডার নম্বর আর ফোন নম্বর দিয়ে দেখুন আপনার অর্ডার কোথায় আছে।",
        }
      : {
          title: "Track your order",
          description: "Enter your OANRO order number and phone number to see where your order is.",
        };
  // Shared links show this page, not the home page.
  const { openGraph, twitter } = await parent;
  return { ...page, openGraph: { ...openGraph, ...page }, twitter: { ...twitter, ...page } };
}

export default function TrackPage() {
  return (
    <main id="main-content" className="container track-page">
      <OrderTracker />
    </main>
  );
}
