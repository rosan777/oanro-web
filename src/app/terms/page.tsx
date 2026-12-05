import type { Metadata, ResolvingMetadata } from "next";
import { requestLocale } from "@/lib/request-locale";
import { LegalPage, type LegalSection } from "@/components/legal-page";
// Title and description follow the page language (/bn = Bangla) so both versions can rank.
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { locale } = await requestLocale();
  const page =
    locale === "bn"
      ? {
          title: "ব্যবহারের শর্তাবলি",
          description: "OANRO ওয়েবসাইট, পণ্যের তথ্য ও ইনকোয়ারি ব্যবহারের শর্তাবলি।",
        }
      : {
          title: "Terms of use",
          description: "The terms for using the OANRO website, product information and inquiries.",
        };
  // Shared links show this page, not the home page.
  const { openGraph, twitter } = await parent;
  return { ...page, openGraph: { ...openGraph, ...page }, twitter: { ...twitter, ...page } };
}

// The terms, section by section: [heading, paragraphs] in English and in Bangla.

const sections: LegalSection[] = [
  {
    en: [
      "Product information",
      [
        "We describe products as accurately as we can. Some images are samples or illustrations, and the product page says so. Colours can look different on different screens.",
      ],
    ],
    bn: [
      "পণ্যের তথ্য",
      [
        "আমরা যতটা সম্ভব সঠিকভাবে পণ্যের বর্ণনা দিই। কিছু ছবি নমুনা বা ইলাস্ট্রেশন, এবং পণ্যের পেজে তা উল্লেখ থাকে। স্ক্রিনভেদে রং কিছুটা আলাদা দেখাতে পারে।",
      ],
    ],
  },
  {
    en: [
      "Prices and availability",
      [
        "Prices are in Bangladeshi Taka (৳). Price, stock and delivery charges are confirmed by us before any order. An item marked out of stock can't be ordered until it's back.",
      ],
    ],
    bn: [
      "মূল্য ও প্রাপ্যতা",
      [
        "মূল্য বাংলাদেশি টাকায় (৳)। যেকোনো অর্ডারের আগে মূল্য, স্টক ও ডেলিভারি চার্জ আমরা নিশ্চিত করি। স্টক শেষ চিহ্নিত পণ্য আবার না আসা পর্যন্ত অর্ডার করা যাবে না।",
      ],
    ],
  },
  {
    en: [
      "Orders and payment",
      [
        "An order is placed when you pay by bKash or Nagad (or pay the delivery charge for cash on delivery) and submit the Transaction ID. It is confirmed only after we check the payment. Sending an inquiry is not a purchase.",
      ],
    ],
    bn: [
      "অর্ডার ও পেমেন্ট",
      [
        "bKash বা Nagad-এ পেমেন্ট করে (ক্যাশ অন ডেলিভারিতে ডেলিভারি চার্জ দিয়ে) Transaction ID জমা দিলে অর্ডার হয়। আমরা পেমেন্ট যাচাই করার পরই অর্ডার নিশ্চিত হয়। জিজ্ঞাসা পাঠানো মানে কেনা নয়।",
      ],
    ],
  },
  {
    en: [
      "Delivery, returns and refunds",
      [
        "Delivery charges and times, cash on delivery, cancellations, returns and refunds are explained on our Delivery, payment and returns page (/delivery-returns), which is part of these terms.",
      ],
    ],
    bn: [
      "ডেলিভারি, রিটার্ন ও রিফান্ড",
      [
        "ডেলিভারি চার্জ ও সময়, ক্যাশ অন ডেলিভারি, বাতিল, রিটার্ন ও রিফান্ডের নিয়ম আমাদের ডেলিভারি, পেমেন্ট ও রিটার্ন পেজে (/delivery-returns) দেওয়া আছে, যা এই শর্তাবলির অংশ।",
      ],
    ],
  },
  {
    en: [
      "Using this website",
      [
        "Please don't misuse the website, try to break its security, or copy its content and images without permission. The OANRO name and logo belong to OANRO.",
      ],
    ],
    bn: [
      "ওয়েবসাইট ব্যবহার",
      [
        "ওয়েবসাইটের অপব্যবহার, নিরাপত্তা ভাঙার চেষ্টা বা অনুমতি ছাড়া কনটেন্ট ও ছবি কপি করবেন না। OANRO নাম ও লোগো OANRO-র মালিকানাধীন।",
      ],
    ],
  },
  {
    en: [
      "Law",
      [
        "These terms are governed by the laws of Bangladesh. We may update them; the date above shows the latest version.",
      ],
    ],
    bn: [
      "আইন",
      [
        "এই শর্তাবলি বাংলাদেশের আইন অনুযায়ী পরিচালিত। আমরা এগুলো হালনাগাদ করতে পারি; উপরের তারিখে সর্বশেষ সংস্করণ দেখা যাবে।",
      ],
    ],
  },
];
export default function TermsPage() {
  return (
    <LegalPage
      title={["Terms of use", "ব্যবহারের শর্তাবলি"]}
      updated="18 October 2026"
      intro={[
        "By using this website you agree to these terms.",
        "এই ওয়েবসাইট ব্যবহার করলে আপনি এই শর্তাবলিতে সম্মত হচ্ছেন।",
      ]}
      sections={sections}
    />
  );
}
