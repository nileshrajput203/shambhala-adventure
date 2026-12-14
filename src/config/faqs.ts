import { DEFAULT_GOOGLE_MAPS_URL, siteConfig } from "@/config/site";

const mapsUrl = siteConfig.location.mapsUrl ?? DEFAULT_GOOGLE_MAPS_URL;

export interface FAQItem {
  id: string;
  category: "Activities" | "Bookings" | "Groups" | "Location" | "Safety" | "General";
  question: string;
  answer: string;
}

export const faqCategories: FAQItem["category"][] = [
  "General",
  "Activities",
  "Groups",
  "Location",
  "Safety",
  "Bookings",
];

export const allFaqs: FAQItem[] = [
  {
    id: "what-is-shambhala",
    category: "General",
    question: "What is Shambhala Adventures and when does it open?",
    answer:
      "Shambhala Adventures is an outdoor recreation ground near Shambhala Farms in Palghar, Maharashtra, opening on 18th December 2026. It brings together four activities (Paintball Arena, Target Shooting, Archery, and a Cricket Practice Machine) along with a Café and Garden seating area.",
  },
  {
    id: "activities-available-phase1",
    category: "Activities",
    question: "What activities are available at Shambhala Adventures?",
    answer:
      "Starting 18th December 2026, you can play Paintball, Target Shooting, Archery, and Cricket Practice Machine sessions, and spend downtime in our Café and Garden area.",
  },
  {
    id: "beginners-welcome",
    category: "Activities",
    question: "Can beginners and first-timers join?",
    answer:
      "Yes. All four activities are open to first-timers. Our staff gives an equipment briefing and stays on hand to supervise every round.",
  },
  {
    id: "cafe-and-non-players",
    category: "General",
    question: "Is there seating for people who are not playing?",
    answer:
      "Yes. We have a small café and shaded garden seating area surrounded by trees so family members, friends, and spectators can relax between games.",
  },
  {
    id: "group-outings",
    category: "Groups",
    question: "Can we book for corporate outings, college trips, or birthdays?",
    answer:
      "Yes. We host friends' outings, families, college groups, corporate offsites, and birthday groups. Message us on WhatsApp or use the enquiry form with your group size and preferred date to reserve a slot.",
  },
  {
    id: "location-palghar",
    category: "Location",
    question: "Where is Shambhala Adventures located?",
    answer:
      "We are located near Shambhala Farms in Palghar, Maharashtra, within an easy weekend drive from Palghar, Boisar, Vasai-Virar, Thane, and Mumbai.",
  },
  {
    id: "directions-and-hours",
    category: "Location",
    question: "How do I get exact directions and slot timings?",
    answer:
      `Open our Google Maps pin at ${mapsUrl} for turn-by-turn directions near Shambhala Farms, Palghar, and message +91 87664 43764 on WhatsApp or submit the enquiry form to confirm open slot timings.`,
  },
  {
    id: "safety-arrangements",
    category: "Safety",
    question: "What safety gear and supervision do you provide?",
    answer:
      "Every activity runs under staff supervision with mandatory protective gear provided on-site: full-face masks and vests for paintball, safety eyewear for target shooting, arm guards for archery, and batting helmets and pads for cricket.",
  },
  {
    id: "what-to-wear",
    category: "Safety",
    question: "What should visitors wear?",
    answer:
      "Wear comfortable outdoor clothes you can move freely in and closed-toe sports shoes or sneakers.",
  },
  {
    id: "how-to-book",
    category: "Bookings",
    question: "How do I book a visit or check slot availability?",
    answer:
      "Opening 18th December 2026 — fill out the Plan Your Visit form on the Contact page or message us on WhatsApp (+91 87664 43764) with your preferred date, headcount, and activities to reserve a slot.",
  },
  {
    id: "pricing-availability",
    category: "Bookings",
    question: "How do activity rates and group packages work?",
    answer:
      "Pricing varies by group size, chosen activities, and number of rounds. Share your headcount and date via WhatsApp or the enquiry form and we will send current rates straight away.",
  },
];

export const homeShowcaseFaqs: Pick<FAQItem, "id" | "question" | "answer">[] = [
  {
    id: "beginners-and-eligibility",
    question: "Are there age limits & can beginners join?",
    answer:
      "All four activities (Paintball, Target Shooting, Archery, and Cricket Practice) are open to beginners with a full pre-game briefing and staff supervision. Age suitability for specific groups is confirmed when you enquire.",
  },
  {
    id: "safety-gear",
    question: "Is safety gear provided?",
    answer:
      "Yes. Full-face paintball masks and vests, shooting safety eyewear, archery arm guards, and cricket batting helmets and pads are provided on-site for every round.",
  },
  {
    id: "advance-booking",
    question: "Do I need to book in advance?",
    answer:
      "Advance booking is recommended for weekends, college groups, and corporate outings so gear and slots are ready on arrival. Message +91 87664 43764 on WhatsApp or submit an enquiry online.",
  },
  {
    id: "what-to-bring",
    question: "What should I bring?",
    answer:
      "Wear comfortable outdoor clothes and closed-toe sneakers or sports shoes. Bring a spare T-shirt if your group plans to play multiple paintball rounds.",
  },
  {
    id: "group-outings",
    question: "Can we book for group outings, college trips, or corporate events?",
    answer:
      "Yes. We host friends' outings, families, college groups, corporate offsites, and birthday celebrations. Share your headcount and preferred date on WhatsApp or via the enquiry form to reserve a custom group slot.",
  },
  {
    id: "cafe-and-non-players",
    question: "Is there a café & seating area for families or non-players?",
    answer:
      "Yes. Our shaded Café & Garden lawn sits right beside the arenas, so family members, spectators, and players taking a break can relax with cold drinks and snacks under the trees.",
  },
  {
    id: "location-and-timings",
    question: "Where are you located and when do you open?",
    answer:
      `Opening 18th December 2026 near Shambhala Farms in Palghar, Maharashtra (Google Maps: ${mapsUrl}) — an easy drive from Palghar, Boisar, Vasai-Virar, Thane, and Mumbai. Message +91 87664 43764 on WhatsApp to confirm available slot timings.`,
  },
];
