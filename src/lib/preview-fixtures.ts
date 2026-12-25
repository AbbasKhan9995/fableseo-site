export const brand = {
  name: "FableSEO",
  domain: "fableseo.com",
  previewNote:
    "Independent design preview for fableseo.com. Sample client names and figures are illustrative; live booking is not connected.",
};

export type ConceptLink = {
  index: string;
  slug: string;
  short: string;
  name: string;
  tagline: string;
  palette: [string, string, string];
};

export const concepts: ConceptLink[] = [
  {
    index: "01",
    slug: "/",
    short: "Orbit",
    name: "Orbit Stage",
    tagline: "A dark cinematic model where keyword clusters, crawl health and velocity orbit one ranking core.",
    palette: ["#07090F", "#EDF1F7", "#5DE2A6"],
  },
  {
    index: "02",
    slug: "/signal-atlas",
    short: "Atlas",
    name: "Signal Atlas",
    tagline: "A bright query terrain: demand height, competition slope and the shortest route to page one.",
    palette: ["#F2EDE1", "#151510", "#F2552C"],
  },
  {
    index: "03",
    slug: "/afterglow",
    short: "Afterglow",
    name: "Afterglow",
    tagline: "A warm editorial bloom that opens over twelve weeks, built for brands people remember.",
    palette: ["#120E11", "#F8EEE2", "#FFA07F"],
  },
];

export const orbit = {
  previewLabel: "Preview 01 / 03",
  ctaLabel: "Book a strategy call",
  ctaHref:
    "mailto:hello@fableseo.com?subject=Strategy%20call%20with%20FableSEO",
  footerTagline: "Search growth, told in plain English",
  footerNote:
    "Two brands at a time · No twelve-month lock-in · Every finding explained in a sentence you can repeat to your team.",
  navLinks: [
    { label: "Signals", href: "#signals" },
    { label: "Model", href: "#model" },
    { label: "Proof", href: "#proof" },
    { label: "FAQ", href: "#faq" },
  ],
  heroStats: [
    { value: "86%", label: "Average index coverage" },
    { value: "4.2 → 1.8", label: "Average position, priority clusters" },
    { value: "3.1×", label: "Content velocity after week six" },
  ],
  signals: [
    {
      id: "ranks" as const,
      tab: "Rank orbit",
      title: "Every cluster, visible in motion",
      metric: "4.2 → 1.8",
      metricLabel: "Average position across 18 priority clusters",
      body: "Single-keyword reports hide momentum. Orbit Stage tracks clusters as moving bodies, so you can see which topics are drawing together and which are drifting.",
      points: [
        "18 priority clusters in active orbit",
        "11 already inside the top ten",
        "Three new clusters enter the model every four weeks",
      ],
      chart: [42, 41, 39, 36, 33, 30, 27, 24, 22, 20, 19, 18, 18],
      chartLabel: "Average position by week",
    },
    {
      id: "crawl" as const,
      tab: "Crawl health",
      title: "A tightening index ring",
      metric: "86%",
      metricLabel: "Index coverage across commercial pages",
      body: "The ring tightens as crawl waste disappears. You see the technical floor before it becomes a content problem, not after.",
      points: [
        "Index coverage held above 84% from week two",
        "Canonical and pagination debt cleared in 11 days",
        "Zero commercial templates dropped from the index",
      ],
      chart: [61, 64, 68, 71, 74, 77, 79, 82, 84, 85, 86, 86, 87],
      chartLabel: "Index coverage by week",
    },
    {
      id: "velocity" as const,
      tab: "Content velocity",
      title: "Publishing as a visible trail",
      metric: "3.1×",
      metricLabel: "Useful pages shipped per sprint",
      body: "Velocity is not volume for its own sake. The trail shows the pages that made a cluster stronger and the ones we deliberately left alone.",
      points: [
        "From 4 useful pages a month to 12 by week six",
        "Every asset tied to a named cluster owner",
        "Refresh cadence set by decay signals, not guesswork",
      ],
      chart: [4, 4, 5, 6, 7, 8, 9, 10, 10, 11, 12, 12, 13],
      chartLabel: "Useful pages shipped per month",
    },
  ],
  modelStats: [
    { value: "11", label: "Clusters on page one" },
    { value: "+74%", label: "Non-brand clicks" },
    { value: "86%", label: "Index coverage" },
    { value: "3.1×", label: "Content velocity" },
  ],
  phases: [
    {
      weeks: "Weeks 01–02",
      title: "Instrument",
      body: "We connect crawl, rank, revenue and CRM data into one model, then remove the tracking noise that makes growth look random.",
      chips: ["Query census", "Tracking audit", "Cluster map"],
    },
    {
      weeks: "Weeks 03–06",
      title: "Build",
      body: "The first clusters go live with a clear internal-link path, a named owner and a measurement threshold for each page.",
      chips: ["Content briefs", "Internal links", "Technical fixes"],
    },
    {
      weeks: "Weeks 07–10",
      title: "Compound",
      body: "We double down on clusters that moved, refresh decayed assets and stop work that did not earn its keep.",
      chips: ["Cluster refresh", "Digital PR", "CRO tests"],
    },
    {
      weeks: "Weeks 11–12",
      title: "Prove",
      body: "The model becomes a forecast you can defend: what moved, what it cost and what the next twelve weeks should target.",
      chips: ["Board report", "Forecast", "Next sprint plan"],
    },
  ],
  caseStudy: {
    client: "Worked example",
    role: "Model output for a mid-size catalog",
    quote:
      "One orbit, then three clusters we are willing to defend. That is the whole first call.",
    person: "FableSEO",
    title: "How we start every engagement",
    metrics: [
      { value: "11 → 3", label: "Top-ten cluster positions" },
      { value: "+168%", label: "Non-brand impressions" },
      { value: "2.4×", label: "Demo requests from search" },
    ],
  },
  faqs: [
    {
      q: "Why show search data as a 3D model?",
      a: "Because position tables make isolated keywords look important. A model shows relationships: which clusters support each other, where crawl waste is hiding and whether publishing is compounding.",
    },
    {
      q: "Is the model the deliverable?",
      a: "No. The deliverable is a decision. The model is there so the team argues about the same map instead of five extracts from five tools.",
    },
    {
      q: "What data does FableSEO need to start?",
      a: "Read access to Search Console, analytics, your CMS and crawl logs. If CRM data exists, we connect it later so the model shows demand and revenue together.",
    },
    {
      q: "Can we run this with an in-house team?",
      a: "Yes. Many clients keep execution in-house. We provide the model, cluster plan, weekly priorities and the review ritual that keeps them honest.",
    },
  ],
};

