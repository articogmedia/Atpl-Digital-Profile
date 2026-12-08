"use client";

import Image from "next/image";

export type ClientRecord = {
  name: string;
  location: string;
  category: string;
  logo: string | null;
};

export function PageFooter({ page }: { page: number }) {
  return (
    <footer data-page-footer>
      <span className="footer-label">ATPL · Air Trendz Private Limited</span>
      <span className="footer-page-number">{String(page).padStart(2, "0")}</span>
    </footer>
  );
}

export function CoverPage() {
  return (
    <article className="brochure-page cover-page" data-page-number={1}>
      <div className="page-canvas">
        <div className="page-inner cover-page-inner">
          <div className="cover-logo">
            <Image src="/brochure-assets/embedded-01.webp" alt="ATPL" width={380} height={190} loading="eager" priority />
          </div>
          <h1>Engineering <u>Advanced HVAC</u> Solutions for Modern Infrastructure</h1>
          <p className="tagline">Turnkey VRF, Chiller, Ductable &amp; Ventilation Systems</p>
          <p className="cover-subtitle">Designed for energy efficiency, compliance and lifecycle ROI</p>
          <Image className="cover-photo" src="/brochure-assets/embedded-02.webp" alt="Air conditioning cassette in a modern interior" width={760} height={525} loading="eager" priority />
          <p className="since">Trusted HVAC services since 2009</p>
          <p className="cover-web">atplhvac.com · Pan India</p>
        </div>
        <PageFooter page={1} />
      </div>
    </article>
  );
}

export function AboutPage() {
  return (
    <article className="brochure-page about-page" data-page-number={2}>
      <div className="page-canvas">
        <div className="page-inner about-page-inner">
          <div className="page-heading"><em>About ATPL</em><h2>Delivering trusted HVAC services since 2009</h2></div>
          <p>ATPL is a leading HVAC company specialising in commercial air conditioning sales, service, repair, installation and maintenance. Established in 2009 and led by HVAC expert M. Chakrapani with 25+ years of industry expertise, we provide scalable, high-performance systems for offices, hospitals, hotels, industries and premium residences.</p>
          <p>With branches across Hyderabad, Vijayawada, Visakhapatnam and Tirupati, and experience across all major HVAC brands, we ensure factory-standard execution and warranty-safe service.</p>
          <div className="stats">
            <div><b>2009</b>Established</div>
            <div><b>25+</b>Years expertise</div>
            <div><b>4</b>Branch cities</div>
          </div>
          <h4>Brands we install &amp; service</h4>
          <p className="brands">Daikin · Carrier · Mitsubishi · Blue Star · Voltas · Hitachi</p>
        </div>
        <PageFooter page={2} />
      </div>
    </article>
  );
}

export function ServicesPage() {
  const services = [
    ["HVAC System Design & Drafting", "Accurate load assessments, duct routing and airflow simulation for right-sized system design."],
    ["Sales & Installation", "Authorised partner for multiple global brands, covering VRF, ductable, split, AHUs and ventilation units."],
    ["Repairs & Breakdown Services", "On-call repair for Split ACs, VRFs, Chillers and Ductable units, using genuine OEM spares."],
    ["Preventive Maintenance (AMC)", "Annual contracts for cleaning, refrigerant checks and inspections to reduce downtime and extend system life."],
    ["Quality & Safety Policy", "ISO and ASHRAE-compliant execution with zero-compromise safety protocols."],
  ];
  return (
    <article className="brochure-page services-page" data-page-number={3}>
      <div className="page-canvas">
        <div className="page-inner services-page-inner">
          <div className="page-heading"><em>Our services</em><h2>End-to-end HVAC services</h2></div>
          {services.map(([title, copy], index) => (
            <div className="service-row" key={title}><span>{index + 1}</span><div><b>{title}</b><p>{copy}</p></div></div>
          ))}
        </div>
        <PageFooter page={3} />
      </div>
    </article>
  );
}

