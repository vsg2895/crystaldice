import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getSpecialOffer } from '@/lib/api'
import { buildBreadcrumbSchema, buildWebPageSchema, breadcrumbIdFor, jsonLdScript, SHARE_IMAGES } from '@/lib/seo'
import { resolveImageUrl } from '@/lib/images'
import BonusTerms from '@/components/BonusTerms'
import { COPY } from '@/constants/copy'
import { SITE_URL } from '@/lib/config'
import OfferVisitTracker from '@/components/OfferVisitTracker'

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? ''

type Props = { params: Promise<{ slug: string }> }

/*
 * NO generateStaticParams, deliberately — this route renders on demand.
 *
 * Next classifies a dynamic route from what that function RETURNS: a non-empty
 * list builds `f` (dynamic), an EMPTY list builds a fully static route. A
 * static render then throws DYNAMIC_SERVER_USAGE, because the root layout
 * reads the session cookie for the header's account control and a static
 * render may not touch cookies — taking the whole route down with a 500 for
 * every slug, valid or not.
 *
 * Not hypothetical: that is exactly how /special-offers/[slug] broke on the
 * one site with no visible offers. It was reachable here too, because the
 * params lookup failed CLOSED to an empty list, so one API blip was enough to
 * change the build shape.
 *
 * Removing the function pins the route dynamic whatever the data does.
 * `force-dynamic` is deliberately NOT used: it would also downgrade fetchCache
 * to no-store and send every request to the API, where this leaves the
 * existing per-fetch cache and its tags exactly as they were.
 */

/**
 * The offer's own prose, as plain text — the field an editor actually writes.
 *
 * Measured on the live data before this existed: 18 of 29 offers carry no
 * `bonuses` value, and `bonuses` is a column on the GLOBAL `special_offers`
 * row — identical across every domain in the network, with only 8 distinct
 * values across 29 offers. Composed from it, every thin offer's meta
 * description came out as its title plus one sentence repeated on every sibling
 * page. `description` is the only one of the three that is unique per offer.
 */