export const atlas = {
  previewLabel: "Preview 02 / 03",
  ctaLabel: "Map my search terrain",
  navLinks: [
    { label: "Terrain", href: "#terrain" },
    { label: "Route", href: "#route" },
    { label: "Clusters", href: "#clusters" },
    { label: "FAQ", href: "#faq" },
  ],
  layers: [
    {
      id: "demand" as const,
      tab: "Demand",
      title: "Where the volume actually lives",
      metric: "48,210",
      metricLabel: "Monthly searches mapped in the sample market",
      body: "Head terms are only the visible tip. The terrain surfaces the long-tail demand that already has buying intent behind it.",
      readouts: [
        { label: "Clusters mapped", value: "126" },
        { label: "Buying-intent queries", value: "18,430" },
        { label: "Peak demand ridge", value: "AI search" },
      ],
    },
    {
      id: "competition" as const,
      tab: "Competition",
      title: "Who holds each hill",
      metric: "62%",
      metricLabel: "Of mapped clusters have a weak incumbent",
      body: "We score incumbents on freshness, depth, brand demand and link quality, then mark the slopes that are steeper than they look.",
      readouts: [
        { label: "Weak incumbents", value: "78 of 126" },
        { label: "Avg. incumbent age", value: "3.4 years" },
        { label: "Protected strongholds", value: "9" },
      ],
    },
    {
      id: "probability" as const,
      tab: "Win probability",
      title: "Where you have an unfair edge",
      metric: "9",
      metricLabel: "Clusters in striking range for the sample site",
      body: "This is the only layer that matters for planning: where your product, expertise and authority give you a route competitors cannot copy quickly.",
      readouts: [
        { label: "Striking-range clusters", value: "9" },
        { label: "Existing authority edge", value: "4 clusters" },
        { label: "Content gap only", value: "5 clusters" },
      ],
    },
  ],
  routes: [
    {
      cluster: "AI search visibility",
      intent: "Comparison",
      difficulty: "Medium",
      target: "Top 5 for 9 queries",
    },
    {
      cluster: "Pricing & packaging",
      intent: "Commercial",
      difficulty: "Low",
      target: "Own 12 long-tail queries",
    },
    {
      cluster: "Local service pages",
      intent: "Transactional",
      difficulty: "Medium",
      target: "First page in 4 cities",
    },
    {
      cluster: "Founder-led editorial",
      intent: "Authority",
      difficulty: "Low",
      target: "31 AI citations",
    },
  ],
  darkStats: [
    { value: "48,210", label: "Queries mapped" },
    { value: "14", label: "Clusters in striking range" },
    { value: "11", label: "Weeks to first-page movement" },
    { value: "3", label: "Pages shipped per week" },
  ],
  days: [
    {
      day: "Day 01–03",
      title: "Crawl and count",
      body: "We crawl the site, pull every query with impressions and map the demand surface before anyone talks about tactics.",
    },
    {
      day: "Day 04–07",
      title: "Cluster and score",
      body: "Queries become clusters. Each one gets demand, competition and win-probability scores your team can challenge.",
    },
    {
      day: "Day 08–10",
      title: "Draw the route",
      body: "We pick the three moves with the shortest distance to page one and put owners and dates against them.",
    },
    {
      day: "Day 11–14",
      title: "First pages live",
      body: "The first briefs ship, internal links are fixed and the terrain model becomes the weekly review artefact.",
    },
  ],
  faqs: [
    {
      q: "Is this just keyword research with a new visual?",
      a: "No. The terrain is a planning model: it forces demand, competition and your right to win into the same conversation before budgets are spent.",
    },
    {
      q: "What happens after the map is ready?",
      a: "We agree the route, ship in weekly sprints and update the terrain as rankings move. The map is never a one-off deck.",
    },
    {
      q: "Can you work with our existing content team?",
      a: "Yes. We can run strategy and briefs while your team keeps publishing, or bring a dedicated pod for execution.",
    },
    {
      q: "How do you handle markets with little search volume?",
      a: "We model adjacent problems, community language and AI-answer visibility, then test demand with content before committing to a full cluster.",
    },
  ],
};

