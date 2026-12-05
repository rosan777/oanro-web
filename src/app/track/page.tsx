import type { Metadata } from "next";
import { OrderTracker } from "@/components/order-tracker";
import { requestLocale } from "@/lib/request-locale";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await requestLocale();
  return locale === "bn"
    ? {
        title: "অর্ডার ট্র্যাক করুন",
        description: "OANRO অর্ডার নম্বর আর ফোন নম্বর দিয়ে দেখুন আপনার অর্ডার কোথায় আছে।",
      }
    : {
        title: "Track your order",
        description: "Enter your OANRO order number and phone number to see where your order is.",
      };
}

export default function TrackPage() {
  return (
    <main id="main-content" className="container track-page">
      <OrderTracker />
    </main>
  );
}
