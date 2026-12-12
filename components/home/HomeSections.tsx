"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Gauge,
  Gift,
  HandCoins,
  History,
  Landmark,
  Lightbulb,
  Percent,
  Rocket,
  Search,
  Smartphone,
  Trophy,
  Tv,
  UserRoundCheck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { HeroLoanArt, InviteArt } from "@/components/brand/KitArt";
import { BankTransferIcon, MobileRechargeIcon, PayAnyoneIcon, ScanQrIcon } from "@/components/brand/KitIcons";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/lib/i18n";
import { comingSoon, shareApp } from "@/lib/soon";
import { cn } from "@/lib/utils";
import type { Contact } from "@/types";

function byRecent(a: Contact, b: Contact) {
  return (b.lastPaidAt ?? "").localeCompare(a.lastPaidAt ?? "") || a.name.localeCompare(b.name);
}

function SectionHeader({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="flex items-center justify-between px-[22px] pb-5 pt-7">
      <h2 className="text-[22px] font-normal leading-7">{title}</h2>
      {href && (
        <Link href={href} className="-mr-1 inline-flex min-h-[32px] items-center gap-1.5 px-1 text-[15px] font-medium tracking-wide text-primary">
          {action}
          <ChevronRight className="h-[18px] w-[18px]" />
        </Link>
      )}
    </div>
  );
}

/** One cell of a 4-column round-icon grid: a link, or a button for actions. */
function GridItem({
  label,
  href,
  onClick,
  circle,
  style,
  children,
  dot,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  circle?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  dot?: boolean;
}) {
  const inner = (
    <>
      <span className={cn("relative inline-flex h-[52px] w-[52px] items-center justify-center rounded-full", circle)} style={style}>
        {children}
        {dot && <span className="absolute -right-0.5 top-0 h-3 w-3 rounded-full border-2 border-background bg-primary" aria-label="New" />}
      </span>
      <span className="line-clamp-2 text-[13px] leading-4">{label}</span>
    </>
  );
  const cls = "flex w-full flex-col items-center gap-2.5 px-1 text-center";
  return (
    <li>
      {href ? (
        <Link href={href} className={cls}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={cls}>
          {inner}
        </button>
      )}
    </li>
  );
}

function MoreItem({ href }: { href: string }) {
  const t = useT();
  return (
    <li>
      <Link href={href} className="flex w-full flex-col items-center gap-2.5 px-1 text-center">
        <span className="inline-flex h-[52px] w-[52px] items-center justify-center rounded-full border border-border text-foreground">
          <ChevronDown className="h-6 w-6" />
        </span>
        <span className="text-[13px] leading-4">{t("more")}</span>
      </Link>
    </li>
  );
}

/* ---------- Header: search bar + loan banner ---------- */

