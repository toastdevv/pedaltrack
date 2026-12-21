import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bicycle,
  EnvelopeSimple,
  GraduationCap,
  MapPin,
  Phone,
  Storefront,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ContactPage() {
  return (
    <div className="relative mx-auto max-w-5xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      {/* Subtle radial glow behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 -z-10 h-72 w-[min(90vw,640px)] -translate-x-1/2 rounded-full bg-primary/12 blur-3xl"
      />

      {/* Heading */}
      <div className="mb-10 flex flex-col items-center text-center">
        <div className="mb-4 flex items-center gap-3">
          <Image
            src="/icon.svg"
            alt="PedalTrack logo"
            width={44}
            height={44}
            className="size-11 rounded-[12px] shadow-md"
          />
          <span className="font-brand text-2xl tracking-wide text-foreground sm:text-3xl">
            PedalTrack
          </span>
        </div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Get in Touch
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
          Effortless rides through cedar-lined streets.
        </p>
      </div>

      {/* Main Contact Info Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl p-5">
          <div className="tactile-surface mb-3 grid size-10 place-items-center rounded-xl bg-primary/15 text-primary-deep dark:text-primary">
            <MapPin weight="duotone" className="size-5" />
          </div>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Address
          </p>
          <p className="mt-1 font-heading text-base font-semibold leading-snug text-foreground">
            Avenue Hassan II, Ifrane 53000, Morocco
          </p>
        </Card>

        <Card className="rounded-2xl p-5">
          <div className="tactile-surface mb-3 grid size-10 place-items-center rounded-xl bg-primary/15 text-primary-deep dark:text-primary">
            <Phone weight="duotone" className="size-5" />
          </div>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Phone
          </p>
          <p className="mt-1 font-heading text-base font-semibold text-foreground">
            +212 0 00 00 00 00
          </p>
        </Card>

        <Card className="rounded-2xl p-5">
          <div className="tactile-surface mb-3 grid size-10 place-items-center rounded-xl bg-primary/15 text-primary-deep dark:text-primary">
            <EnvelopeSimple weight="duotone" className="size-5" />
          </div>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Email
          </p>
          <p className="mt-1 font-heading text-base font-semibold text-foreground">
            hello@pedaltrack.ma
          </p>
        </Card>
      </div>

      {/* Attribution + Quick Links */}
      <Card className="mt-5 flex flex-col items-start justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="tactile-surface grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-foreground">
            <GraduationCap weight="duotone" className="size-5" />
          </div>
          <div>
            <p className="font-heading text-base font-bold text-foreground">
              Al Akhawayn University
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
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

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link href="/models" prefetch={false}>
            <Button className="h-9 gap-1.5 rounded-xl px-4 font-semibold">
              <Bicycle weight="bold" className="size-4" />
              <span>Browse Models</span>
              <ArrowRight weight="bold" className="size-3.5" />
            </Button>
          </Link>
          <Link href="/stations" prefetch={false}>
            <Button
              variant="secondary"
              className="h-9 gap-1.5 rounded-xl px-4 font-semibold"
            >
              <Storefront weight="duotone" className="size-4" />
              <span>Explore Stations</span>
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
