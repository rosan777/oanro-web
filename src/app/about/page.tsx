import { Signature } from "@/components/signature";
import type { Metadata, ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "@/components/locale-link";
import { requestLocale } from "@/lib/request-locale";
import { getSiteContent } from "@/lib/site-content";
import { pick, type TextKey } from "@/lib/site-content-data";
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { locale } = await requestLocale();
  const page = locale === "bn"
    ? {
        title: "OANRO সম্পর্কে",
        description:
          "OANRO কারা, কী করে আর কীভাবে কাজ করে — যত্নে বাছাই করা পণ্য আর নির্ভরযোগ্য প্রযুক্তি।",
      }
    : {
        title: "About OANRO",
        description:
          "Who OANRO is, what we do and how we work — thoughtfully chosen products and dependable technology.",
      };
  // Shared links (Facebook, WhatsApp, X) show this page, not the home page.
  const { openGraph, twitter } = await parent;
  return {
    ...page,
    openGraph: { ...openGraph, ...page },
    twitter: { ...twitter, ...page },
  };
}

export default async function AboutPage() {
  const { locale } = await requestLocale();
  const bn = locale === "bn";
  const t = (en: string, b: string) => (bn ? b : en);
  const content = await getSiteContent();
  const tx = (k: TextKey) => pick(content, k, locale);

  // The five values, one for each letter of "OANRO".

  const values = bn
    ? [
        ["নিজস্বতা", "আমরা নিজেদের মতো করে বাছাই করি আর বানাই — কপি-পেস্ট নয়।"],
        ["উচ্চাকাঙ্ক্ষা", "ছোট থেকে শুরু, কিন্তু মান সবসময় বড়দের মতো।"],
        ["ভবিষ্যৎমুখী", "আধুনিক প্রযুক্তি, যাতে আপনার জিনিস আগামীতেও কাজে আসে।"],
        ["নির্ভরযোগ্যতা", "যা বলি তা-ই করি: স্পষ্ট দাম, সময়মতো ডেলিভারি।"],
        ["সম্ভাবনা", "পণ্য আর প্রযুক্তি দিয়ে মানুষ ও ব্যবসার জন্য নতুন সুযোগ।"],
      ]
    : [
        [
          "Originality",
          "We choose and build things our own way — no copy-paste stores, no template websites.",
        ],
        ["Ambition", "Starting small, but always held to a big-brand standard."],
        ["Next-generation", "Modern technology, so what you get still works tomorrow."],
        ["Reliability", "We do what we say: clear prices, delivery on time."],
        ["Opportunity", "Products and technology that open new doors for people and businesses."],
      ];
  return (
    <main id="main-content" className="container about-page">
      <section className="about-hero">
        <Image src="/logo.svg" alt="" width={64} height={64} />
        <p className="eyebrow">{t("About OANRO", "OANRO সম্পর্কে")}</p>
        <h1>{tx("aboutPage.headline")}</h1>
        <p className="about-lede">{tx("aboutPage.lede")}</p>
      </section>
      <section className="about-split">
        <div>
          <h2>{t("The store", "স্টোর")}</h2>
          <p>{tx("aboutPage.store")}</p>
          <Link href="/shop" className="text-link">
            {t("Browse the store →", "স্টোর দেখুন →")}
          </Link>
        </div>
        <div>
          <h2>{t("The studio", "স্টুডিও")}</h2>
          <p>{tx("aboutPage.studio")}</p>
          <Link href="/services" className="text-link">
            {t("Meet OANRO Studio →", "OANRO স্টুডিও দেখুন →")}
          </Link>
        </div>
      </section>
      <section className="about-values">
        <h2>{t("Five letters, five promises", "পাঁচটি অক্ষর, পাঁচটি প্রতিশ্রুতি")}</h2>
        <ol>
          {values.map(([title, text], i) => (
            <li key={title}>
              <span>{"OANRO"[i]}</span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="about-facts">
        <h2>{t("The details", "বিস্তারিত")}</h2>
        <dl>
          <div>
            <dt>{t("Licensed business", "লাইসেন্সপ্রাপ্ত ব্যবসা")}</dt>
            <dd>{t("Trade license held", "ট্রেড লাইসেন্স আছে")}</dd>
          </div>
          <div>
            <dt>{t("What we do", "আমরা কী করি")}</dt>
            <dd>{t("IT services & e-commerce", "আইটি সেবা ও ই-কমার্স")}</dd>
          </div>
          <div>
            <dt>{t("Who we work with", "কাদের সাথে কাজ করি")}</dt>
            <dd>{t("Businesses and shoppers worldwide", "বিশ্বজুড়ে ব্যবসা ও ক্রেতা")}</dd>
          </div>
          <div>
            <dt>{t("Full company details", "কোম্পানির পূর্ণ তথ্য")}</dt>
            <dd>
              <Link href="/company-profile">{t("Company profile", "কোম্পানি প্রোফাইল")}</Link>
            </dd>
          </div>
          <div>
            <dt>{t("Talk to us", "কথা বলুন")}</dt>
            <dd>
              <Link href="/contact">{t("Contact page", "যোগাযোগ পেজ")}</Link>
            </dd>
          </div>
        </dl>
      </section>
      <Signature className="about-sign" />
    </main>
  );
}