export function WhyPage() {
  const reasons = [
    ["Expertise & Quality", "Extensive experience across a wide range of AC systems, with proven products from leading brands."],
    ["Comprehensive Services", "End-to-end installation, maintenance, repairs and replacements by skilled technicians."],
    ["Prompt & Reliable", "Efficient service with minimal downtime and a focus on customer satisfaction."],
    ["Energy Efficiency", "Solutions that cut running costs and environmental impact without compromising cooling."],
    ["Local Presence, Pan-India Reach", "Branches in Hyderabad, Vijayawada, Visakhapatnam and Tirupati, with service tailored to local climate."],
  ];
  return (
    <article className="brochure-page why-page" data-page-number={4}>
      <div className="page-canvas">
        <div className="page-inner why-page-inner">
          <div className="page-heading"><em>Why ATPL</em><h2>Built on expertise and reliability</h2></div>
          {reasons.map(([title, copy], index) => (
            <div className="service-row compact" key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><b>{title}</b><p>{copy}</p></div></div>
          ))}
        </div>
        <PageFooter page={4} />
      </div>
    </article>
  );
}

export function ProcessPage() {
  const steps = [
    ["Consultation", "A detailed discussion of your cooling needs and preferences."],
    ["Site Assessment", "A thorough assessment of the space to determine the most suitable solution."],
    ["Recommendation", "The best system for your requirements and budget."],
    ["Installation", "Precise, quality workmanship by skilled technicians, within agreed timelines."],
    ["Testing & Commissioning", "Rigorous testing to verify functionality and performance, with operating guidance and maintenance tips after handover."],
  ];
  return (
    <article className="brochure-page process-page" data-page-number={5}>
      <div className="page-canvas">
        <div className="page-inner process-page-inner">
          <div className="page-heading"><em>How we work</em><h2>Our installation process</h2></div>
          <div className="timeline">
            {steps.map(([title, copy], index) => (
              <div className="timeline-item" key={title}><span>{index + 1}</span><b>{title}</b><p>{copy}</p></div>
            ))}
          </div>
        </div>
        <PageFooter page={5} />
      </div>
    </article>
  );
}

type ProductFeatureProps = {
  title: string;
  subtitle: string;
  image: { src: string; alt: string; width: number; height: number };
  howItWorks: string[];
  capacity: string | null;
  idealFor: string;
  strengths: string[];
};

export type ProductDetails = ProductFeatureProps & {
  id: string;
};

