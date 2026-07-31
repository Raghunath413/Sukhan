"use client";

import React from "react";

export default function CardPreview({
  poem,
  cardRef,
  activeTheme,
  customBg,
  bgZoom,       
  bgBlur,       
  bgBrightness, 
  overlayOpacity,
  frameStyle,
  fontSize,
  lineHeight,
  fontFamily,   
  textAlign,
  fontColor,
  derivedFontColor,
  glowColor,
  isGlassActive,
  overlayTexture,
  letterSpacing
}: any) {
  return (
    <div
      ref={cardRef}
      style={{
        ...(customBg
          ? {
              backgroundImage: `url(${customBg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              // Applying the filters and zoom here
              filter: `brightness(${bgBrightness})`, 
            }
          : activeTheme.style),
        color: fontColor || derivedFontColor,
        fontFamily: fontFamily, // Apply the selected font
      }}
      className={`w-[500px] h-auto h-[500px] p-12 flex flex-col relative overflow-hidden transition-all duration-700 shadow-2xl
        ${
          textAlign === "center"
            ? "items-center justify-center text-center"
            : textAlign === "left"
            ? "items-start justify-center text-left"
            : "items-end justify-center text-right"
        }
        ${!customBg ? activeTheme.bg : "bg-black"}`}
    >
      {/* Background Image Layer (Separated for Zoom/Blur effects) */}
      {customBg && (
        <div 
          className="absolute inset-0 transition-transform duration-500"
          style={{
            backgroundImage: `url(${customBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            transform: `scale(${bgZoom})`,
            filter: `blur(${bgBlur}px) brightness(${bgBrightness})`,
          }}
        />
      )}

      {/* Overlay Dimmer */}
      {customBg && (
        <div
          className="absolute inset-0 bg-black pointer-events-none"
          style={{ opacity: overlayOpacity }}
        />
      )}

      {/* Frame */}
      {frameStyle !== "none" && (
        <div
          className={`absolute inset-8 border-2 z-10 ${
            frameStyle === "classic" ? "rounded-none" : "rounded-[2rem]"
          }`}
          style={{
            borderColor: fontColor
              ? `${fontColor}30`
              : `${activeTheme.glow || "#fff"}20`,
          }}
        />
      )}

      {/* Content Container */}
      <div
        className={`relative z-20 transition-all w-full ${
          isGlassActive && customBg
            ? "p-8 backdrop-blur-md bg-white/5 rounded-3xl border border-white/10 shadow-xl"
            : ""
        }`}
      >
        <p
          className="italic whitespace-pre-line"
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: lineHeight,
            letterSpacing: `${letterSpacing}px`,
            textShadow: glowColor
              ? `0 0 15px ${glowColor}80`
              : "none",
          }}
        >
          {poem.content}
        </p>

        <div className="mt-8">
          <p className="text-xs uppercase opacity-70 tracking-widest">
            — {poem.poet}
          </p>
        </div>
      </div>

      {/* Texture Layer */}
      {overlayTexture === "grain" && (
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none z-30" />
      )}

      <div className="absolute bottom-6 right-8 text-[10px] opacity-40 z-30 font-mono">
        sukhan-psi.vercel.app
      </div>
    </div>
  );
}