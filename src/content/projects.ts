export type ProjectCategory = "main" | "practice" | "experiments";

export interface Project {
  /** URL slug: /projects/<slug> */
  slug: string;
  name: string;
  category: ProjectCategory;
  /** One line shown on the card. */
  oneLiner: string;
  /** When this was built, owner-supplied freeform text (e.g. "2024" or "Jan 2024"). */
  builtAt: string;
  /** Path under /public, e.g. "/projects/foo/cover.png". */
  cover: string;
  tech: string[];
  /** Omit if there's no live demo — the Demo button hides itself. */
  demoUrl?: string;
  /** Omit if the source isn't public — the Source button hides itself. */
  sourceUrl?: string;
  /** Detail page content. */
  problem: string;
  whatIBuilt: string;
  stack: string[];
  hardThing: string;
  /** Paths under /public. */
  screenshots: string[];
}

export const projects: Project[] = [
  {
    slug: "shopthumb",
    name: "ShopThumb",
    category: "main",
    oneLiner:
      "Search a product once and see the same item across stores with current prices, plus an outfit builder.",
    builtAt: "Ongoing",
    cover: "/projects/shopthumb/home.jpg",
    tech: [
      "Next.js",
      "Node.js",
      "MySQL",
      "Python",
      "Gemini API",
      "AWS EC2",
      "Cloudflare",
      "Chrome Extension",
    ],
    demoUrl: "https://shopthumb.com",
    problem:
      "Price-comparison tools make you leave the store and paste links first.",
    whatIBuilt:
      "A company product, not a side project \u2014 I'm a founding engineer at ShopThumb. I built the LLM-based product matching and clustering with Gemini, embedding-based FAQ retrieval, and the outfit builder and Chrome extension.",
    stack: [
      "Next.js",
      "Node.js",
      "Python microservices",
      "MySQL",
      "Gemini API",
      "AWS EC2",
      "Apache",
      "Cloudflare",
    ],
    // TODO_OWNER: condensed from your own description for readability —
    // confirm this still reads right, you flagged the original as a guess.
    hardThing:
      "Grouping the same product listed under different names, photos, and stores into one item was the core challenge. I iterated through color identification and image segmentation, sentence-transformer and Hugging Face embedding models, and custom rule-based matching on price, name, and brand, before generative models (Gemini, GPT, Claude) got the matching to about 90% accuracy \u2014 for example, correctly deciding when two differently-named listings are really the same product.",
    screenshots: [
      "/projects/shopthumb/home.jpg",
      "/projects/shopthumb/create-a-look.jpg",
    ],
  },
  {
    slug: "connectify",
    name: "Connectify",
    category: "main",
    oneLiner:
      "A music-based social platform that connects people through shared listening habits.",
    builtAt: "2025",
    cover: "/projects/connectify/dashboard.jpg",
    tech: ["MERN", "Spotify API", "AWS S3", "Socket.IO", "JWT", "Nodemailer"],
    problem:
      "Moving somewhere new \u2014 a school, college, or job \u2014 means not knowing who you'll meet or who's worth befriending. Music is something people already bond over, so Connectify matches people by shared Spotify listening habits (the name: \"Connect\" + \"Spotify\").",
    // TODO_OWNER: no demo/source link was given for this one — add one if it's live or public.
    whatIBuilt:
      "Spotify-driven music discovery, Google/Spotify OAuth and JWT auth, OTP-based password recovery, real-time chat, and secure media uploads.",
    stack: ["MERN", "Spotify API", "AWS S3", "Socket.IO", "JWT", "Nodemailer"],
    // Reassigned from a block of text that was mislabeled under Portfolio 2.0
    // in the owner's notes (it opens "When making Connectify..."). Condensed
    // for readability; confirm it reads right.
    hardThing:
      "This was my first Express.js backend, so early syntax errors were a real learning curve. Vercel doesn't support WebSockets, so I moved the real-time chat to Render instead. I also set up and learned AWS S3 storage and billing from scratch, and the Spotify integration kept returning blank data because its access tokens expire \u2014 reading the docs closely to understand refresh tokens, then debugging with logging, fixed it.",
    screenshots: [
      "/projects/connectify/dashboard.jpg",
      "/projects/connectify/login.jpg",
      "/projects/connectify/matches.jpg",
    ],
  },
  {
    slug: "ai-bhajan-player",
    name: "music-maala",
    category: "experiments",
    oneLiner:
      "A music app that uses AI to classify bhajans by raga and time of day and plays what suits the moment.",
    builtAt: "2026",
    cover: "/projects/ai-bhajan-player/landing.jpg",
    tech: ["Next.js", "LLM-based classification"],
    demoUrl: "https://music-maala.vercel.app/",
    problem:
      "Classifying and playlisting devotional bhajans by raga and time of day (the traditional eight pahars) so the right mood plays at the right moment.",
    whatIBuilt:
      "A Next.js music player with an embeddable playlist, grouped by raga and time-of-day category.",
    stack: ["Next.js", "LLM-based classification"],
    hardThing:
      "Sorting bhajans into the traditional eight time-of-day categories (pahars) turned out not to be reliably solvable: every attempt at AI-based classification gave inconsistent placements, and I concluded the devotional theme of most bhajans is genuinely timeless rather than tied to a specific hour, so the premise itself didn't hold up as cleanly as I expected.",
    screenshots: [
      "/projects/ai-bhajan-player/landing.jpg",
      "/projects/ai-bhajan-player/player.jpg",
    ],
  },
  {
    slug: "portfolio-2",
    name: "Portfolio 2.0",
    category: "practice",
    oneLiner: "A portfolio shaped like a Windows desktop.",
    builtAt: "2024",
    cover: "/projects/portfolio-2/cover.jpg",
    tech: ["React.js", "Node.js", "Express.js", "MongoDB"],
    demoUrl: "https://lakshyasharmaportfolio.vercel.app/",
    // TODO_OWNER: AGENTS.md names "Portfoliofrontend"/"portfoliobackend" as
    // the old repos this project references \u2014 presumably this project's
    // source. Confirm before I add sourceUrl, since I'm inferring, not told.
    problem:
      "Most portfolio sites were the same header-and-nav template. Portfolio 2.0 was about proving out my own front-to-back coding skills \u2014 built by hand, before the Claude/ChatGPT era \u2014 by making one that felt like an actual Windows desktop instead.",
    whatIBuilt: "A personal portfolio site styled as a Windows-like desktop.",
    stack: ["React.js", "Node.js", "Express.js", "MongoDB"],
    hardThing: "TODO_OWNER",
    screenshots: ["/projects/portfolio-2/cover.jpg"],
  },
  {
    slug: "smart-image-utility-system",
    name: "Smart Image Utility System",
    category: "practice",
    oneLiner:
      "A Python desktop GUI with four image utilities: duplicate deleter, text extractor, QR-code scanner, and compressor.",
    builtAt: "2023",
    cover: "/projects/smart-image-utility-system/cover.jpg",
    tech: ["Python", "Tkinter GUI", "Pillow", "OCR"],
    problem:
      "Recurring, annoying problems I kept running into myself \u2014 duplicate photos cluttering folders, scanning QR codes, compressing images \u2014 didn't have easy off-the-shelf tools for them at the time, so I built my own.",
    whatIBuilt:
      "Four standalone utilities in one Tkinter app: a duplicate-image finder/deleter, an OCR-based text extractor, a QR-code scanner, and an image compressor.",
    stack: ["Python", "Tkinter", "Pillow", "OCR"],
    hardThing:
      "Catching duplicates reliably: the deleter compares actual image content, not filenames, so two copies of the same photo saved under different names still get detected and one deleted.",
    // TODO_OWNER: the screenshot you shared shows "Source Code" and "Demo"
    // links but not the actual URLs — send those over and I'll wire them up.
    screenshots: ["/projects/smart-image-utility-system/cover.jpg"],
  },
  {
    slug: "uniqgrow",
    name: "UniqGrow",
    category: "practice",
    oneLiner:
      "A B2B sales product built from scratch at ERPDaddy and sold to 8\u201310 customers.",
    builtAt: "2025",
    cover: "/projects/uniqgrow/cover.jpg",
    tech: [
      "MERN",
      "Strapi",
      "REST APIs",
      "Facebook API",
      "Instagram API",
      "Google Sheets API",
    ],
    problem: "TODO_OWNER",
    whatIBuilt:
      "A company product at ERPDaddy that I coded end-to-end solo: secure REST APIs and MERN apps with React, MongoDB, and Strapi, integrating Facebook, Instagram, and Google Sheets.",
    stack: ["MERN", "Strapi", "REST APIs"],
    hardThing:
      "The Facebook/Instagram API integrations brought constant real-world edge cases, but the hardest part was the core business logic itself \u2014 a deeply nested, hard-coded set of conditional rules (lots of if/else branches and React's useEffect) that had to stay both logically correct and maintainable.",
    screenshots: ["/projects/uniqgrow/cover.jpg"],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getProjectsByCategory(category: ProjectCategory): Project[] {
  return projects.filter((p) => p.category === category);
}
