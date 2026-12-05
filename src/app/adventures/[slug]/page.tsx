import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2, ShieldAlert, Users, Wrench } from "lucide-react";
import { getActivityBySlug, phase1Activities } from "@/config/activities";
import { buildActivitySchema, buildFAQSchema, buildPageMetadata } from "@/lib/seo";
import { StructuredData } from "@/components/seo/StructuredData";
import { PageHero } from "@/components/layout/PageHero";
import { ActivityGallery } from "@/components/adventures/ActivityGallery";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { VisitActionButtons } from "@/components/ui/VisitActionButtons";
import { EnquireTriggerButton } from "@/components/ui/EnquireTriggerButton";

export function generateStaticParams() {
  return phase1Activities.map((activity) => ({
    slug: activity.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activity = getActivityBySlug(slug);
  if (!activity) return {};

  return buildPageMetadata({
    title: activity.seoTitle,
    description: activity.seoDescription,
    path: `/adventures/${activity.slug}`,
    image: activity.heroImage.src,
    keywords: [activity.name, `${activity.shortTitle} in Palghar`, `${activity.shortTitle} near Mumbai`],
  });
}

async function ActivityDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activity = getActivityBySlug(slug);
  if (!activity) {
    notFound();
  }

  const otherActivities = phase1Activities.filter((a) => a.slug !== activity.slug);

  return (
    <>
      <StructuredData data={buildActivitySchema(activity)} />
      <StructuredData data={buildFAQSchema(activity.faqs)} />

      <PageHero
        eyebrow={`Arena ${activity.indexLabel} · Shambhala Adventures Palghar`}
        title={activity.name}
        description={activity.summary}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Adventures", path: "/adventures" },
          { name: activity.shortTitle, path: `/adventures/${activity.slug}` },
        ]}
        image={activity.heroImage}
      >
        <div className="flex flex-wrap gap-4">
          <EnquireTriggerButton
            activity={activity.name}
            source={`adventure_hero_${activity.slug}`}
            className="inline-flex items-center gap-2 bg-orange px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors"
          >
            Enquire Now
            <ArrowUpRight className="h-4 w-4" />
          </EnquireTriggerButton>
          <a
            href="#safety-equipment"
            className="inline-flex items-center gap-2 border border-sand/35 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ivory hover:border-orange hover:text-orange transition-colors"
          >
            Equipment &amp; Safety
          </a>
        </div>
      </PageHero>

      {/* What Visitors Can Expect */}
      <section className="bg-ivory py-20 text-charcoal sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-orange">
                Experience Flow
              </span>
              <h2 className="display-section font-extrabold text-charcoal">
                What To Expect
              </h2>
              <p className="text-sm leading-relaxed text-olive/80">
                {activity.tagline} Specific session durations, group sizing, and current
                rates are confirmed directly when you enquire.
              </p>
            </div>

            <div className="lg:col-span-8 grid gap-6 sm:grid-cols-2">
              {activity.whatToExpect.map((step, i) => (
                <div
                  key={step.title}
                  className="border border-olive/20 bg-sand-soft/20 p-7"
                >
                  <span className="font-mono text-xs font-bold text-orange">
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold uppercase text-charcoal">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-olive/85">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Equipment, Safety & Suitable Audience */}
      <section
        id="safety-equipment"
        className="bg-charcoal py-20 text-ivory sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Equipment & Facilities */}
            <div className="border border-sand/20 bg-charcoal-card p-7 space-y-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-orange">
                <Wrench className="h-4 w-4" />
                Equipment &amp; Facilities
              </div>
              <ul className="space-y-3 text-sm text-ivory/80">
                {activity.equipmentAndFacilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Safety Information */}
            <div className="border border-sand/20 bg-olive/35 p-7 space-y-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-orange">
                <ShieldAlert className="h-4 w-4" />
                Safety Arrangements
              </div>
              <ul className="space-y-3 text-sm text-ivory/80">
                {activity.safetyProtocol.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Suitable Audience */}
            <div className="border border-sand/20 bg-charcoal-card p-7 space-y-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-orange">
                <Users className="h-4 w-4" />
                Ideal Visitors
              </div>
              <ul className="space-y-3 text-sm text-ivory/80">
                {activity.suitableAudience.map((aud) => (
                  <li key={aud} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sand" />
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-olive-deep py-20 text-ivory sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-orange">
                Photos
              </span>
              <h2 className="mt-2 display-section font-extrabold text-ivory">
                {activity.shortTitle} Gallery
              </h2>
            </div>
            <span className="font-mono text-[11px] text-sand/75">
              Photos coming soon · Tap any card to get notified
            </span>
          </div>

          <ActivityGallery items={activity.gallery} />
        </div>
      </section>

      {/* Activity FAQs & Enquiry */}
      <section className="bg-ivory py-20 text-charcoal sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-orange">
              Activity FAQs
            </span>
            <h2 className="display-section font-extrabold text-charcoal">
              Common Questions About {activity.shortTitle}
            </h2>
            <FaqAccordion items={activity.faqs} theme="light" />
          </div>

          <div className="lg:col-span-5 lg:self-start lg:sticky lg:top-28 border border-sand/20 bg-charcoal p-7 sm:p-8 text-ivory space-y-6">
            <div className="border-b border-sand/15 pb-5">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-orange">
                Plan Your Session
              </span>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase text-ivory">
                Ready for {activity.name}?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/75">
                Reach out to confirm slot availability, group size options, and visit
                coordination at Shambhala Adventures, Palghar.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="border border-sand/15 bg-charcoal-card px-3.5 py-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-sand/70">
                  Location
                </dt>
                <dd className="mt-1 font-semibold text-ivory">Palghar, Maharashtra</dd>
              </div>
              <div className="border border-sand/15 bg-charcoal-card px-3.5 py-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-sand/70">
                  Safety Gear
                </dt>
                <dd className="mt-1 font-semibold text-ivory">Included On-Site</dd>
              </div>
            </dl>

            <div className="space-y-3 pt-1">
              <EnquireTriggerButton
                activity={activity.name}
                source={`adventure_footer_cta_${activity.slug}`}
                className="inline-flex w-full items-center justify-center gap-2 bg-orange py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-orange-bright transition-colors"
              >
                Enquire Now
                <ArrowUpRight className="h-4 w-4" />
              </EnquireTriggerButton>
              <VisitActionButtons
                variant="compact"
                fullWidth
                message={`Hi Shambhala Adventures, I would like to enquire about ${activity.name} in Palghar.`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Explore Other Arenas */}
      <section className="border-t border-sand/15 bg-charcoal py-16 text-ivory">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-sand mb-6">
            Other Activities at Shambhala
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {otherActivities.map((item) => (
              <Link
                key={item.id}
                href={`/adventures/${item.slug}`}
                className="group flex items-center justify-between border border-sand/20 p-5 hover:border-orange transition-colors"
              >
                <div>
                  <span className="font-mono text-[10px] text-orange">
                    {item.indexLabel}
                  </span>
                  <h3 className="font-display text-2xl font-bold uppercase text-ivory group-hover:text-orange transition-colors">
                    {item.name}
                  </h3>
                </div>
                <ArrowUpRight className="h-5 w-5 text-sand group-hover:text-orange" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function ActivityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-charcoal" />}>
      <ActivityDetailContent params={params} />
    </Suspense>
  );
}
