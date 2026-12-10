import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
      <LogoMark size={56} />
      <h1 className="text-xl font-medium">Page not found</h1>
      <p className="text-sm text-muted-foreground">This screen does not exist.</p>
      <Link href="/" className="mt-2 inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground">
        Go home
      </Link>
    </div>
  );
}
