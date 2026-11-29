import Link from "next/link";
import { DRUGSETU_DISCLAIMER } from "@/lib/legal";
import { Mail, MapPin, Phone } from "lucide-react";
import { businessConfig } from "@/config/business";
import { buildWhatsAppUrl, formatPhoneForDisplay } from "@/lib/whatsapp";
import { Logo } from "./logo";
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon, XIcon } from "./social-icons";

const links = [
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Enquiry cart", href: "/cart" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Legal", href: "/about#compliance" },
];

export function Footer() {
  const wa = buildWhatsAppUrl(
    businessConfig.whatsappNumber,
    `Hello ${businessConfig.companyName} Team, I'd like to discuss a pharmaceutical procurement requirement.`,
  );
  const socials = [
    { href: businessConfig.social.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: businessConfig.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: businessConfig.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: businessConfig.social.x, label: "X", Icon: XIcon },
  ].filter((s) => s.href);

  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-page flex flex-col gap-10 py-14 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            B2B pharmaceutical sourcing for distributors, importers, pharmacies and hospitals.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-ink shadow-soft transition-colors hover:text-brand-dark"
              >
                <WhatsAppIcon className="size-4 text-[#25D366]" />
                {formatPhoneForDisplay(businessConfig.whatsappNumber)}
              </a>
            )}
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-11 place-items-center rounded-full border border-line bg-white text-muted transition-colors hover:border-brand-light hover:text-brand"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm sm:grid-cols-3">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-muted hover:text-brand-dark">
              {l.label}
            </Link>
          ))}
        </nav>

        {(businessConfig.email || businessConfig.phone || businessConfig.address) && (
          <ul className="space-y-3 text-sm text-muted">
            {businessConfig.email && (
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.8} />
                <a href={`mailto:${businessConfig.email}`} className="break-all hover:text-brand-dark">
                  {businessConfig.email}
                </a>
              </li>
            )}
            {businessConfig.phone && (
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.8} />
                <a href={`tel:${businessConfig.phone.replace(/[^\d+]/g, "")}`} className="hover:text-brand-dark">
                  {businessConfig.phone}
                </a>
              </li>
            )}
            {businessConfig.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.8} />
                <span className="whitespace-pre-line">{businessConfig.address}</span>
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs leading-relaxed text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {businessConfig.companyName}
          </p>
          <p className="max-w-2xl md:text-right">
            Product information is for procurement reference, not medical advice. Supply depends on destination-country
            regulations and licensing.
          </p>
        </div>
        <div className="container-page pb-6 text-xs leading-relaxed text-muted">
          <p>{DRUGSETU_DISCLAIMER}</p>
        </div>
      </div>
    </footer>
  );
}
