"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  CoverPage, AboutPage, ServicesPage, WhyPage, ProcessPage, ProductPage,
  PRODUCT_DETAILS, ClientIntroPage, ClientGridPage, ContactPage,
} from "@/components/BrochurePages";
import clients from "@/data/clients.json";

const Flipbook = dynamic(() => import("@/components/Flipbook"), { ssr: false });
const portraitMedia = "(max-width: 700px), (max-width: 900px) and (orientation: portrait)";

function getSpreadStart(page: number) {
  return page === 0 || page % 2 === 1 ? page : page - 1;
}

export default function Home() {
  const [currentPage, setCurrentPage] = useState(0);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [readingMode, setReadingMode] = useState(false);
  const [portraitLayout, setPortraitLayout] = useState(false);

  useEffect(() => {
    setFullscreenSupported(Boolean(document.fullscreenEnabled));
    const onFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const onHash = () => {
      const match = window.location.hash.match(/^#page-(\d+)$/);
      if (match) setCurrentPage(Math.max(0, Math.min(pages.length - 1, Number(match[1]) - 1)));
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia(portraitMedia);
    const updatePortraitLayout = () => setPortraitLayout(media.matches);
    updatePortraitLayout();
    media.addEventListener("change", updatePortraitLayout);
    return () => media.removeEventListener("change", updatePortraitLayout);
  }, []);

  const { pages, navigation } = useMemo(() => {
    const categories = [...new Set(clients.map((client) => client.category))];
    let nextClientPage = 12;
    const clientEntries = categories.flatMap((category) => {
      const categoryClients = clients.filter((client) => client.category === category)
        .sort((a, b) => Number(!a.logo) - Number(!b.logo));
      const chunks = Array.from({ length: Math.ceil(categoryClients.length / 8) }, (_, index) =>
        categoryClients.slice(index * 8, (index + 1) * 8),
      );
      return chunks.map((records, index) => {
        const pageNumber = nextClientPage++;
        const heading = index === 0 ? category : `${category} (continued)`;
        const title = chunks.length > 1 ? `${category} (${index + 1})` : category;
        return {
          page: pageNumber - 1,
          title,
          content: <ClientGridPage key={`${category}-${index}`} category={heading} clients={records} page={pageNumber} />,
        };
      });
    });
    const contactPage = nextClientPage;
    const pageList = [
      <CoverPage key="cover" />,
      <AboutPage key="about" />,
      <ServicesPage key="services" />,
      <WhyPage key="why" />,
      <ProcessPage key="process" />,
      ...PRODUCT_DETAILS.map((product, index) => <ProductPage key={product.id} product={product} page={6 + index} />),
      <ClientIntroPage key="client-intro" page={11} />,
      ...clientEntries.map(({ content }) => content),
      <ContactPage key="contact" page={contactPage} />,
    ];
    return {
      pages: pageList,
      navigation: [
        {
          title: "Company",
          pages: [
            { page: 0, title: "Cover" },
            { page: 1, title: "About ATPL" },
            { page: 2, title: "Services" },
            { page: 3, title: "Why ATPL" },
            { page: 4, title: "Our installation process" },
          ],
        },
        {
          title: "Products",
          pages: PRODUCT_DETAILS.map((product, index) => ({ page: 5 + index, title: product.title })),
        },
        {
          title: "Clients",
          pages: [
            { page: 10, title: "Trusted across industries" },
            ...clientEntries.map(({ page, title }) => ({ page, title })),
          ],
        },
        {
          title: "Get in touch",
          pages: [{ page: pageList.length - 1, title: "Contact" }],
        },
      ],
    };
  }, []);

  const singlePageMode = readingMode || portraitLayout;
  const visibleFirstPage = singlePageMode ? currentPage : getSpreadStart(currentPage);
  const visibleLastPage = singlePageMode || currentPage === 0
    ? visibleFirstPage
    : Math.min(visibleFirstPage + 1, pages.length - 1);

  async function toggleFullscreen() {
    const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
    const element = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
    try {
      if (!document.fullscreenElement) {
        if (element.requestFullscreen) await element.requestFullscreen();
        else await element.webkitRequestFullscreen?.();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        await doc.webkitExitFullscreen?.();
      }
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
  }

  function goTo(page: number) {
    const targetPage = Math.max(0, Math.min(pages.length - 1, page));
    setCurrentPage(targetPage);
  }

  function turnPage(direction: -1 | 1) {
    if (singlePageMode) {
      goTo(currentPage + direction);
      return;
    }

    const spreadStart = getSpreadStart(currentPage);
    const targetPage = direction > 0
      ? spreadStart === 0 ? 1 : spreadStart + 2
      : Math.max(0, spreadStart - 2);
    goTo(targetPage);
  }

  function handleFlipbookPageChange(page: number) {
    const reportedPage = Math.max(0, Math.min(pages.length - 1, page));
    const sameSpread = singlePageMode
      ? currentPage === reportedPage
      : getSpreadStart(currentPage) === getSpreadStart(reportedPage);
    if (!sameSpread) setCurrentPage(reportedPage);
  }

  useEffect(() => {
    if (readingMode) {
      const hash = `#page-${currentPage + 1}`;
      if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
      document.getElementById(`reading-page-${currentPage + 1}`)?.scrollIntoView({ block: "start" });
    }
  }, [readingMode, currentPage]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") turnPage(1);
      if (event.key === "ArrowLeft") turnPage(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentPage, singlePageMode]);

  useEffect(() => {
    document.getElementById(`navigation-page-${currentPage + 1}`)?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [currentPage, mobileMenuOpen]);

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="ATPL home"><img src="/atpl-logo.png" alt="ATPL" className="brand-logo" draggable="false" /></a>
        <div className="top-actions">
          <a className="website-link" href="https://www.airtrendz.co.in/" target="_blank" rel="noreferrer">
            <span>Official website</span><svg aria-hidden="true" viewBox="0 0 20 20" width="14" height="14"><path d="M7 5h8v8M15 5l-9 9" /></svg>
          </a>
          <div className="mobile-view-toggle" role="group" aria-label="View mode">
            <button type="button" aria-pressed={!readingMode} onClick={() => setReadingMode(false)}>Flipbook</button>
            <button type="button" aria-pressed={readingMode} onClick={() => setReadingMode(true)}>Reading</button>
          </div>
          <button className="mobile-menu-button" type="button" aria-expanded={mobileMenuOpen} aria-controls="section-menu" onClick={() => setMobileMenuOpen((value) => !value)}>
            {mobileMenuOpen ? "Close" : "Menu"}
          </button>
          {fullscreenSupported && (
            <button className="fullscreen-button" type="button" onClick={toggleFullscreen} aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}>
              <svg className="fullscreen-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /></svg>
              <span>{isFullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
            </button>
          )}
        </div>
      </header>

      <section className="book-stage" aria-label="ATPL digital company profile">
        <div className={`book-ui${readingMode ? " book-ui-reading" : ""}`}>
          {readingMode ? (
            <div className="reading-view" aria-label="Brochure reading view">
              {pages.map((content, index) => <div className="reading-page" id={`reading-page-${index + 1}`} key={`reading-${index}`}>{content}</div>)}
            </div>
          ) : (
            <Flipbook currentPage={currentPage} onPageChange={handleFlipbookPageChange}>{pages}</Flipbook>
          )}
          <div className="page-controls" aria-label="Page controls">
            <button type="button" aria-label="Previous page" onClick={() => turnPage(-1)} disabled={visibleFirstPage === 0}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <span>{visibleFirstPage + 1}{visibleLastPage > visibleFirstPage ? `–${visibleLastPage + 1}` : ""} / {pages.length}</span>
            <button type="button" aria-label="Next page" onClick={() => turnPage(1)} disabled={visibleLastPage === pages.length - 1}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
          </div>
        </div>
      </section>

      <nav id="section-menu" className={`section-menu${mobileMenuOpen ? " menu-open" : ""}`} aria-label="Brochure pages">
        {navigation.map((group) => (
          <div className="navigation-group" key={group.title}>
            <h2>{group.title}</h2>
            <div className="navigation-group-pages">
              {group.pages.map(({ page, title }) => (
                <button
                  id={`navigation-page-${page + 1}`}
                  key={page}
                  type="button"
                  className={page === currentPage ? "active" : ""}
                  aria-current={page === currentPage ? "page" : undefined}
                  onClick={() => goTo(page)}
                >
                  <span className="navigation-page-number">{String(page + 1).padStart(2, "0")}</span>
                  <span className="navigation-page-title">{title}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <footer className="footer"><span>Air Trendz Private Limited</span><span>Interactive 3D flipbook · {pages.length} pages</span></footer>
    </main>
  );
}
