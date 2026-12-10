export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  gradient: string;
  emoji: string;
}

export const OFFERS: Offer[] = [
  {
    id: "o1",
    title: "Scratch & win up to ₹151",
    subtitle: "Get a scratch card on every payment of ₹100 or more",
    cta: "View rewards",
    href: "/rewards",
    gradient: "from-[#1A73E8] to-[#5E97F6]",
    emoji: "🎁",
  },
  {
    id: "o2",
    title: "₹50 back on electricity bills",
    subtitle: "Pay your first electricity bill this month",
    cta: "Pay bill",
    href: "/bills/electricity",
    gradient: "from-[#188038] to-[#34A853]",
    emoji: "⚡",
  },
  {
    id: "o3",
    title: "Recharge & get 5% cashback",
    subtitle: "On prepaid mobile recharges above ₹199",
    cta: "Recharge now",
    href: "/bills/mobile",
    gradient: "from-[#E8710A] to-[#F6AE2D]",
    emoji: "📱",
  },
  {
    id: "o4",
    title: "Pay rent with UPI",
    subtitle: "Zero convenience fee on rent payments",
    cta: "Pay rent",
    href: "/bills/rent",
    gradient: "from-[#9334E6] to-[#C58AF9]",
    emoji: "🏠",
  },
];