export const afterglow = {
  previewLabel: "Preview 03 / 03",
  ctaLabel: "Start a conversation",
  navLinks: [
    { label: "Philosophy", href: "#philosophy" },
    { label: "Bloom", href: "#bloom" },
    { label: "Work", href: "#work" },
    { label: "FAQ", href: "#faq" },
  ],
  phases: [
    { id: "roots", week: 2, label: "Roots", title: "Weeks 01–03", body: "We fix the substrate: crawl, schema, tracking and the story your best pages already tell." },
    { id: "stems", week: 5, label: "Stems", title: "Weeks 04–06", body: "The first editorial and product pages go live, connected by a deliberate internal path." },
    { id: "buds", week: 8, label: "Buds", title: "Weeks 07–09", body: "Clusters strengthen each other. AI answers and discovery surfaces start citing the brand." },
    { id: "bloom", week: 12, label: "Bloom", title: "Weeks 10–12", body: "Non-brand demand compounds. The model shows which stories earned the attention and what to protect." },
  ],
  principles: [
    {
      index: "01",
      title: "Be chosen, not just found",
      body: "Rankings are a side effect of being worth choosing. We start from the story your best customers already repeat, then build search around it.",
    },
    {
      index: "02",
      title: "One story, many doors",
      body: "A cluster is not a list of keywords. It is one argument told through product pages, comparison pages, proof and answers people actually reuse.",
    },
    {
      index: "03",
      title: "Proof over promises",
      body: "Every sprint has a visible result: a citation, a position, a demo request. If it cannot be shown, it does not go in the report.",
    },
  ],
  quote: {
    client: "Maren & Co.",
    role: "Sample engagement snapshot",
    text: "FableSEO turned our expertise into a shape people could recognise. The AI answers stopped paraphrasing competitors and started paraphrasing us.",
    person: "Iris Maren",
    title: "Founder, Maren & Co.",
    metrics: [
      { value: "31", label: "AI answer citations" },
      { value: "+74%", label: "Non-brand sessions" },
      { value: "+18%", label: "Average order value" },
    ],
  },
  engagements: [
    {
      title: "Authority bloom sprint",
      duration: "12 weeks",
      body: "One offer, one story, one measurable search presence. Best for teams preparing a launch or repositioning.",
      includes: ["Cluster strategy", "Editorial system", "AI visibility model", "Weekly review"],
    },
    {
      title: "Embedded content partner",
      duration: "Monthly",
      body: "We run the cluster plan with your writers and designers, from brief to publication to refresh decisions.",
      includes: ["Weekly briefs", "Cluster refreshes", "Digital PR angles", "Quarterly forecast"],
    },
  ],
  faqs: [
    {
      q: "Do you only work with design-led brands?",
      a: "Mostly. The bloom model works when the brand has a genuine point of view worth recognising, not just a product feed to optimise.",
    },
    {
      q: "How do you measure authority?",
      a: "A mix of share of voice, AI-answer citations, non-brand demand and the quality of pages that convert. No single vanity number.",
    },
    {
      q: "Is this a replacement for performance SEO?",
      a: "No. It sits on top of it. Technical and commercial pages still get fixed first; the bloom is what makes them resilient.",
    },
    {
      q: "What does the first month look like?",
      a: "Foundation work, three proof pages and the first cluster. By week four you should be able to point to something real that changed.",
    },
  ],
};