export function HomeHero() {
  const user = useAppStore((s) => s.user);
  return (
    <div className="relative overflow-hidden rounded-b-[20px] bg-hero">
      <div className="safe-top-2 relative flex items-center gap-3 px-[22px]">
        <Link
          href="/contacts"
          className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full bg-[#e9eef6] px-4 text-[#444746] dark:bg-[#28292c] dark:text-muted-foreground"
        >
          <Search className="h-6 w-6 shrink-0 text-foreground" />
          <span className="truncate text-[17px]">Pay friends and merchants</span>
        </Link>
        <Link href="/profile" className="inline-flex h-11 w-11 items-center justify-center rounded-full" aria-label="You">
          <Avatar name={user?.name ?? "You"} color={user?.color} size={32} />
        </Link>
      </div>
      <div className="relative flex h-[178px] items-end">
        <div className="relative z-[1] mb-9 flex-1 pl-[22px]">
          <p className="text-[22px] leading-7">
            Safe, simple,
            <br />
            flexible loans
          </p>
          <button
            type="button"
            onClick={() => comingSoon("Personal loan")}
            className="mt-3 inline-flex items-center gap-2 text-[16px] tracking-wide text-primary"
          >
            Apply now
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </button>
        </div>
        <div className="absolute bottom-0 right-2 h-[150px] w-[190px]">
          <HeroLoanArt />
        </div>
      </div>
    </div>
  );
}

/* ---------- Four big action tiles ---------- */

const ACTIONS: { label: string; href: string; icon: (p: { className?: string }) => React.ReactElement }[] = [
  { label: "Scan any QR code", href: "/scan", icon: ScanQrIcon },
  { label: "Pay anyone", href: "/new-payee?mode=upi", icon: PayAnyoneIcon },
  { label: "Bank transfer", href: "/new-payee?mode=bank", icon: BankTransferIcon },
  { label: "Mobile recharge", href: "/bills/mobile", icon: MobileRechargeIcon },
];

export function QuickActions() {
  return (
    <ul className="grid grid-cols-4 px-[6px] pt-4">
      {ACTIONS.map(({ label, href, icon: Icon }) => (
        <li key={href}>
          <Link href={href} className="group flex flex-col items-center gap-2 px-1 text-center active:!bg-none">
            <span className="inline-flex h-[60px] w-[60px] items-center justify-center rounded-2xl bg-tile text-tile-foreground transition-transform duration-150 group-active:scale-[0.92] group-active:brightness-125">
              <Icon className="h-6 w-6" />
            </span>
            <span className="line-clamp-2 text-[15px] leading-5">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Shortcut chips ---------- */

export function QuickChips() {
  const chip = "flex h-[58px] shrink-0 items-center gap-3 rounded-full border border-border pl-2.5 pr-5 text-left";
  const disc = "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2b2c2e]";
  const top = "block text-[14px] leading-4 text-muted-foreground";
  const bottom = "mt-0.5 block text-[16px] font-medium leading-5 text-foreground";
  return (
    <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-[22px] pt-6">
      <Link href="/balance" className={chip}>
        <span className={disc}>
          <Landmark className="h-5 w-5 text-[#4285F4]" strokeWidth={2.2} />
        </span>
        <span>
          <span className={top}>Bank balance</span>
          <span className={bottom}>Check</span>
        </span>
      </Link>
      <Link href="/history" className={chip}>
        <span className={disc}>
          <History className="h-5 w-5 text-[#34A853]" strokeWidth={2.4} />
        </span>
        <span>
          <span className={top}>Transactions</span>
          <span className={bottom}>See all</span>
        </span>
      </Link>
      <button type="button" onClick={() => comingSoon("UPI Lite")} className={chip}>
        <span className={disc}>
          <Rocket className="h-5 w-5 text-[#4285F4]" fill="#F29900" strokeWidth={2} />
        </span>
        <span>
          <span className={top}>UPI Lite</span>
          <span className={cn(bottom, "text-primary")}>Activate</span>
        </span>
      </button>
    </div>
  );
}

/* ---------- People ---------- */

export function SendMoney() {
  const t = useT();
  const contacts = useAppStore((s) => s.contacts);
  const people = useMemo(() => contacts.filter((c) => c.kind === "person").sort(byRecent).slice(0, 6), [contacts]);
  return (
    <section aria-label={t("people")}>
      <SectionHeader title={t("people")} />
      <ul className="grid grid-cols-4 gap-y-6 px-[6px]">
        <GridItem label={t("selfTransfer")} href="/self-transfer" circle="bg-[#d3e3fd] text-[#0b57d0]">
          <UserRoundCheck className="h-6 w-6" strokeWidth={1.8} />
        </GridItem>
        {people.map((c) => (
          <li key={c.id}>
            <Link href={`/chat/${c.id}`} className="flex flex-col items-center gap-2.5 px-1 text-center">
              <Avatar name={c.name} color={c.color} size={52} />
              <span className="line-clamp-1 text-[13px] leading-4">{c.name}</span>
            </Link>
          </li>
        ))}
        <MoreItem href="/contacts" />
      </ul>
    </section>
  );
}

/* ---------- Bills & recharges ---------- */

// Operator shortcuts use a plain phone glyph on a colour disc – not the operators' logos.
const OPERATOR_TILES = [
  { label: "Airtel Prepaid", bg: "#E40000" },
  { label: "Jio Prepaid", bg: "#0F3CC9" },
  { label: "Vi Prepaid", bg: "#EE2737" },
  { label: "BSNL Prepaid", bg: "#1B75BC" },
];

export function BillsSection() {
  const t = useT();
  const blue = "bg-tile text-tile-foreground";
  return (
    <section aria-label={t("billsRecharges")}>
      <SectionHeader title={t("billsRecharges")} href="/bills" action={t("manage")} />
      <ul className="grid grid-cols-4 gap-y-6 px-[6px]">
        {OPERATOR_TILES.map((o) => (
          <GridItem key={o.label} label={o.label} href="/bills/mobile" circle="bg-white" >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ backgroundColor: o.bg }}>
              <Smartphone className="h-5 w-5" strokeWidth={2} />
            </span>
          </GridItem>
        ))}
        <GridItem label="Mobile recharge" href="/bills/mobile" circle={blue}>
          <Smartphone className="h-6 w-6" strokeWidth={1.8} />
        </GridItem>
        <GridItem label="DTH/Cable TV" href="/bills/dth" circle={blue}>
          <Tv className="h-6 w-6" strokeWidth={1.8} />
        </GridItem>
        <GridItem label="Electricity" href="/bills/electricity" circle={blue}>
          <Lightbulb className="h-6 w-6" strokeWidth={1.8} />
        </GridItem>
        <GridItem label="Credit cards" href="/bills/creditcard" circle={blue}>
          <CreditCard className="h-6 w-6" strokeWidth={1.8} />
        </GridItem>
      </ul>
    </section>
  );
}

/* ---------- Businesses ---------- */

export function BusinessesSection() {
  const t = useT();
  const contacts = useAppStore((s) => s.contacts);
  const shops = useMemo(() => contacts.filter((c) => c.kind === "merchant").sort(byRecent).slice(0, 3), [contacts]);
  if (shops.length === 0) return null;
  return (
    <section aria-label={t("businesses")}>
      <SectionHeader title={t("businesses")} href="/contacts?tab=businesses" action={t("manage")} />
      <ul className="grid grid-cols-4 gap-y-6 px-[6px]">
        {shops.map((c) => (
          <li key={c.id}>
            <Link href={`/chat/${c.id}`} className="flex flex-col items-center gap-2.5 px-1 text-center">
              <Avatar name={c.name} color={c.color} size={52} />
              <span className="line-clamp-1 w-full text-[13px] leading-4">{c.name}</span>
            </Link>
          </li>
        ))}
        <MoreItem href="/contacts?tab=businesses" />
      </ul>
    </section>
  );
}

/* ---------- Gift cards & more ---------- */

function InfoCard({
  icon: Icon,
  title,
  body,
  action,
  badge,
  onClick,
  footer,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: string;
  badge?: string;
  onClick: () => void;
  footer?: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-[152px] flex-col rounded-2xl bg-card p-3 text-left">
      <span className="flex w-full items-start justify-between">
        <Icon className="h-6 w-6 text-primary" strokeWidth={1.7} />
        {badge && (
          <span className="rounded-full bg-success-soft px-2 py-0.5 text-[12px] font-medium text-[#0f5324] dark:text-[#C1EFCE]">{badge}</span>
        )}
      </span>
      <span className="mt-3 text-[15px] font-medium leading-5">{title}</span>
      <span className="mt-1 text-[15px] leading-5 text-muted-foreground">{body}</span>
      {action && <span className="mt-auto pt-3 text-[15px] font-medium text-primary">{action}</span>}
      {footer && <span className="mt-auto pt-3">{footer}</span>}
    </button>
  );
}

const dot = (bg: string, letter: string) => (
  <span key={letter + bg} className="-ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-card text-[9px] font-bold text-white first:ml-0" style={{ backgroundColor: bg }}>
    {letter}
  </span>
);

export function GiftCardsSection() {
  return (
    <section aria-label="Gift cards and more">
      <SectionHeader title="Gift cards & more" />
      <div className="grid grid-cols-2 gap-2 px-[22px]">
        <InfoCard
          icon={Tv}
          title="Subscriptions"
          body="Buy plans from leading OTT platforms"
          onClick={() => comingSoon("Subscriptions")}
          footer={<span className="flex">{[dot("#1565C0", "S"), dot("#424242", "F"), dot("#C62828", "M")]}</span>}
        />
        <InfoCard
          icon={Gift}
          title="Gift cards"
          body="Get 30% cashback on movie vouchers"
          onClick={() => comingSoon("Gift cards")}
          footer={<span className="flex">{[dot("#212121", "M")]}</span>}
        />
      </div>
    </section>
  );
}

/* ---------- Offers & rewards ---------- */

function RoundArt({ from, to, icon: Icon, dotted }: { from: string; to: string; icon: LucideIcon; dotted?: boolean }) {
  return (
    <span className="relative inline-flex h-[52px] w-[52px] items-center justify-center rounded-full" style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}>
      <Icon className="h-6 w-6 text-white drop-shadow" strokeWidth={2} />
      {dotted && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-background bg-primary" aria-label="New" />}
    </span>
  );
}

export function RewardsSection() {
  const t = useT();
  const unscratched = useAppStore((s) => s.scratchCards.filter((c) => !c.scratched).length);
  const item = "flex flex-col items-center gap-2.5 text-center";
  return (
    <section aria-label={t("offersRewards")}>
      <SectionHeader title={t("offersRewards")} />
      <ul className="grid grid-cols-4 px-[6px]">
        <li>
          <Link href="/rewards" className={item}>
            <RoundArt from="#FBC02D" to="#F57C00" icon={Trophy} dotted={unscratched > 0} />
            <span className="text-[15px] font-medium">{t("rewards")}</span>
          </Link>
        </li>
        <li>
          <Link href="/offers" className={item}>
            <RoundArt from="#F06292" to="#C2185B" icon={Percent} />
            <span className="text-[15px] font-medium">{t("offers")}</span>
          </Link>
        </li>
        <li>
          <button type="button" onClick={shareApp} className={cn(item, "w-full")}>
            <RoundArt from="#90CAF9" to="#1E88E5" icon={UsersRound} />
            <span className="text-[15px] font-medium">Referrals</span>
          </button>
        </li>
      </ul>

      <button
        type="button"
        onClick={shareApp}
        className="relative mx-[22px] mt-8 flex h-[130px] w-[calc(100%-44px)] flex-col overflow-hidden rounded-2xl bg-card p-4 text-left"
      >
        <span className="text-[15px] leading-5">New welcome back offer</span>
        <span className="mt-0.5 max-w-[280px] text-[15px] leading-5 text-muted-foreground">Earn ₹50 when you welcome friends back to UPI Pay</span>
        <span className="mt-auto text-[15px] font-medium text-primary">Invite &amp; earn</span>
        <span className="absolute bottom-0 right-0 h-[64px] w-[120px]">
          <InviteArt />
        </span>
      </button>
    </section>
  );
}

/* ---------- Manage your money ---------- */

export function ManageMoneyList() {
  const t = useT();
  const rows: { label: string; href?: string; onClick?: () => void; icon: LucideIcon }[] = [
    { label: "Check your credit score for free", onClick: () => comingSoon("Credit score"), icon: Gauge },
    { label: "See transaction history", href: "/history", icon: History },
    { label: "Check bank balance", href: "/balance", icon: Landmark },
  ];
  const cls = "flex min-h-[60px] w-full items-center gap-4 px-[22px] text-left hover:bg-muted";
  return (
    <section aria-label={t("manageMoney")}>
      <SectionHeader title={t("manageMoney")} />
      <div className="grid grid-cols-2 gap-2 px-[22px]">
        <InfoCard icon={HandCoins} title="Personal loan" body="Up to 10 lakh, instant approval" action="Apply now" onClick={() => comingSoon("Personal loan")} />
        <InfoCard icon={CreditCard} title="Credit card" body="Save up to ₹12,000 yearly" action="Apply now" badge="₹0 joining fee" onClick={() => comingSoon("Credit card")} />
      </div>
      <ul className="pt-4">
        {rows.map(({ label, href, onClick, icon: Icon }) => (
          <li key={label}>
            {href ? (
              <Link href={href} className={cls}>
                <Icon className="h-[22px] w-[22px] text-primary" strokeWidth={1.8} />
                <span className="flex-1 text-[17px]">{label}</span>
                <ChevronRight className="h-5 w-5 text-foreground" />
              </Link>
            ) : (
              <button type="button" onClick={onClick} className={cls}>
                <Icon className="h-[22px] w-[22px] text-primary" strokeWidth={1.8} />
                <span className="flex-1 text-[17px]">{label}</span>
                <ChevronRight className="h-5 w-5 text-foreground" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

