"use client";

import dynamic from "next/dynamic";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";

const HTMLFlipBook = dynamic(() => import("react-pageflip").then((mod) => mod.default), { ssr: false });
const portraitMedia = "(max-width: 700px), (max-width: 900px) and (orientation: portrait)";

type FlipbookProps = {
  children: React.ReactNode[];
  currentPage: number;
  onPageChange: (page: number) => void;
};

const FlipPage = forwardRef<HTMLDivElement, React.PropsWithChildren>(({ children }, ref) => (
  <div ref={ref} className="flip-page">{children}</div>
));
FlipPage.displayName = "FlipPage";

type PageScaleStyle = React.CSSProperties & {
  "--page-scale": number;
};

export default function Flipbook({ children, currentPage, onPageChange }: FlipbookProps) {
  const bookRef = useRef<ComponentRef<typeof HTMLFlipBook>>(null);
  const pointerStart = useRef<{ pointerId: number; x: number; y: number; time: number } | null>(null);
  const [pageSize, setPageSize] = useState(520);
  const [portrait, setPortrait] = useState(() => typeof window !== "undefined" && matchMedia(portraitMedia).matches);
  const reduced = useMemo(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    let timer: number;
    const update = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const stage = document.querySelector<HTMLElement>(".book-stage");
        const bookUi = document.querySelector<HTMLElement>(".book-ui");
        if (!stage || !bookUi) return;
        const isPortrait = matchMedia(portraitMedia).matches;
        const stageStyle = getComputedStyle(stage);
        const stageHorizontalPadding = parseFloat(stageStyle.paddingLeft) + parseFloat(stageStyle.paddingRight);
        const stageVerticalPadding = parseFloat(stageStyle.paddingTop) + parseFloat(stageStyle.paddingBottom);
        const controlsHeight = document.querySelector<HTMLElement>(".page-controls")?.offsetHeight ?? 44;
        const controlsGap = parseFloat(getComputedStyle(bookUi).rowGap) || 16;
        const availableWidth = stage.clientWidth - stageHorizontalPadding;
        const availableHeight = stage.clientHeight - stageVerticalPadding - controlsHeight - controlsGap;
        const widthFromStage = isPortrait ? availableWidth : availableWidth / 2;
        const widthFromHeight = availableHeight * 520 / 720;
        setPageSize(Math.max(260, Math.min(520, widthFromStage, widthFromHeight)));
        setPortrait(isPortrait);
      }, 120);
    };
    update();
    const stage = document.querySelector(".book-stage");
    const observer = stage ? new ResizeObserver(update) : null;
    if (stage && observer) observer.observe(stage);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const hash = window.location.hash.match(/^#page-(\d+)$/);
    const page = hash ? Math.max(0, Math.min(children.length - 1, Number(hash[1]) - 1)) : 0;
    bookRef.current?.pageFlip()?.flip(page);
  }, [children.length]);

  useEffect(() => {
    const hash = `#page-${currentPage + 1}`;
    if (window.location.hash !== hash) window.history.replaceState(null, "", hash);
    bookRef.current?.pageFlip()?.flip(currentPage);
  }, [currentPage]);

  const pageHeight = pageSize * 720 / 520;
  const horizontalShift = portrait
    ? 0
    : currentPage === 0
      ? -pageSize / 2
      : children.length % 2 === 0 && currentPage === children.length - 1
        ? pageSize / 2
        : 0;
  const positionerStyle: PageScaleStyle = {
    width: pageSize * (portrait ? 1 : 2),
    height: pageHeight,
    transform: `translateX(${horizontalShift}px)`,
    "--page-scale": pageSize / 520,
  };
  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    if (event.target instanceof Element && event.target.closest("a, button")) return;
    pointerStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
    };
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    pointerStart.current = null;
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    if (event.target instanceof Element && event.target.closest("a, button")) return;
    if (performance.now() - start.time >= 250 || Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 10) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const leftThreshold = portrait ? bounds.left + bounds.width / 3 : bounds.left + bounds.width / 2;
    if (event.clientX < leftThreshold) bookRef.current?.pageFlip()?.flipPrev();
    else bookRef.current?.pageFlip()?.flipNext();
  }

  return (
    <div className="flipbook-positioner" style={positionerStyle} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
      <HTMLFlipBook
        key={`${portrait ? "portrait" : "landscape"}-${pageSize}`}
        ref={bookRef}
        className="atpl-flipbook"
        style={{ width: pageSize * (portrait ? 1 : 2), height: pageHeight }}
        startPage={currentPage}
        size="fixed"
        width={pageSize}
        height={pageHeight}
        minWidth={260}
        maxWidth={600}
        minHeight={360}
        maxHeight={830}
        drawShadow
        flippingTime={reduced ? 180 : 700}
        usePortrait={portrait}
        startZIndex={10}
        autoSize={false}
        maxShadowOpacity={0.3}
        showCover
        mobileScrollSupport={false}
        clickEventForward
        useMouseEvents
        swipeDistance={30}
        showPageCorners={false}
        disableFlipByClick={false}
        onFlip={(event) => onPageChange(event.data)}
      >
        {children.map((child, index) => <FlipPage key={index}>{child}</FlipPage>)}
      </HTMLFlipBook>
    </div>
  );
}
