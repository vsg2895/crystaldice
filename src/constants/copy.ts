/**
 * All user-facing and SEO-facing wording for this site.
 *
 * The KEY STRUCTURE is identical across idevaffiliation, winpalack and
 * roulettingo — same groups, same keys, same order — so the three apps stay
 * interchangeable and a component written for one works on all of them.
 *
 * The WORDS are deliberately unique to this site. That is not decoration: the
 * three brands are separate domains serving the same catalogue, and if they
 * shipped the same titles, descriptions and headings, Google would treat them as
 * duplicate content and suppress all but one. Every string that reaches a
 * <title>, a meta description, an <h1>/<h2> or a JSON-LD field must therefore
 * read differently here than on the sibling sites.
 *
 * idevaffiliation's angle: the independent analyst — we test operators
 * end-to-end and publish what happened.
 */
export const COPY = {
  // SEO identity. These three reach the <title>, the meta description and the
  // keywords tag on EVERY page that does not set its own — which is most of
  // them — so they are the strings most likely to be read as duplicate content
  // if a sibling domain ships the same words. Kept here, beside the rest of this
  // site's wording, rather than inline in layout.tsx where they drifted into
  // being byte-identical with roulettingo.
  site: {
    titleTail: 'Independent Online Casino Reviews & Bonus Terms',
    description:
      'is an independent review desk: we open accounts, test the operators end to end and publish exactly what happened, bonus terms included.',
    keywords: [
      'independent casino reviews',
      'casino bonus terms explained',
      'tested casino payouts',
      'online casino comparison',
      'casino wagering requirements',
    ],
  },
  nav: {
    casinos: 'Casinos',
    // The page lists every visible bonus, flat and ungrouped, so the menu
    // says what is behind it. winpalack keeps "Special Offers": its page is
    // the grouped bonus-area view and is a different thing.
    specialOffers: 'Bonuses',
    categories: 'Categories',
    // First row inside the header and footer dropdowns: the parent's own page.
    allCasinos: 'All Casinos',
    allOffers: 'All Offers',
  },
  home: {
    bonus: 'Bonuses',
    seeMore: 'See more',
    seeAllBonuses: 'See All Bonuses',
    /**
     * The VISIBLE heading over the bonus-type row.
     *
     * The row used to carry no heading at all — the chips were taken to
     * speak for themselves. They do not: arriving mid-page at a band of
     * unlabelled buttons between the hero and the casino list, there is
     * nothing saying what the set IS, and nothing a screen reader can
     * announce for the landmark beyond a generic label nobody wrote for
     * this page.
     *
     * Worded differently on every domain, like every other <h2> here:
     * eleven sites serve one catalogue, and a shared heading is
     * duplicate content.
     */
    bonusTypesTitle: 'Bonus Types',
    heroEyebrow: 'Independent Casino Analysis',
    // Split in two so the JSX keeps its gradient <span> while the words change.
    heroHeadline: 'Every casino we rate,',
    heroHighlight: 'tested end to end',
    heroSubtitle:
      'We open the account, claim the bonus and request a withdrawal ourselves — then publish exactly what happened.',
    topCasinosTitle: 'Highest-Rated Casinos',
    topCasinosSubtitle: 'Ranked by our review scores. Narrow them down by category.',
    featuredCasinos: 'Browse Reviews',
    specialOffers: 'See Bonus Offers',
    viewAll: 'See All',
    // Leads the home <title>; the year and brand are appended in page.tsx.
    homeTitle: 'Independent Casino Reviews',
    faqTitle: 'Questions We Get Asked',
    metaDescription:
      'Independent reviews of the online casinos worth your time — payout speed, bonus terms and support tested one operator at a time.',
  },
  casinos: {
    pageTitle: 'Casinos We Opened Accounts With',
    pageDescription:
      'In-depth reviews of licensed online casinos, scored on payout speed, bonus terms and the quality of their support.',
    // Meta-description fallback for a casino review page. Casino records are
    // GLOBAL master data shared by every site, so without a per-site line here
    // all four domains would ship the identical description for the same casino.
    // Short per-site tail appended to an ADMIN-ENTERED casino meta description.
    // Casino records are shared by every site, so without this the same
    // description would ship on all four domains the moment the field is filled.
    // Appended to og:title / twitter:title on a casino review. The casino's
    // own meta_title is shared master data, so without this every domain
    // shipped an IDENTICAL share-card title for the same casino.
    // H2 over the offers block on a casino page. The literal 'Special Offers'
    // was hardcoded in the component on all six sites — an identical H2 on
    // every review page in the network.
    offersHeading: 'Current Offers',
    // Tail of the summary-panel H2: `{casino.name} tested at a glance`.
    glanceHeadingTail: 'tested at a glance',
    reviewTitleTail: 'Tested End To End',
    reviewSignature: 'Independently reviewed and rated.',
    reviewSummary: 'an independent review of payout speed, bonus terms and support, tested end to end.',
    visitCasino: 'Visit Casino',
    readReview: 'Read Full Review',
    rating: 'Review Score',
    noResults: 'Nothing matches those filters yet — try widening them.',
  },
  /**
   * The page behind one bonus type (/bonuses/[slug]).
   *
   * `metaSuffix` is appended to the type's name when the admin wrote no
   * description, so the meta line is still specific to the page rather than
   * boilerplate shared by eight of them.
   */
  bonusCategory: {
    metaSuffix: 'every bonus of this kind currently listed here, with the terms that apply.',
    countOne: 'bonus',
    countMany: 'bonuses',
  },

  specialOffers: {
    pageTitle: 'Casino Bonus Offers',
    pageDescription:
      'Welcome bonuses and free-spin deals with the wagering requirements spelled out before you claim anything.',
    // Appended to an offer's (shared) bonus text so the four sites do not ship
    // an identical meta description for the same offer.
    offerMetaSuffix: 'Wagering terms checked and spelled out in full before you claim anything.',
    claim: 'Claim Offer',
    noResults: 'No offers are running right now.',
  },
  categories: {
    pageTitle: 'Casino Categories',
    pageDescription:
      'Find casinos by what actually matters to you — fast withdrawals, live dealer tables, low wagering and more.',
    // Meta-description tail for a single category page. Category records are
    // shared master data, so this is what keeps the four sites distinct there.
    categoryMetaSuffix: 'ranked by our review scores, with payout speed and bonus terms compared side by side.',
    noResults: 'No categories yet.',
  },
  newsletter: {
    title: 'Get New Reviews First',
    subtitle: 'One email when we publish a review or find a bonus worth claiming.',
    placeholder: 'Email for new reviews',
    // The field's ACCESSIBLE NAME, separate from the placeholder above. A
    // placeholder is NOT a label: it disappears on the first keystroke, so
    // this is the only name the field has once somebody starts typing — and
    // it should name the field, not do the selling the placeholder does.
    emailLabel: 'Email address',
    button: 'Subscribe',
    // The spam line is NOT optional wording. This is a double opt-in list: an
    // unconfirmed subscriber never receives anything again, and the verify mail
    // is the single most likely message to be filtered — new sender, one link,
    // no history. Telling people where to look is the difference between a
    // signup and a dead row.
    success:
      'Thanks! Check your inbox to verify your email and activate your subscription. '
      + 'If it is not there, look in your spam or junk folder.',
    // Used when the admin panel has this site's newsletter sending switched off.
    // The address is still recorded — it just promises nothing that will not
    // arrive, and does not claim the subscription is active either.
    successNoEmail: "Thanks — you're on the list. We'll be in touch when we start sending.",
    error: 'Something went wrong. Please try again.',
  },
  footer: {
    // Short brand blurb in the footer, above the legal links.
    //
    // KEEP THIS UNDER ~72 CHARACTERS. The footer's brand column is
    // (1152 - 32 padding - 40 gap) / 2 = 540px at the sm: breakpoint where the
    // grid becomes two columns, and the text renders at 14px — about 77
    // characters to a line. Anything longer wraps to a second line, which is
    // what this wording was trimmed to fix. It still wraps on a phone, where a
    // single column is ~340px; that is unavoidable for any real sentence and is
    // the correct behaviour there.
    tagline:
      'An independent review desk. We test operators end to end — 18+.',
    // Registered postal address, shown beside the copyright line. A physical
    // address in the footer is what mailbox providers and the gambling
    // affiliate compliance checks both look for, and it must match the address
    // used in the email templates.
    postalAddress: '221B Baker Street, London NW1 6XE, United Kingdom',
    disclaimer:
      'Gambling carries real financial risk and is strictly for adults aged 18 and over. Play only what you can afford to lose.',
  },
  errors: {
    notFound: 'That page is not here. It may have moved or been retired.',
    apiError: 'Failed to load content. Please try again later.',
  },
  reviews: {
    heading: 'Player Reviews',
    empty: 'No reviews yet \u2014 be the first to share your experience.',
    formTitle: 'Write A Review',
    formIntro: 'Your review appears on this page as soon as you post it.',
    nameLabel: 'Your name',
    emailLabel: 'Email (optional, never published)',
    ratingLabel: 'Rating',
    titleLabel: 'Headline (optional)',
    bodyLabel: 'Your review',
    namePlaceholder: 'First name or nickname',
    emailPlaceholder: 'you@example.com',
    titlePlaceholder: 'Sum your stay up in a line',
    bodyPlaceholder: 'What was your experience \u2014 payouts, support, verification?',
    submit: 'Submit Review',
    // Two outcomes, because the site can run pre- or post-moderation
    // (Sites -> Publish reviews immediately). The API reports which one
    // applied; promising the wrong one is a promise the page then breaks.
    success: 'Thanks \u2014 your review is now live. Scroll up to see it.',
    successPending: 'Thanks \u2014 your review has been submitted and will appear once approved.',
    error: 'That did not send. Please check the form and try again.',
    ratingSummary: (avg: number, total: number) =>
      `${avg.toFixed(1)} out of 5 from ${total} ${total === 1 ? 'review' : 'reviews'}`,
  },
  // Labels on the phone-only hide / show toggle above each chip list.
  collapse: {
    casinoCategories: 'Casino categories',
    bonusTypes: 'Bonus types',
  },
} as const
