export interface ServiceProof {
  figure: string;
  label: string;
  href: string;
}

export interface Service {
  no: string;
  name: string;
  group: number;
  line: string;
  win: string;
  detail: string[];
  proof?: ServiceProof;
  link?: { label: string; href: string };
}

export const CONTEXTUAL = "https://contextualdomain.com";

export const GROUPS = [
  {
    no: "I",
    title: "Diagnose",
    note: "Find what is holding the site back, before anything is rewritten.",
  },
  {
    no: "II",
    title: "Target",
    note: "Decide what the site should rank for, and in what language.",
  },
  {
    no: "III",
    title: "Write",
    note: "Make the page worth the click it is asking for.",
  },
  {
    no: "IV",
    title: "Reach",
    note: "Earn the signals that come from off the page.",
  },
];

export const SERVICES: Service[] = [
  {
    no: "01",
    name: "Site Audit",
    group: 0,
    line: "A full crawl of the site, set against how Google actually indexes it.",
    win: "A ranked list of what is costing you traffic — not a 200-page PDF nobody opens.",
    detail: [
      "Crawl and coverage: status codes, orphan pages, duplicate titles, thin templates, crawl waste.",
      "Search Console read page by page: what is excluded, and the reason behind each exclusion.",
      "A priority table with three columns — fix first, fix next, leave — and the traffic at stake in each.",
    ],
  },
  {
    no: "02",
    name: "Technical SEO",
    group: 0,
    line: "Rendering, speed, canonicals, redirects: everything Google must get through before it can rank a page.",
    win: "Pages Google can reach, render and trust — and fewer of them stuck at “discovered, currently not indexed”.",
    detail: [
      "Core Web Vitals measured in the field, then briefed to your developers with the exact elements to change.",
      "Canonicals, hreflang, sitemaps, pagination and JavaScript rendering, checked on a staging copy first.",
      "Redirect maps and a launch checklist for migrations, so the rankings survive the move.",
    ],
    proof: {
      figure: "60%",
      label: "better visit-to-order rate at T-Mobile after Core Web Vitals work cut LCP by 42%.",
      href: "https://web.dev/case-studies/t-mobile-case-study",
    },
  },
  {
    no: "03",
    name: "On Page SEO",
    group: 2,
    line: "Titles, headings, outlines, internal links, and the match between the page and the query.",
    win: "Each page says one thing clearly — and earns the click before anyone reads a word.",
    detail: [
      "Titles and descriptions written for the search result, not for the brand deck.",
      "One page per intent, with cannibalising pages merged, rewritten or redirected.",
      "An internal link plan: which page links to which, with what anchor text, and why.",
    ],
    proof: {
      figure: "26.1% vs 0.8%",
      label: "click-through rate at position one against position ten on Google desktop, 2025.",
      href: "https://digital.marketing/graphics/google-organic-ctr-by-position",
    },
  },
  {
    no: "04",
    name: "Off Page SEO",
    group: 3,
    line: "The signals other sites send about yours: links, mentions, reviews and citations.",
    win: "Authority Google can see, built from real publications in your niche rather than a bulk blast.",
    detail: [
      "Contextual guest posts and link insertions on live, checked publishers — you approve the page before anything is published.",
      "Anchor-text mix tracked so exact-match stays at a natural share, and every link re-checked every 30 days.",
      "Digital PR and press releases when there is real news worth placing.",
    ],
    proof: {
      figure: "0.33",
      label: "correlation between referring domains and rankings on local queries (Ahrefs, 1M SERPs).",
      href: "https://ahrefs.com/blog/links-matter-less-but-still-matter/",
    },
    link: { label: "Placements run through Contextual Domain", href: CONTEXTUAL },
  },
  {
    no: "05",
    name: "Keyword Research",
    group: 1,
    line: "Mapping the demand around your product by intent, volume and what a visit is actually worth.",
    win: "You know which queries pay and which only fill a blog — before a single page is written.",
    detail: [
      "Clusters grouped by intent — buy, compare, learn, find nearby — not by alphabet.",
      "An opportunity score for each cluster: traffic × commercial value × how winnable it is at your current authority.",
      "A search-result check: which queries now end in an AI summary, a map pack or a shopping row.",
    ],
  },
  {
    no: "06",
    name: "Semantic SEO",
    group: 1,
    line: "Entities, topics and the context that tell Google what your site is an authority on.",
    win: "A site Google understands as a source, so the tenth page ranks faster than the first one did.",
    detail: [
      "An entity map: the people, products, places and concepts a page must cover to be complete.",
      "Topic clusters with one pillar page and spokes that answer the follow-up question.",
      "Internal links by meaning, not by menu order.",
    ],
  },
  {
    no: "07",
    name: "Local SEO",
    group: 3,
    line: "The Google Business Profile, citations, location pages and reviews that decide the map pack.",
    win: "You show up when somebody nearby searches — and the profile does the selling before they call.",
    detail: [
      "Profile: the right primary category, every relevant secondary one, services, hours, photos and posts.",
      "A review flow that asks at the right moment, with replies that read like a person wrote them.",
      "One page per location and service, with consistent NAP details and LocalBusiness schema.",
    ],
    proof: {
      figure: "76%",
      label: "of people who search “near me” visit a business within a day (Google, via Backlinko).",
      href: "https://backlinko.com/local-seo-stats",
    },
  },
  {
    no: "08",
    name: "Content Creation",
    group: 2,
    line: "Writing that answers the query and moves the reader to enquire or buy.",
    win: "Pages people finish, trust and act on — not word counts published to fill a calendar.",
    detail: [
      "Briefs built from the top results and what they miss: the questions, objections and proof they leave out.",
      "First-hand detail — process, numbers, photographs — because readers and Google both reward it.",
      "Refresh cycles for pages that have slipped: sections rewritten, not padded.",
    ],
  },
  {
    no: "09",
    name: "SEO Tools",
    group: 0,
    line: "The stack that measures the work, and one readout that makes sense of it.",
    win: "One monthly page telling you what moved and why — instead of six logins and a spreadsheet.",
    detail: [
      "Search Console, GA4, a crawler, a link index and PageSpeed, all set up under your own accounts.",
      "Alerts for index drops, Core Web Vitals failures and lost rankings, so a problem is a day old, not a quarter.",
      "A monthly readout: what changed, what it was worth, and the next three moves.",
    ],
  },
  {
    no: "10",
    name: "Schema SEO",
    group: 1,
    line: "Structured data that tells Google what each page is, in the format it reads fastest.",
    win: "Rich results — stars, prices, breadcrumbs — in a result page that keeps getting smaller.",
    detail: [
      "Organization, LocalBusiness, Product and Offer, Article, Breadcrumb and Review markup wherever it is eligible.",
      "Validated in the Rich Results Test, then watched in the Enhancements report so it does not quietly break.",
      "The same markup is what lets an AI answer quote your price or rating with the source attached.",
    ],
    proof: {
      figure: "+25% / +82%",
      label: "click-through lift Google’s own case studies report for pages with rich results.",
      href: "https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data",
    },
  },
  {
    no: "11",
    name: "GEO SEO",
    group: 3,
    line: "Generative engine optimisation: being named, quoted and linked inside AI answers.",
    win: "Your brand appears when the answer is written for you, on a surface that is summarising instead of sending clicks.",
    detail: [
      "Entity clarity: one consistent description of the business everywhere it is mentioned.",
      "Quotable answers — short, sourced, well-structured passages an AI can lift with the source attached.",
      "Monitoring of AI Overviews, ChatGPT and Perplexity for your money queries, with the gaps filled by content and citations.",
    ],
    proof: {
      figure: "18% / 8%",
      label: "of Google searches returned an AI summary in 2025, and clicks fell from 15% to 8% on those pages (Pew).",
      href: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
    },
  },
];

export const SERVICE_NAMES = SERVICES.map((s) => s.name);