export const PRODUCT_DETAILS: ProductDetails[] = [
  {
    id: "split-ac",
    title: "Split ACs",
    subtitle: "Reliable comfort for cabins, clinics & server rooms",
    image: { src: "/brochure-assets/products/split-ac.webp", alt: "Technicians installing an outdoor air conditioning unit", width: 2259, height: 1506 },
    howItWorks: [
      "The outdoor compressor and condenser connect to an indoor evaporator, blower and filter. Separation lowers indoor noise; inverter models adjust output to match room demand.",
    ],
    capacity: null,
    idealFor: "Offices, cabins, clinics, retail outlets and small server rooms.",
    strengths: [
      "Quiet indoor operation",
      "Energy efficiency",
      "Flexible installation",
      "Wide capacity range",
      "OEM-authorised warranty",
      "Long-term reliability",
      "Low capital cost",
    ],
  },
  {
    id: "one-way-cassette-ac",
    title: "One Way Cassette AC",
    subtitle: "World’s slimmest cassette with WindFree™ technology",
    image: { src: "/brochure-assets/products/one-way-cassette-ac.webp", alt: "Slim ceiling cassette air conditioning unit", width: 576, height: 576 },
    howItWorks: [
      "A slim 135 mm single-direction cassette fits shallow ceilings. WindFree™ micro-holes, inverter control, staged filtration and sensing deliver gentle, efficient cooling.",
    ],
    capacity: "Typically ~1–2 Ton (3.6–7.1 kW).",
    idealFor: "Cabins, hotel rooms, retail aisles, clinics, boutiques, small offices and server rooms.",
    strengths: [
      "Ultra-slim ~135 mm body",
      "WindFree™ “still air” draft-free cooling",
      "Inverter energy efficiency",
      "Pre + deodorising + fine-dust filtration",
      "Temperature & humidity sensing",
      "SmartThings app control",
      "Quiet operation",
      "Easy bottom-access service",
    ],
  },
  {
    id: "round-cassette-ac",
    title: "Round Cassette AC",
    subtitle: "True 360° even cooling",
    image: { src: "/brochure-assets/products/round-cassette-ac.webp", alt: "Circular ceiling cassette air conditioning unit", width: 304, height: 310 },
    howItWorks: [
      "A bladeless circular outlet delivers 360° ceiling-parallel airflow for even, draft-free comfort, with PM1.0 filtration and a circular LED remote.",
    ],
    capacity: "Typically ~2–4 Ton (7.1–14 kW).",
    idealFor: "Boardrooms, hotel lobbies, restaurants, showrooms, premium offices and large open rooms.",
    strengths: [
      "True 360° even cooling",
      "Bladeless, draft-free comfort",
      "~25% greater, farther air throw",
      "PM1.0 ultra-fine filtration",
      "Premium circular design",
      "Intuitive LED remote",
      "Inverter efficiency",
    ],
  },
  {
    id: "four-way-cassette-ac",
    title: "4-Way Cassette AC",
    subtitle: "Four-direction uniform cooling",
    image: { src: "/brochure-assets/products/four-way-cassette-ac.webp", alt: "Four-way ceiling cassette air conditioning unit", width: 336, height: 336 },
    howItWorks: [
      "A recessed cassette directs air through four adjustable perimeter louvers for uniform cooling, with optional occupancy sensing and air-purification features.",
    ],
    capacity: "Typically ~1–4 Ton, with Mini 4-Way models from ~0.6 Ton that fit a single 600×600 ceiling tile.",
    idealFor: "Offices, boardrooms, retail outlets, restaurants, hotel lobbies and institutional spaces.",
    strengths: [
      "Four-direction uniform cooling",
      "Independent louver control (32–65°)",
      "Waffle / Classic panel choice",
      "Optional motion-detection sensing",
      "Optional S-Plasma ion purification",
      "Dust-prevention panel",
      "Lightweight, easy install",
    ],
  },
  {
    id: "ductable-ac",
    title: "Ductable AC",
    subtitle: "Custom-built for pharma, cleanrooms & institutions",
    image: { src: "/brochure-assets/products/ductable-ac.webp", alt: "Concealed ductable air conditioning indoor unit", width: 576, height: 576 },
    howItWorks: [
      "A concealed indoor unit delivers conditioned air through ducts. Auto ESP matches airflow to each run; flexible intake, a condensate pump and three-way access ease service.",
    ],
    capacity: null,
    idealFor: "Banquet halls, showrooms, healthcare facilities, restaurants, open-plan offices and large institutional spaces.",
    strengths: [
      "Fully concealed, clean ceilings",
      "Slim-fit body for tight voids",
      "Auto ESP airflow optimisation",
      "Built-in condensate pump",
      "Rear / bottom intake flexibility",
      "3-way service access",
      "Single point of service",
      "Quiet operation",
    ],
  },
];

