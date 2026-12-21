import Link from "next/link";
import Image from "next/image";
import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import { ParkCyclistScene } from "@/components/site/park-cyclist-scene";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background/80 pt-12">
      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          {/* Left: Stacked Logo, Brand Name, Motto + Contact Info */}
          <div className="space-y-6">
            <div className="flex flex-col items-start gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Image
                  src="/icon.svg"
                  alt="PedalTrack logo"
                  width={36}
                  height={36}
                  className="size-9 rounded-[10px] shadow-sm"
                />
                <span className="font-brand text-xl tracking-wide text-foreground">
                  PedalTrack
                </span>
              </Link>
              <p className="max-w-sm text-sm text-muted-foreground">
                Effortless rides through cedar-lined streets.
              </p>
            </div>

            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <MapPin
                  weight="duotone"
                  className="size-4 shrink-0 text-primary-deep dark:text-primary"
                />
                <span>Avenue Hassan II, Ifrane 53000, Morocco</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  weight="duotone"
                  className="size-4 shrink-0 text-primary-deep dark:text-primary"
                />
                <span>+212 0 00 00 00 00</span>
              </li>
              <li className="flex items-center gap-2.5">
                <EnvelopeSimple
                  weight="duotone"
                  className="size-4 shrink-0 text-primary-deep dark:text-primary"
                />
                <span>hello@pedaltrack.ma</span>
              </li>
            </ul>
          </div>

          {/* Right: Course & University Attribution */}
          <div className="md:text-right">
            <p className="text-sm text-muted-foreground">
              Made with dedication for the Database Systems course at{" "}
              <a
                href="https://www.aui.ma/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline decoration-primary/70 underline-offset-4 transition-colors hover:text-primary-deep dark:hover:text-primary"
              >
                Al Akhawayn University
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {/* Monochrome Time-of-Day Park Cyclist Animation */}
      <ParkCyclistScene />
    </footer>
  );
}
