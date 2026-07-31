"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import HTMLFlipBook from "react-pageflip";

import { useParams } from "next/navigation";

import Link from "next/link";

import { motion } from "framer-motion";

import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { fetchPoetById } from "@/services/poets.service";
import { fetchPoemsByPoet } from "@/services/poems.service";

import { transliterate } from "@/utils/transliterate";

/* =========================================================
   PAGE
========================================================= */

interface PageProps {
  children: React.ReactNode;
  number: number;
  dark?: boolean;
}

const Page = React.forwardRef<HTMLDivElement, PageProps>(
  ({ children, number, dark = false }, ref) => {
    return (
      <div
        ref={ref}
        className={`
          relative
          overflow-hidden
          shadow-2xl
          border border-black/10
          ${
            dark
              ? "bg-gradient-to-br from-[#0f172a] via-[#111827] to-black text-white"
              : "bg-gradient-to-br from-[#f8edd1] to-[#eadfbe] text-black"
          }
        `}
      >
        {/* PAPER TEXTURE */}
        {!dark && (
          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]" />
        )}

        {children}

        {/* PAGE NUMBER */}
        <div
          className={`
            absolute bottom-4 right-6 text-xs font-serif
            ${dark ? "text-white/40" : "text-black/40"}
          `}
        >
          {number}
        </div>
      </div>
    );
  }
);

Page.displayName = "Page";

/* =========================================================
   SPLIT LONG POEM INTO MULTIPLE PAGES
========================================================= */

const splitPoemIntoPages = (
  text: string,
  charsPerPage = 850
) => {
  if (!text) return [""];

  const lines = text.split("\n");

  const pages: string[] = [];

  let currentPage = "";

  for (const line of lines) {
    if (
      currentPage.length + line.length >
      charsPerPage
    ) {
      pages.push(currentPage);

      currentPage = line + "\n";
    } else {
      currentPage += line + "\n";
    }
  }

  if (currentPage.trim()) {
    pages.push(currentPage);
  }

  return pages;
};

/* =========================================================
   MAIN
========================================================= */

