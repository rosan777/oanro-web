import type { Metadata, ResolvingMetadata } from "next";
import { requestLocale } from "@/lib/request-locale";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { InquiryForm } from "@/components/inquiry-form";
import { getSiteContent } from "@/lib/site-content";
import { FormPopup } from "@/components/form-popup";
import { Localized } from "@/components/locale";
// Title and description follow the page language (/bn = Bangla) so both versions can rank.
export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { locale } = await requestLocale();
  const page =
    locale === "bn"
      ? {
          title: "প্রাইভেসি নোটিশ",
          description:
            "OANRO কোন ব্যক্তিগত তথ্য সংগ্রহ করে, কেন করে, এবং কীভাবে তা দেখা বা মুছে ফেলা যায়।",
        }
      : {
          title: "Privacy notice",
          description:
            "What personal information OANRO collects, why, and how to access or delete it.",
        };
  // Shared links show this page, not the home page.
  const { openGraph, twitter } = await parent;
  return { ...page, openGraph: { ...openGraph, ...page }, twitter: { ...twitter, ...page } };
}
export default async function PrivacyPage() {
  const content = await getSiteContent();
  const email = content.contact.email;
  // Honest wording: mention the Meta Pixel only when the owner has switched it on.
  const pixel = content.features.metaPixel && Boolean(content.contact.pixelId);
  // Describes what the code actually stores. Have it reviewed by a legal adviser before relying on it.
  const sections: LegalSection[] = [
    {
      en: [
        "What we collect",
        [
          "When you send an inquiry: the name, phone number, email, message, product and size you type, and the time you agreed to this notice.",
          "If you create an account: your name and email, and your Google name and picture if you sign in with Google. Passwords are stored only in scrambled (hashed) form.",
          "To stop spam, we keep a one-way scrambled code made from your internet address with each inquiry. We never store the address itself.",
          "We count how many times each product page is opened per day, so we can show popular products in search. Only the total number is stored: not who viewed it, nor any internet address or device.",
          "Your language choice and demo bag are saved only in your own browser, not on our servers. When you are signed in, a secure session cookie keeps you signed in.",
        ],
      ],
      bn: [
        "আমরা যে তথ্য সংগ্রহ করি",
        [
          "আপনি জিজ্ঞাসা পাঠালে: আপনার লেখা নাম, ফোন নম্বর, ইমেইল, বার্তা, পণ্য ও সাইজ, এবং এই নোটিশে সম্মতির সময়।",
          "অ্যাকাউন্ট খুললে: আপনার নাম ও ইমেইল; Google দিয়ে সাইন ইন করলে Google-এর নাম ও ছবি। পাসওয়ার্ড শুধু এনক্রিপ্টেড (হ্যাশড) আকারে রাখা হয়।",
          "স্প্যাম ঠেকাতে প্রতিটি জিজ্ঞাসার সঙ্গে আপনার ইন্টারনেট ঠিকানা থেকে তৈরি একটি একমুখী সাংকেতিক কোড রাখা হয়। ঠিকানাটি নিজে কখনো সংরক্ষণ করা হয় না।",
          "সার্চে জনপ্রিয় পণ্য দেখাতে আমরা প্রতিদিন প্রতিটি পণ্যের পেজ কতবার খোলা হলো তা গুনি। শুধু মোট সংখ্যা রাখা হয়: কে দেখেছে, ইন্টারনেট ঠিকানা বা ডিভাইস কিছুই না।",
          "ভাষা ও ডেমো ব্যাগের তথ্য শুধু আপনার নিজের ব্রাউজারে থাকে, আমাদের সার্ভারে নয়। সাইন ইন থাকলে একটি নিরাপদ সেশন কুকি ব্যবহার হয়।",
        ],
      ],
    },
    {
      en: [
        "Why we use it",
        [
          "To reply to your inquiry, run your account and keep the website secure. We do not sell your information." +
            (pixel
              ? " If you allow Analytics, we also use the Meta (Facebook) Pixel to measure our Facebook and Instagram ads; without that permission it never loads."
              : " We do not use advertising trackers."),
        ],
      ],
      bn: [
        "কেন ব্যবহার করি",
        [
          "আপনার জিজ্ঞাসার উত্তর দিতে, অ্যাকাউন্ট চালাতে ও ওয়েবসাইট নিরাপদ রাখতে। আমরা আপনার তথ্য বিক্রি করি না।" +
            (pixel
              ? " আপনি Analytics অনুমতি দিলে Facebook ও Instagram বিজ্ঞাপনের ফল মাপতে Meta (Facebook) Pixel ব্যবহার করি; অনুমতি ছাড়া এটি কখনো লোড হয় না।"
              : " আমরা বিজ্ঞাপনের ট্র্যাকার ব্যবহার করি না।"),
        ],
      ],
    },
    {
      id: "cookies",
      en: [
        "Cookies and similar storage",
        [
          "When you first visit, we ask which kinds of storage you allow. You can change this any time with “Privacy settings” at the bottom of every page.",
          "Essential (always on): keeps you signed in, remembers your bag, protects forms and remembers your language.",
          "Functional (optional): remembers small preferences such as animation settings.",
          "Analytics (optional): an anonymous count of product page views, and Google Analytics if we turn it on, to understand what visitors find useful. No names or contact details are included.",
          "Personalisation (optional): remembers the products you open, in your own browser, so we can recommend things you may like and help our upcoming shopping assistant answer better. Turning it off deletes this list.",
        ],
      ],
      bn: [
        "কুকি ও এ ধরনের স্টোরেজ",
        [
          "প্রথমবার সাইটে এলে আমরা জিজ্ঞেস করি আপনি কোন ধরনের স্টোরেজের অনুমতি দেবেন। প্রতিটি পেজের নিচে “প্রাইভেসি সেটিংস” থেকে যেকোনো সময় বদলাতে পারেন।",
          "প্রয়োজনীয় (সবসময় চালু): সাইন-ইন রাখে, আপনার ব্যাগ মনে রাখে, ফর্ম সুরক্ষিত রাখে ও ভাষা মনে রাখে।",
          "সুবিধাজনক (ঐচ্ছিক): অ্যানিমেশন সেটিংয়ের মতো ছোট পছন্দ মনে রাখে।",
          "বিশ্লেষণ (ঐচ্ছিক): পণ্যের পেজ কতবার দেখা হলো তার পরিচয়হীন হিসাব, এবং আমরা চালু করলে Google Analytics — ভিজিটররা কী কাজে লাগে মনে করেন তা বুঝতে। নাম বা যোগাযোগের তথ্য থাকে না।",
          "ব্যক্তিগত সাজেশন (ঐচ্ছিক): আপনি যে পণ্যগুলো খোলেন তা আপনার নিজের ব্রাউজারে মনে রাখে, যাতে পছন্দের জিনিস সাজেস্ট করা যায় এবং আমাদের আসন্ন শপিং অ্যাসিস্ট্যান্ট আরও ভালো উত্তর দিতে পারে। বন্ধ করলে তালিকাটি মুছে যায়।",
        ],
      ],
    },
    {
      id: "assistant",
      en: [
        "The OANRO AI assistant (chat and voice)",
        [
          "The assistant is opened only when you tap its button. It answers shopping and support questions about OANRO. It is an AI: answers can be wrong, and it never places orders or takes payments for you.",
          "What we process: the messages you type or dictate (with phone numbers, emails, order codes and links automatically removed first; automatic removal is not perfect, so please don't type personal details), the language you use, and the time. A random chat ID is kept in a cookie called oanro_asst that only the server can read, and it is deleted when you close the browser or press Clear chat. Chat ID and chat text are not a verified identity and are not sent to Meta, Google Analytics or any marketing tool.",
          "Who processes it: the text of your messages is sent to Groq (primary AI provider) or, if Groq is unavailable or at its free daily limit, Cloudflare Workers AI. Both say they do not use customer content to train their models; Groq may keep inputs and outputs for up to 30 days for reliability and abuse checks unless zero-data-retention is switched on in our Groq account. If you use voice, the audio is sent to Groq (Whisper) for transcription, or your own browser may use its built-in speech recognition (in Chrome this is a Google service). Audio may reach these services before personal details can be detected, so please don't say phone numbers, PINs or order numbers. OANRO does not save audio. Spoken replies use your device's own voices. These providers process data outside Bangladesh, including in the United States.",
          "Order tracking: the order number and phone number you type into the assistant's tracking form go straight to our server to check your order. They are not given to the AI, are not part of the chat and are not saved by the assistant.",
          "Contact requests: if you choose “Message our team” and tick the consent box, we create one inquiry in our inquiry inbox with your name, mobile number, the message you wrote and the page you were on, plus a short summary of your chat only if you tick that box too. We cannot promise how quickly we will reply.",
          "Personalisation: only if you allow Personalisation, the names of up to five products you recently viewed (kept in your browser) are sent with your message so the assistant can suggest things. Turning Personalisation off in Privacy settings removes them from your browser at once and stops them being sent.",
          "Local weather and time: the assistant header shows the time, date and weather where you are. The time comes from your browser's time zone. For the weather, our server picks an approximate place from that time zone (or, on our host, the city-level location it derives from your IP address) and sends only rounded coordinates (about 11 km) to MET Norway (api.met.no). We don't store this. Weather data from MET Norway (CC BY 4.0).",
          "Retention: saved chats and the questions the assistant could not answer are kept for 30 days and then deleted automatically; Clear chat deletes your current chat sooner. Our staff with permission can read these sanitised chats to improve answers; each time a chat is opened, it is recorded in our activity log.",
          "Free service: the assistant relies on free quotas of third-party providers, so it can pause or stop answering at any time. Shop information, our Contact page and WhatsApp/Messenger links (when set) stay available.",
        ],
      ],
      bn: [
        "OANRO AI সহকারী (চ্যাট ও ভয়েস)",
        [
          "আপনি বোতাম চাপলেই সহকারী খোলে। এটি OANRO-র কেনাকাটা ও সহায়তা বিষয়ক প্রশ্নের উত্তর দেয়। এটি একটি AI: উত্তর ভুল হতে পারে, আর এটি আপনার হয়ে অর্ডার দেয় না বা পেমেন্ট নেয় না।",
          "আমরা যা প্রক্রিয়া করি: আপনার লেখা বা ডিক্টেট করা বার্তা (ফোন নম্বর, ইমেইল, অর্ডার কোড ও লিংক আগে স্বয়ংক্রিয়ভাবে সরিয়ে ফেলা হয়; এই স্বয়ংক্রিয় সরানো নিখুঁত নয়, তাই ব্যক্তিগত তথ্য লিখবেন না), আপনার ভাষা এবং সময়। oanro_asst নামের একটি কুকিতে এলোমেলো চ্যাট আইডি থাকে যা শুধু সার্ভার পড়তে পারে; ব্রাউজার বন্ধ করলে বা “চ্যাট মুছুন” চাপলে তা মুছে যায়। চ্যাট আইডি ও চ্যাটের লেখা যাচাইকৃত পরিচয় নয় এবং Meta, Google Analytics বা কোনো মার্কেটিং টুলে পাঠানো হয় না।",
          "কারা প্রক্রিয়া করে: আপনার বার্তার লেখা Groq (প্রধান AI সেবা) অথবা Groq না পেলে বা তার বিনামূল্যের সীমা শেষ হলে Cloudflare Workers AI-তে যায়। দুজনেই জানায় তারা গ্রাহকের কনটেন্ট দিয়ে মডেল প্রশিক্ষণ করে না; তবে আমাদের Groq অ্যাকাউন্টে জিরো-ডেটা-রিটেনশন চালু না থাকলে Groq নির্ভরযোগ্যতা ও অপব্যবহার যাচাইয়ের জন্য ইনপুট-আউটপুট সর্বোচ্চ ৩০ দিন রাখতে পারে। ভয়েস ব্যবহার করলে অডিও ট্রান্সক্রিপশনের জন্য Groq (Whisper)-এ যায়, অথবা আপনার ব্রাউজারের নিজস্ব স্পিচ রিকগনিশন ব্যবহৃত হতে পারে (Chrome-এ এটি Google-এর সেবা)। ব্যক্তিগত তথ্য শনাক্ত করার আগেই অডিও এসব সেবায় পৌঁছাতে পারে, তাই ফোন নম্বর, PIN বা অর্ডার নম্বর বলবেন না। OANRO অডিও সংরক্ষণ করে না। কথা বলে শোনানোর জন্য আপনার ডিভাইসের নিজস্ব কণ্ঠস্বর ব্যবহৃত হয়। এই সেবাদাতারা বাংলাদেশের বাইরে, যুক্তরাষ্ট্রসহ, তথ্য প্রক্রিয়া করে।",
          "অর্ডার ট্র্যাকিং: সহকারীর ট্র্যাকিং ফর্মে লেখা অর্ডার নম্বর ও ফোন নম্বর সরাসরি আমাদের সার্ভারে গিয়ে অর্ডার যাচাই করে। এগুলো AI-কে দেওয়া হয় না, চ্যাটের অংশ নয় এবং সহকারী সংরক্ষণও করে না।",
          "যোগাযোগের অনুরোধ: আপনি “আমাদের টিমকে বার্তা পাঠান” বেছে সম্মতির ঘরে টিক দিলে আমাদের জিজ্ঞাসার ইনবক্সে আপনার নাম, মোবাইল নম্বর, লেখা বার্তা ও আপনি যে পেজে ছিলেন তাসহ একটি জিজ্ঞাসা তৈরি হয়; চ্যাটের সংক্ষিপ্ত সারাংশ যায় শুধু সেই ঘরেও টিক দিলে। কত দ্রুত উত্তর দিতে পারব তা আমরা প্রতিশ্রুতি দিতে পারি না।",
          "ব্যক্তিগত সাজেশন: শুধু Personalisation-এ অনুমতি দিলে আপনার ব্রাউজারে রাখা সাম্প্রতিক দেখা সর্বোচ্চ পাঁচটি পণ্যের নাম বার্তার সাথে পাঠানো হয়, যাতে সহকারী কিছু সাজেস্ট করতে পারে। প্রাইভেসি সেটিংসে Personalisation বন্ধ করলে ব্রাউজার থেকে তা তখনই মুছে যায় এবং পাঠানো বন্ধ হয়।",
          "স্থানীয় আবহাওয়া ও সময়: সহকারীর ওপরের অংশে আপনার এলাকার সময়, তারিখ ও আবহাওয়া দেখায়। সময় আসে আপনার ব্রাউজারের টাইম জোন থেকে। আবহাওয়ার জন্য আমাদের সার্ভার সেই টাইম জোন থেকে (অথবা আমাদের হোস্টে আপনার IP ঠিকানা থেকে বের করা শহর-পর্যায়ের অবস্থান থেকে) একটি আনুমানিক জায়গা বেছে নেয় এবং MET Norway-তে (api.met.no) শুধু গোল করা স্থানাঙ্ক (প্রায় ১১ কিমি) পাঠায়। আমরা এটি সংরক্ষণ করি না। আবহাওয়ার তথ্য: MET Norway (CC BY 4.0)।",
          "কতদিন রাখি: সংরক্ষিত চ্যাট এবং সহকারী যেসব প্রশ্নের উত্তর দিতে পারেনি তা ৩০ দিন রেখে স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়; “চ্যাট মুছুন” চাপলে আপনার বর্তমান চ্যাট আগেই মুছে যায়। অনুমতিপ্রাপ্ত কর্মীরা উত্তর ভালো করতে এই পরিষ্কার করা চ্যাট পড়তে পারেন; প্রতিবার চ্যাট খোলা হলে তা আমাদের অ্যাক্টিভিটি লগে লেখা হয়।",
          "বিনামূল্যের সেবা: সহকারী তৃতীয় পক্ষের বিনামূল্যের কোটার ওপর নির্ভর করে, তাই যেকোনো সময় থেমে যেতে পারে। শপের তথ্য, আমাদের যোগাযোগ পেজ এবং (চালু থাকলে) WhatsApp/Messenger লিংক তখনও পাওয়া যাবে।",
        ],
      ],
    },
    {
      en: [
        "Who can see it",
        [
          "Only OANRO staff who handle inquiries. Our hosting and database providers (Vercel and Neon) store the data for us, our email provider sends account emails, and Google is involved only if you choose Google sign-in.",
        ],
      ],
      bn: [
        "কারা দেখতে পারে",
        [
          "শুধু জিজ্ঞাসা দেখাশোনা করা OANRO কর্মীরা। আমাদের হোস্টিং ও ডেটাবেস সেবাদাতা (Vercel ও Neon) তথ্য সংরক্ষণ করে, ইমেইল সেবাদাতা অ্যাকাউন্টের ইমেইল পাঠায়, আর আপনি Google সাইন-ইন বেছে নিলে শুধু তখনই Google যুক্ত থাকে।",
        ],
      ],
    },
    {
      en: [
        "How long we keep it",
        [
          "Inquiries are kept for up to 24 months, then deleted or anonymised. Account information is kept until you delete your account or ask us to. When an account is deleted, your name, email, phone, addresses and sign-in are erased; past orders are kept without your personal details because we must keep sales records.",
        ],
      ],
      bn: [
        "কতদিন রাখি",
        [
          "জিজ্ঞাসা সর্বোচ্চ ২৪ মাস রাখা হয়, তারপর মুছে ফেলা বা পরিচয়হীন করা হয়। অ্যাকাউন্টের তথ্য আপনি অ্যাকাউন্ট না মোছা বা মুছতে না বলা পর্যন্ত থাকে। অ্যাকাউন্ট মুছলে আপনার নাম, ইমেইল, ফোন, ঠিকানা ও সাইন-ইন মুছে যায়; বিক্রির হিসাব রাখতে হয় বলে আগের অর্ডারগুলো আপনার ব্যক্তিগত তথ্য ছাড়া থেকে যায়।",
        ],
      ],
    },
    {
      en: [
        "Your choices",
        [
          `You can delete your account yourself on My account (bottom of the page). You can also ask for a copy of your information, ask us to correct it, or ask us to delete it, using the form below${email ? ` or by emailing ${email}` : ""}. We confirm it's you, then reply within 30 days.`,
        ],
      ],
      bn: [
        "আপনার অধিকার",
        [
          `My account পেজের নিচ থেকে আপনি নিজেই অ্যাকাউন্ট মুছে ফেলতে পারেন। এছাড়া নিচের ফর্ম${email ? ` বা ${email} ঠিকানায় ইমেইল` : ""} ব্যবহার করে আপনি আপনার তথ্যের কপি চাইতে, সংশোধন করতে বা মুছে ফেলতে বলতে পারেন। আপনার পরিচয় নিশ্চিত করে ৩০ দিনের মধ্যে আমরা উত্তর দেব।`,
        ],
      ],
    },
  ];
  return (
    <LegalPage
      title={["Privacy notice", "প্রাইভেসি নোটিশ"]}
      updated="27 October 2026"
      intro={[
        "This notice explains, in plain words, what OANRO does with your personal information.",
        "OANRO আপনার ব্যক্তিগত তথ্য নিয়ে কী করে, তা সহজ ভাষায় এই নোটিশে বলা হয়েছে।",
      ]}
      sections={sections}
    >
      <section id="request">
        <FormPopup
          label={<Localized en="Send a privacy request" bn="প্রাইভেসি অনুরোধ পাঠান" />}
          dialogLabel="Privacy request"
        >
          <InquiryForm kind="privacy" />
        </FormPopup>
      </section>
    </LegalPage>
  );
}