function plainDescription(html: string | null | undefined): string {
  return (html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Trimmed at a word boundary to the ~155 characters Google renders. */
function metaLength(text: string): string {
  return text.length <= 155 ? text : `${text.slice(0, 155).replace(/\s+\S*$/, '')}…`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  try {
    const { data: offer } = await getSpecialOffer(slug)
    // This site's meta title / description, when the admin or the SEO seeder
    // set one (the API already resolves the site's own override over the
    // offer's default); otherwise the composed fallbacks below.
    const title = offer.meta_title?.trim() || offer.title
    /*
     * The written description first; the `bonuses` composition only as a
     * fallback for an offer nobody has written up yet — a content gap this file
     * cannot close, not something to paper over with longer boilerplate.
     */
    const prose = plainDescription(offer.description)
    const metaDescription = offer.meta_description?.trim() ?? ''
    const description = metaDescription !== ''
      ? metaLength(metaDescription)
      : prose !== ''
        ? metaLength(prose)
        : offer.bonuses
          ? `${offer.bonuses} — ${COPY.specialOffers.offerMetaSuffix}`
          : `${offer.title} — ${COPY.specialOffers.offerMetaSuffix}`
    return {
      title,
      description,
      alternates: { canonical: `/special-offers/${slug}` },
      openGraph: { type: 'article', url: `/special-offers/${slug}`, siteName: SITE_NAME, title, description, images: SHARE_IMAGES },
      // A hidden offer stays reachable by direct link so it can be reviewed,
      // but it must never enter the index. It is already absent from every
      // listing and from the sitemap; this stops a crawler that finds the URL
      // some other way (a shared link, a referrer) from indexing it.
      /*
       * TWO distinct gates.
       *
       * `!active` is the hard one: the offer is withdrawn, the page exists only
       * so an old link does not 404, and `follow: false` keeps it from passing
       * anything onward.
       *
       * `is_indexable` is the editorial one (SpecialOffer::isIndexable): true
       * unless an admin set noindex on this offer. Every other offer page is
       * indexed. `follow` stays true on a noindexed one: its casino and
       * category links are still worth following.
       *
       * The same flag filters the sitemap, so the two can never disagree.
       */
      ...(!offer.active
        ? { robots: { index: false, follow: false } }
        : offer.is_indexable === false
          ? { robots: { index: false, follow: true } }
          : {}),
    }
  } catch {
    return { title: COPY.errors.notFound }
  }
}

export default async function SpecialOfferDetailPage({ params }: Props) {
  const { slug } = await params

  let offer
  try {
    offer = (await getSpecialOffer(slug)).data
  } catch {
    notFound()
  }

  /**
   * The admin's wording for this offer on this site — already resolved for
   * the casino and token-substituted by the API.
   *
   * It carries ONLY the keys somebody actually overrode, so every read below
   * keeps this site's own words as the fallback and an untouched install
   * renders exactly as it did before this existed.
   */
  const copy = offer.page_copy

  const banner = resolveImageUrl(offer.banner_image ?? offer.image_path)
  // EVERY bonus type carries a Claim. It used to be the Special Offers type
  // alone, which meant a Free Spins or Cashback bonus with a perfectly good
  // link rendered no way to take it. Where the button GOES is decided below:
  // the offer's own link when it has one, else the offer's page, where the
  // terms and the operator are.
  const claimable = true
  const pageUrl = `${SITE_URL}/special-offers/${slug}`
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: 'Home', url: SITE_URL },
      { name: 'Special Offers', url: `${SITE_URL}/special-offers` },
      { name: offer.title, url: pageUrl },
    ],
    pageUrl,
  )
  /*
   * `Offer`, and deliberately NOT `SpecialAnnouncement`.
   *
   * SpecialAnnouncement is scoped to public-health and emergency notices;
   * applying it to a casino bonus is schema misuse that risks a manual action
   * rather than a rich result. `Offer` is the type that describes a promotion.
   *
   * ONLY FIELDS WE ACTUALLY HOLD. No `price`, no `priceCurrency`, no
   * `availabilityEnds` — this API exposes none of them, and an Offer carrying an
   * invented figure is worse than no Offer at all. `bonuses` gets no property of
   * its own either: it reads like "100% up to €500", and the Offer properties
   * that take a figure expect a number or a PriceSpecification, not a sentence.
   */
  const offerProse = plainDescription(offer.description)
  const offerSchema = {
    '@context': 'https://schema.org',
    '@type': 'Offer',
    name: offer.title,
    url: pageUrl,
    ...(offerProse !== ''
      ? { description: offerProse }
      : offer.bonuses
        ? { description: offer.bonuses }
        : {}),
    ...(offer.casino?.name
      ? { offeredBy: { '@type': 'Organization', name: offer.casino.name } }
      : {}),
    ...(offer.bonus_category_name ? { category: offer.bonus_category_name } : {}),
  }

  const graph = [
    buildWebPageSchema({
      name: offer.title,
      url: pageUrl,
      // The prose, not the shared `bonuses` line that is identical network-wide.
      description: offerProse !== '' ? offerProse : (offer.bonuses ?? undefined),
      breadcrumbId: breadcrumbIdFor(pageUrl),
      dateModified: offer.updated_at,
    }),
    breadcrumb,
    offerSchema,
  ]

  return (
    <>
      {/* Records this visit, but only if the visitor accepted in the
          cookie banner. Renders nothing and never blocks the page. */}
      <OfferVisitTracker specialOfferId={offer.id} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(graph) }} />

      <main className="py-12 px-4 sm:px-6 lg:px-8">
        {/* A WIDER MEASURE than the 3xl column this page used to be, because
            the page now has two things to hold: the sales prose and a rail of
            terms. At 3xl the rail had nowhere to go and the wagering
            requirement sat below the description, past the point most readers
            stop. */}
        <div className="mx-auto max-w-[90rem]">
          <nav className="mb-6 text-sm text-zinc-400">
            <Link href="/" className="inline-block -mx-1 px-1 py-3 -my-3 hover:text-indigo-600">{copy?.breadcrumb_home ?? 'Home'}</Link> / <Link href="/special-offers" className="inline-block -mx-1 px-1 py-3 -my-3 hover:text-indigo-600">{copy?.breadcrumb_offers ?? 'Special Offers'}</Link> / <span className="text-zinc-600">{offer.title}</span>
          </nav>

          {/* The artwork alone — NO shared backdrop here, deliberately.
              The backdrop exists to make a GRID of bonus cards read as one set;
              this page shows a single bonus at full width, where there is no set
              to belong to and the patterned ground would only compete with the
              artwork it sits behind. `object-contain` stays: nothing is cropped
              off the edges of a banner meant to be read whole. */}
          {banner && (
            <div className="relative mb-6 aspect-[16/6] overflow-hidden rounded-2xl">
              <Image
                src={banner}
                alt={offer.title}
                fill
                sizes="(max-width: 1024px) 100vw, 1440px"
                priority
                className="object-contain object-center"
              />
            </div>
          )}

          {/* Title and rating on the left, the bonus figure and the CTA on the
              right: the two things a visitor came for, both above the fold on a
              desktop. Stacks in source order on a phone, where "what is it"
              still reads before "claim it". */}
          {/* CLAIM FIRST, straight under the artwork, then the title and the
              rating, then the amount — the same order on a phone and on a
              desktop (reordered 2026-12-16). The header used to be a row from
              lg, title left and amount + button right, which left the button
              three blocks below the artwork on a phone. `items-stretch` below
              sm keeps the full-width button a phone wants; from sm each child
              takes its own width. */}
          <header className="flex flex-col items-stretch gap-5 sm:items-start">
            {/* An EXPIRED offer keeps its page — the URL stays valid and the
                terms stay readable — but it must never be presented as
                claimable. The CTA is replaced with a plain statement rather
                than removed silently, so a visitor who followed an old link
                understands why there is nothing to press. */}
            {offer.terms?.expired ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
                {copy?.expired_note ?? (
                  <>
                    This offer ended
                    {offer.terms.expires_at ? (
                      <> on <time dateTime={offer.terms.expires_at}>{offer.terms.expires_at}</time></>
                    ) : null}
                    . It is no longer available to claim.
                  </>
                )}{' '}
                <Link href="/special-offers" className="underline underline-offset-4">
                  {copy?.expired_link ?? 'See current offers'}
                </Link>
              </p>
            ) : (
              // Claim shows whenever the offer HAS a link, whatever bonus type it is filed
              // under. It used to be the Special Offers type alone, which meant a Free
              // Spins or Cashback bonus with a perfectly good link rendered no way to
              // take it.
              claimable && offer.affiliate_url && (
                <a href={offer.affiliate_url} target="_blank" rel="nofollow sponsored noopener" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-8 py-3.5 font-semibold text-white hover:bg-indigo-700 transition-colors">
                  {copy?.claim_cta ?? COPY.specialOffers.claim}
                </a>
              )
            )}
            {/* An offer with NO affiliate link renders nothing above by default —
                the page simply has no button. The note appears only once an editor
                writes one, so wiring this field cannot put a sentence on a page
                that never had it. */}
            {!offer.terms?.expired && !offer.affiliate_url && copy?.no_link_note && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">{copy.no_link_note}</p>
            )}

            <div>
              <h1 className="text-3xl font-bold text-zinc-900 lg:text-4xl">{offer.title}</h1>
              <p className="mt-1 text-amber-500" aria-label={`Rated ${offer.rating} out of 5`}>{'★'.repeat(offer.rating)}{'☆'.repeat(5 - offer.rating)}</p>
            </div>

            {offer.bonuses && <p className="rounded-xl bg-indigo-50 px-4 py-3 text-lg font-semibold text-indigo-800">{offer.bonuses}</p>}
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_26rem]">
            {/* The rail: terms and the operator link. FIRST IN SOURCE so the
                wagering requirement is read before the sales copy on a phone;
                `lg:order-2` moves it beside the description on a desktop. */}
            {(offer.terms || offer.casino) && (
              <aside className="lg:order-2 lg:sticky lg:top-24 lg:self-start [&>section]:mt-0 lg:[&_dl]:grid-cols-2">
                {offer.terms && <BonusTerms terms={offer.terms} copy={copy} />}

                {offer.casino && (
                  <div className={`rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-500 ${offer.terms ? 'mt-4' : ''}`}>
                    <p>
                      {copy?.hero_offer_by ?? 'Offer by'} <Link href={`/casinos/${offer.casino.slug}`} className="font-semibold text-indigo-600 hover:underline">{offer.casino.name}</Link>
                    </p>
                    <Link href={`/casinos/${offer.casino.slug}`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-indigo-700 underline underline-offset-4 hover:text-indigo-800">
                      {copy?.review_link ?? 'Read the full review'} →
                    </Link>
                  </div>
                )}
              </aside>
            )}

            {offer.description && (
              <div className="min-w-0 lg:order-1">
                {/* This page has never printed a heading over the write-up, so
                    one appears only if an editor asks for it. Wiring the field
                    must not put a heading on a page that never had one. */}
                {copy?.about_heading && (
                  <h2 className="mb-3 text-2xl font-bold text-zinc-900">{copy.about_heading}</h2>
                )}
                <div className="prose prose-zinc max-w-none lg:prose-lg" dangerouslySetInnerHTML={{ __html: offer.description }} />
              </div>
            )}
          </div>

          {/* The closing 18+ line. Same bargain as the heading above: this page
              ships none of its own, so the sentence appears only once an editor
              writes one. ONE key for the whole line — see OfferPageCopy. */}
          {copy?.footer_note && (
            <p className="mt-12 text-xs leading-relaxed text-zinc-500">{copy.footer_note}</p>
          )}
        </div>
      </main>
    </>
  )
}
