import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { WhatsAppIcon } from "@/components/layout/social-icons";
import { HeroIllustration } from "./hero-illustration";

export function Hero() {
  return (
    <section className="bg-surface">
      <div className="container-page grid items-center gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:pb-20">
        <Reveal className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[0.8rem] font-semibold text-brand">
            <span className="size-2 rounded-full bg-accent" />
            B2B pharmaceutical supply
          </span>
          <h1 className="text-[2.7rem] font-bold leading-[1.02] tracking-[-0.035em] [text-wrap:balance] sm:text-6xl lg:text-[4.25rem]">
            Healthcare supply, without boundaries.
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-muted">
            Source medicines in bulk and get your quote on WhatsApp.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href="/products" size="lg">
              Explore products <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="/cart" size="lg" variant="outline" className="border-ink/80">
              Get a bulk quote
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="relative">
          <div className="overflow-hidden rounded-[2.25rem] bg-tint">
            <HeroIllustration className="h-auto w-full" />
          </div>
          <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white py-3 pl-3 pr-5 shadow-lift sm:bottom-7 sm:-left-4">
            <span className="grid size-10 place-items-center rounded-xl bg-[#25D366] text-white">
              <WhatsAppIcon className="size-5" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-semibold">Quotes on WhatsApp</span>
              <span className="text-xs text-muted">No online payment</span>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