export function ProductPage({ product, page }: { product: ProductDetails; page: number }) {
  const { title, subtitle, image, howItWorks, capacity, idealFor, strengths } = product;
  return (
    <article className="brochure-page product-page" data-page-number={page}>
      <div className="page-canvas">
        <div className="page-inner product-page-inner">
          <div className="page-heading"><em>Product portfolio</em><h2>{title}</h2></div>
          <p className="product-subtitle">{subtitle}</p>
          <Image className="product-image" src={image.src} alt={image.alt} width={image.width} height={image.height} loading="eager" priority />
          <div className="product-details">
            <h3>How it works</h3>
            {howItWorks.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className={`product-specifications${capacity ? "" : " product-specifications-no-capacity"}`}>
            {capacity && <div><b>Capacity</b><p>{capacity}</p></div>}
            <div className={capacity ? "" : "ideal-for-full"}><b>Ideal for</b><p>{idealFor}</p></div>
          </div>
          <section className="product-strengths">
            <h3>Key Strengths</h3>
            <div className="chip-row">{strengths.map((strength) => <span key={strength}>{strength}</span>)}</div>
          </section>
        </div>
        <PageFooter page={page} />
      </div>
    </article>
  );
}

export function ClientIntroPage({ page }: { page: number }) {
  const sectors = [
    ["Healthcare & Hospitals", "Hospitals, fertility, dental and speciality clinics"],
    ["Pharmaceuticals", "Life sciences and pharma manufacturing"],
    ["Manufacturing & Factories", "Industrial, automotive and advanced manufacturing"],
    ["Corporate Offices", "Corporate campuses and co-working workplaces"],
    ["Education", "Universities, colleges and institutions"],
    ["Hospitality & Retail", "Hotels, showrooms and retail spaces"],
    ["Residential & Commercial Projects", "Premium residences and commercial developments"],
  ];
  return (
    <article className="brochure-page sector-page" data-page-number={page}>
      <div className="page-canvas">
        <div className="page-inner sector-page-inner">
          <div className="page-heading"><em>Client portfolio</em><h2>Trusted across industries</h2></div>
          <div className="sector-grid">
            {sectors.map(([title, copy]) => <div key={title}><h4>{title}</h4><p>{copy}</p></div>)}
          </div>
        </div>
        <PageFooter page={page} />
      </div>
    </article>
  );
}

export function ClientGridPage({ category, clients: categoryClients, page }: { category: string; clients: ClientRecord[]; page: number }) {
  return (
    <article className="brochure-page client-grid-page" data-page-number={page}>
      <div className="page-canvas">
        <div className="page-inner client-grid-inner">
          <div className="page-heading"><em>{category}</em><h2>Client references</h2></div>
          <div className="client-grid">
            {categoryClients.map((client) => (
              <div className="client-card" key={`${client.name}-${client.location}`}>
                {client.logo ? (
                  <>
                    <div className="client-logo">
                      <Image src={`/client-logos/${client.logo}`} alt={client.name} width={480} height={320} sizes="(max-width: 700px) 42vw, 220px" loading="eager" priority />
                    </div>
                    <div className="client-caption"><b>{client.name}</b><small>{client.location}</small></div>
                  </>
                ) : (
                  <div className="client-logo-text"><b>{client.name}</b><small>{client.location}</small></div>
                )}
              </div>
            ))}
          </div>
        </div>
        <PageFooter page={page} />
      </div>
    </article>
  );
}

export function ContactPage({ page }: { page: number }) {
  return (
    <article className="brochure-page contact-page" data-page-number={page}>
      <div className="page-canvas">
        <div className="page-inner contact-page-inner">
          <div className="contact-logo">
            <Image src="/brochure-assets/embedded-01.webp" alt="ATPL" width={380} height={190} loading="eager" priority />
          </div>
          <h1>Partner with <u>ATPL</u></h1>
          <p className="tagline">Looking for reliable HVAC sales, installation or commercial AC maintenance? ATPL has you covered.</p>
          <div className="contact-list">
            <p><b>Registered office</b>1st Floor, 7-1-277/366, Sanjeeva Reddy Nagar, B.K. Guda, Hyderabad, Telangana – 500038</p>
            <p><b>Phone</b>+91 95807 38738</p>
            <p><b>Email</b>Chakrapani@airtrendz.co.in</p>
            <p><b>Web</b>atplhvac.com · airtrendz.co.in</p>
            <p><b>Location</b>Hyderabad</p>
          </div>
          <p className="since">Trusted HVAC services since 2009</p>
        </div>
        <PageFooter page={page} />
      </div>
    </article>
  );
}