export default function DiwanBookPage() {
  const params = useParams();

  const poetId = params?.poetId as string;

  const bookRef = useRef<any>(null);

  const [poet, setPoet] = useState<any>(null);

  const [poems, setPoems] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [isMobile, setIsMobile] = useState(false);

  const [language, setLanguage] = useState<
    "hindi" | "roman" | "urdu"
  >("hindi");

  /* =========================================================
     RESPONSIVE
  ========================================================= */

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () =>
      window.removeEventListener(
        "resize",
        handleResize
      );
  }, []);

  /* =========================================================
     FETCH DATA
  ========================================================= */

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      const poetRes = await fetchPoetById(poetId);

      const poemsRes = await fetchPoemsByPoet(
        poetId,
        1
      );

      if (poetRes?.poet) {
        setPoet(poetRes.poet);
      }

      if (poemsRes?.poems) {
        setPoems(poemsRes.poems);
      }

      setLoading(false);
    };

    loadData();
  }, [poetId]);

  /* =========================================================
     LANGUAGE HELPER
  ========================================================= */

  const getPoemText = (poem: any) => {
    const hindiText = poem?.content?.hindi || "";

    if (language === "urdu") {
      return transliterate(hindiText, "urdu");
    }

    if (language === "roman") {
      return (
        poem?.content?.roman ||
        transliterate(hindiText, "roman")
      );
    }

    return hindiText;
  };

  const getTitle = (title: string) => {
    if (language === "urdu") {
      return transliterate(title, "urdu");
    }

    if (language === "roman") {
      return transliterate(title, "roman");
    }

    return title;
  };

  /* =========================================================
     BUILD ALL BOOK PAGES
  ========================================================= */

  const renderedPages = useMemo(() => {
    const pages: React.ReactNode[] = [];

    /* ===============================
       COVER PAGE
    =============================== */

    pages.push(
      <Page number={0} dark key="cover">

        <div className="absolute inset-0">
          <img
            src={poet?.image}
            className="w-full h-full object-cover opacity-25"
          />

          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        </div>

        <div className="relative z-10 h-full flex flex-col items-center justify-center p-10 text-center">

          <div className="w-52 h-52 rounded-full overflow-hidden border-4 border-emerald-500/30 shadow-2xl mb-10">

            <img
              src={poet?.image}
              className="w-full h-full object-cover"
            />

          </div>

          <p className="text4xl font-serif italic font-bold text-white mb-5">
            {poet?.name}
          </p>

          <p className="uppercase tracking-[0.4em] text-xs text-emerald-400 font-black mb-5">
            Literary Collection
          </p>

          <div className="w-32 h-[1px] bg-emerald-500/40 mb-8" />

          <p className="">
            {poet?.birthYear} —{" "}
            {poet?.deathYear || "Present"}
          </p>

        </div>

      </Page>
    );

    /* ===============================
       ABOUT PAGE
    =============================== */

    pages.push(
      <Page number={1} key="about">

        <div className="h-full p-12 flex flex-col">

          <h2 className="text-5xl font-serif italic mb-10">
            About The Poet
          </h2>

          <div className="flex-1 overflow-hidden">

            <p className="text-[20px] leading-[3rem] whitespace-pre-wrap font-serif text-black/80">
              {poet?.bio}
            </p>

          </div>

        </div>

      </Page>
    );

    /* ===============================
       DETAILS PAGE
    =============================== */

    pages.push(
      <Page number={2} key="details">

        <div className="h-full p-12 flex flex-col justify-center">

          <div className="space-y-12">

            <div>
              <p className="uppercase tracking-[0.3em] text-xs text-black/40 font-black mb-3">
                Era
              </p>

              <h2 className="text-5xl font-serif">
                {poet?.era}
              </h2>
            </div>

            <div>
              <p className="uppercase tracking-[0.3em] text-xs text-black/40 font-black mb-3">
                Country
              </p>

              <h2 className="text-5xl font-serif">
                {poet?.country}
              </h2>
            </div>

            <div>
              <p className="uppercase tracking-[0.3em] text-xs text-black/40 font-black mb-3">
                Life Span
              </p>

              <h2 className="text-5xl font-serif">
                {poet?.birthYear} —{" "}
                {poet?.deathYear || "Present"}
              </h2>
            </div>

          </div>

        </div>

      </Page>
    );

    /* ===============================
       POEMS
    =============================== */

    let pageNumber = 3;

    poems.forEach((poem: any, poemIndex: number) => {
      const content = getPoemText(poem);

      const splitPages = splitPoemIntoPages(
        content,
        850
      );

      splitPages.forEach(
        (pageContent: string, splitIndex: number) => {
          pages.push(
            <Page
              number={pageNumber++}
              key={`${poem._id}-${splitIndex}`}
            >

              <div className="h-full flex flex-col p-10">

                {/* TITLE */}
                <div className="mb-8">

                  <h2
                    className={`
                      text-5xl
                      font-serif
                      italic
                      mb-5
                      leading-tight
                      ${
                        language === "urdu"
                          ? "text-right"
                          : ""
                      }
                    `}
                    dir={
                      language === "urdu"
                        ? "rtl"
                        : "ltr"
                    }
                  >
                    {getTitle(poem.title)}
                  </h2>

                  <div className="w-24 h-[1px] bg-black/20" />

                </div>

                {/* CONTENT */}
                <div
                  className={`
                    flex-1
                    flex
                    ${
                      language === "urdu"
                        ? "justify-end"
                        : "justify-start"
                    }
                  `}
                >

                  <div
                    dir={
                      language === "urdu"
                        ? "rtl"
                        : "ltr"
                    }
                    className={`
                      whitespace-pre-wrap
                      leading-[3.3rem]
                      text-[24px]
                      tracking-wide
                      font-serif
                      text-black/80
                      w-full
                      ${
                        language === "urdu"
                          ? "text-right font-urdu"
                          : "text-left"
                      }
                    `}
                  >
                    {pageContent}
                  </div>

                </div>

                {/* FOOTER */}
                <div className="pt-5 border-t border-black/10 mt-5 flex items-center justify-between">

                  <div className="text-xs uppercase tracking-[0.3em] text-black/40 font-black">
                    {poemIndex + 1} / {poems.length}
                  </div>

                  <Link
                    href={`/poems/${poem._id}`}
                    className="text-xs uppercase tracking-[0.3em] text-emerald-700 font-black"
                  >
                    Open Full Poem
                  </Link>

                </div>

              </div>

            </Page>
          );
        }
      );
    });

    /* ===============================
       END PAGE
    =============================== */

    pages.push(
      <Page
        dark
        number={pageNumber + 1}
        key="end"
      >

        <div className="h-full flex flex-col items-center justify-center text-center p-10">

          <BookOpen
            size={60}
            className="text-emerald-400 mb-8"
          />

          <h2 className="text-5xl font-serif italic mb-6">
            End of Collection
          </h2>

          <p className="text-slate-400 text-xl leading-9 max-w-md">
            Words survive even when time fades.
          </p>

        </div>

      </Page>
    );

    return pages;
  }, [poems, poet, language]);

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading || !poet) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-[#020617] overflow-hidden relative">

      {/* BACKGROUND */}
      <div className="absolute top-[-200px] left-[-100px] w-[500px] h-[500px] bg-emerald-500/10 blur-[140px]" />

      <div className="absolute bottom-[-200px] right-[-100px] w-[500px] h-[500px] bg-cyan-500/10 blur-[140px]" />

      {/* =========================================
         NORMAL NAVBAR SPACE
      ========================================= */}

      <div className="h-24" />

      {/* =========================================
         TOP CONTROLS
      ========================================= */}

      <div className="relative z-50 px-6 mb-6">

        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* BACK */}
          <Link
            href={`/poets/${poetId}`}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition"
          >
            <ArrowLeft size={18} />

            <span className="text-sm font-semibold">
              Back
            </span>
          </Link>

          {/* LANGUAGE */}
          <div className="flex items-center gap-2">

            {["hindi", "roman", "urdu"].map(
              (lang) => (
                <button
                  key={lang}
                  onClick={() =>
                    setLanguage(lang as any)
                  }
                  className={`
                    px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition
                    ${
                      language === lang
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900 text-slate-400"
                    }
                  `}
                >
                  {lang}
                </button>
              )
            )}

          </div>

        </div>

      </div>

      {/* =========================================
         BOOK AREA
      ========================================= */}

      <div className="relative flex justify-center items-start px-4 pb-20">

        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
            y: 30,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          className="relative"
        >

          {/* BOOK SPINE */}
          {!isMobile && (
            <div className="absolute left-1/2 top-0 -translate-x-1/2 h-full w-12 bg-black/50 blur-md rounded-full z-30" />
          )}

          {/* BOOK */}
          <HTMLFlipBook
            ref={bookRef}
            startZIndex={0}
            width={550}
            height={780}
            minWidth={320}
            maxWidth={1600}
            minHeight={420}
            maxHeight={1400}
            size="stretch"
            drawShadow={true}
            flippingTime={1000}
            usePortrait={isMobile}
            startPage={0}
            autoSize={true}
            clickEventForward={true}
            useMouseEvents={true}
            swipeDistance={30}
            showPageCorners={true}
            mobileScrollSupport={true}
            disableFlipByClick={false}
            maxShadowOpacity={0.5}
            showCover={true}
            className="shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
            style={{
              filter:
                "drop-shadow(0 25px 60px rgba(0,0,0,0.8))",
            }}
          >

            {renderedPages}

          </HTMLFlipBook>

          {/* =========================================
             CONTROLS
          ========================================= */}

          <div className="flex items-center justify-center gap-5 mt-10">

            <button
              onClick={() =>
                bookRef.current
                  ?.pageFlip()
                  ?.flipPrev()
              }
              className="
                w-16 h-16 rounded-full
                bg-slate-900/80
                border border-slate-700
                flex items-center justify-center
                text-white
                hover:bg-emerald-500
                transition
              "
            >
              <ChevronLeft size={26} />
            </button>

            <button
              onClick={() =>
                bookRef.current
                  ?.pageFlip()
                  ?.flipNext()
              }
              className="
                w-16 h-16 rounded-full
                bg-slate-900/80
                border border-slate-700
                flex items-center justify-center
                text-white
                hover:bg-emerald-500
                transition
              "
            >
              <ChevronRight size={26} />
            </button>

          </div>

        </motion.div>

      </div>

    </div>
  );
}