import React from "react";
import { event } from "@/lib/event";

export function SmileyPair({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 186 102"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="52" cy="49" r="39" stroke="currentColor" strokeWidth="3.2" />
      <ellipse cx="42" cy="36" rx="3.2" ry="8.5" fill="currentColor" />
      <ellipse cx="62" cy="36" rx="3.2" ry="8.5" fill="currentColor" />
      <path
        d="M32 54 Q52 75 72 53"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle
        cx="131"
        cy="54"
        r="39"
        stroke="currentColor"
        strokeWidth="3.2"
        fill="none"
      />
      <ellipse cx="121" cy="41" rx="3.2" ry="8.5" fill="currentColor" />
      <ellipse cx="141" cy="41" rx="3.2" ry="8.5" fill="currentColor" />
      <path
        d="M111 63 Q131 44 151 64"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 860 325"
      role="img"
      aria-label="2pegdown"
    >
      {/* Row 1: 2 P E G */}
      <g fill="#0A0A0A">
        {/* 2: curved swirl cutout zine 2 */}
        <path
          fillRule="evenodd"
          d="M36 52 C36 20 68 8 108 10 C148 12 168 35 164 62 C160 88 128 102 98 118 L166 116 L160 146 L34 146 L38 118 C66 96 118 82 122 58 C124 44 112 37 96 37 C79 37 70 46 68 59 Z M90 46 A12 12 0 1 0 114 46 A12 12 0 1 0 90 46 Z"
        />

        {/* P: chunky stencil P with diagonal notch */}
        <path
          fillRule="evenodd"
          d="M192 14 L276 12 C308 12 325 32 322 61 C319 92 296 105 262 105 L234 105 L234 146 L188 146 L192 14 Z M234 40 L234 78 L262 78 C275 78 282 70 282 59 C282 47 274 40 260 40 Z"
        />
        <polygon points="186,74 238,62 238,71 186,83" fill="#E8A6F8" />

        {/* E: stepped pixel zine E */}
        <path d="M350 14 H472 V44 H392 V64 H452 V92 H392 V116 H474 V146 H350 V116 H364 V92 H346 V64 H364 V44 H350 Z" />
        <rect x="444" y="14" width="14" height="14" fill="#E8A6F8" />
        <rect x="350" y="128" width="16" height="18" fill="#0A0A0A" />

        {/* G: spiky rough-cut G */}
        <path
          fillRule="evenodd"
          d="M500 32 L542 12 L628 16 L640 48 L594 54 L590 42 L548 42 L540 114 L598 114 L598 92 L568 92 L568 68 L638 68 L634 136 L588 148 L516 144 L494 114 L500 32 Z"
        />
      </g>

      {/* Row 2: D O W N */}
      <g fill="#0A0A0A">
        {/* D: layered outline + solid inner core D */}
        <path
          fillRule="evenodd"
          d="M168 170 L246 172 C288 173 310 198 308 238 C306 278 282 302 242 302 L166 302 Z M194 196 L194 276 L238 276 C264 276 278 262 278 238 C278 214 265 196 240 196 Z"
        />
        <path d="M210 212 L238 212 C253 212 260 222 260 238 C260 254 252 262 236 262 L210 262 Z" />

        {/* O: spiral concentric ring O */}
        <path
          fillRule="evenodd"
          d="M402 168 C446 168 476 196 476 236 C476 276 446 306 402 306 C358 306 328 276 328 236 C328 196 358 168 402 168 Z M402 192 C376 192 356 211 356 236 C356 261 376 280 402 280 C428 280 448 261 448 236 C448 211 428 192 402 192 Z"
        />
        <path
          fillRule="evenodd"
          d="M402 206 C419 206 432 219 432 236 C432 253 419 266 402 266 C385 266 372 253 372 236 C372 219 385 206 402 206 Z M402 222 A14 14 0 1 0 402 250 A14 14 0 1 0 402 222 Z"
        />

        {/* W: jagged serrated punk W */}
        <polygon points="496,172 532,172 548,252 570,180 598,180 618,252 636,172 672,172 638,302 602,302 583,234 562,302 526,302" />
        <polygon points="512,216 530,210 520,234" fill="#E8A6F8" />

        {/* N: heavy diagonal slash N */}
        <path d="M694 172 H730 L776 244 V172 H812 V302 H778 L730 228 V302 H694 Z" />
        <polygon points="738,172 752,172 786,230 772,230" fill="#E8A6F8" />

        {/* Sparkle mark */}
        <path d="M834 156 L840 176 L858 170 L844 186 L860 198 L840 196 L836 216 L828 196 L808 202 L822 186 L808 172 L828 176 Z" />
      </g>
    </svg>
  );
}

export function ManifestoWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 380 156"
      role="img"
      aria-label="The Night"
    >
      <g fill="#FFFEFA">
        {/* T */}
        <path d="M12 12 H102 V38 H72 V74 H42 V38 H12 Z" />
        {/* H */}
        <path d="M116 12 H146 V34 H172 V12 H202 V74 H172 V54 H146 V74 H116 Z" />
        {/* E */}
        <path d="M218 12 H298 V30 H248 V36 H286 V52 H248 V56 H298 V74 H218 Z" />

        {/* Row 2: N I G H T */}
        <path d="M28 88 H56 L88 128 V88 H114 V148 H88 L54 108 V148 H28 Z" />
        <path d="M128 88 H156 V148 H128 Z" />
        <path
          fillRule="evenodd"
          d="M196 86 C218 86 232 96 234 108 L208 112 C207 106 202 103 196 103 C186 103 182 110 182 118 C182 127 187 132 197 132 C204 132 208 129 209 124 H196 V110 H236 V148 H214 L212 140 C206 147 198 150 188 150 C166 150 154 137 154 118 C154 98 169 86 196 86 Z"
        />
        <path d="M248 88 H274 V108 H298 V88 H324 V148 H298 V126 H274 V148 H248 Z" />
        <path d="M332 88 H376 V106 H364 V148 H344 V106 H332 Z" />
      </g>
    </svg>
  );
}

export function VibeBannerWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1160 150"
      role="img"
      aria-label="The Vibe"
      preserveAspectRatio="xMidYMid meet"
    >
      <g fill="#0A0A0A">
        {/* T */}
        <polygon points="10,16 140,10 136,44 90,44 90,136 52,136 56,44 10,48" />
        {/* H */}
        <path d="M154 14 H194 V56 H232 V14 H272 V136 H232 V90 H194 V136 H154 Z" />
        {/* E */}
        <path d="M292 14 H406 V42 H332 V60 H390 V88 H332 V108 H408 V136 H292 Z" />

        {/* V */}
        <polygon points="454,14 498,14 522,94 548,14 590,14 544,136 500,136" />
        {/* I (pixelated zine bar) */}
        <path d="M610 14 H672 V38 H656 V112 H672 V136 H610 V112 H626 V38 H610 Z" />
        {/* B */}
        <path
          fillRule="evenodd"
          d="M698 14 H782 C812 14 826 28 824 48 C822 62 812 70 798 73 C816 76 828 88 826 105 C824 126 806 136 776 136 H698 Z M738 38 V62 H772 C781 62 786 57 786 50 C786 43 781 38 772 38 Z M738 86 V112 H774 C784 112 790 107 790 99 C790 91 784 86 774 86 Z"
        />
        {/* E */}
        <path d="M846 14 H966 V42 H886 V60 H946 V88 H886 V108 H968 V136 H846 Z" />
        {/* Burst */}
        <path d="M1018 22 L1042 54 L1082 32 L1064 70 L1106 84 L1064 96 L1086 130 L1044 110 L1026 142 L1022 104 L984 116 L1010 82 L978 58 L1018 62 Z" />
      </g>
    </svg>
  );
}

export function AboutWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 340 120"
      role="img"
      aria-label="2PD"
    >
      <g fill="#FFFEFA">
        <path
          fillRule="evenodd"
          d="M14 42 C14 18 38 8 68 10 C98 12 114 30 110 52 C106 72 82 82 58 96 L112 94 L108 114 L12 114 L16 94 C38 78 76 66 78 48 C80 38 70 32 58 32 C46 32 39 38 38 48 Z"
        />
        <path
          fillRule="evenodd"
          d="M128 10 H188 C214 10 226 26 224 50 C222 72 204 82 178 82 H158 V114 H128 Z M158 32 V60 H180 C190 60 194 55 194 46 C194 37 190 32 180 32 Z"
        />
        <path
          fillRule="evenodd"
          d="M238 10 H288 C318 10 334 30 334 62 C334 94 316 114 286 114 H238 Z M268 34 V90 H286 C300 90 306 80 306 62 C306 44 300 34 286 34 Z"
        />
      </g>
    </svg>
  );
}

export function HowWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 410 110"
      role="img"
      aria-label="How It Works"
    >
      <g fill="#FFFEFA">
        <path d="M10 18 C10 8 24 4 46 4 C64 4 76 11 78 24 L54 27 C52 21 48 19 43 19 C38 19 34 21 34 25 C34 31 44 33 58 38 C76 44 82 52 82 65 C82 82 68 92 44 92 C20 92 8 81 6 65 L32 61 C34 69 39 73 46 73 C53 73 57 70 57 65 C57 59 48 56 36 52 C19 46 10 38 10 18 Z" />
        <path d="M90 6 H166 V28 H142 V90 H114 V28 H90 Z" />
        <path d="M178 6 H248 V26 H206 V38 H240 V58 H206 V70 H250 V90 H178 Z" />
        <path
          fillRule="evenodd"
          d="M262 6 H314 C336 6 348 18 346 38 C344 56 330 66 308 66 H290 V90 H262 Z M290 25 V47 H308 C316 47 320 43 320 36 C320 29 316 25 308 25 Z"
        />
        <path d="M354 18 C354 8 368 4 388 4 C402 4 408 12 410 24 L388 27 C386 21 383 19 378 19 C374 19 371 21 371 25 C371 31 380 33 392 38 C406 44 410 52 410 65 C410 82 398 92 378 92 C358 92 348 81 346 65 L370 61 C372 69 376 73 382 73 C388 73 391 70 391 65 C391 59 384 56 374 52 C360 46 354 38 354 18 Z" />
      </g>
    </svg>
  );
}

export function FaqWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 340 100"
      role="img"
      aria-label="FAQ"
    >
      <g fill="#0A0A0A">
        <path d="M18 12 H102 V34 H50 V48 H92 V68 H50 V92 H18 Z" />
        <path
          fillRule="evenodd"
          d="M138 12 H176 L210 92 H174 L168 74 H142 L136 92 H104 Z M147 54 H163 L155 30 Z"
        />
        <path
          fillRule="evenodd"
          d="M270 10 C306 10 328 28 328 52 C328 76 306 94 270 94 C234 94 214 76 214 52 C214 28 234 10 270 10 Z M270 32 C252 32 242 40 242 52 C242 64 252 72 270 72 C288 72 298 64 298 52 C298 40 288 32 270 32 Z"
        />
        <polygon points="282,66 322,86 308,100 268,80" />
      </g>
    </svg>
  );
}

export function PollWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 480 120"
      role="img"
      aria-label="Fit Poll"
    >
      <g fill="#FFFEFA">
        {/* F */}
        <path d="M8 14 H68 V34 H32 V52 H60 V72 H32 V106 H8 Z" />
        {/* I */}
        <path d="M78 14 H120 V32 H109 V88 H120 V106 H78 V88 H89 V32 H78 Z" />
        {/* T */}
        <path d="M130 14 H190 V34 H172 V106 H148 V34 H130 Z" />

        {/* P */}
        <path
          fillRule="evenodd"
          d="M224 14 H268 C286 14 296 26 294 46 C292 66 280 76 260 76 H246 V106 H224 Z M246 34 V56 H262 C270 56 274 52 274 45 C274 38 270 34 262 34 Z"
        />
        {/* O */}
        <path
          fillRule="evenodd"
          d="M332 12 C356 12 368 28 368 60 C368 92 356 108 332 108 C308 108 296 92 296 60 C296 28 308 12 332 12 Z M332 32 C321 32 316 42 316 60 C316 78 321 88 332 88 C343 88 348 78 348 60 C348 42 343 32 332 32 Z"
        />
        {/* L */}
        <path d="M378 14 H400 V86 H420 V106 H378 Z" />
        {/* L */}
        <path d="M428 14 H450 V86 H470 V106 H428 Z" />
      </g>
      <polygon points="205,74 211,86 223,82 214,92 221,104 209,97 201,108 202,94 191,92 202,86" fill="#9FF5F0" />
    </svg>
  );
}

export function FooterCroppedWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 175"
      role="img"
      aria-label="2pegdown"
      preserveAspectRatio="xMidYMin slice"
    >
      <g fill="#FFFEFA">
        {/* 2 */}
        <path d="M16 56 C16 24 46 12 80 14 C112 16 130 34 126 58 C122 80 96 92 70 108 H128 V142 H14 V112 C42 90 88 76 90 54 C92 42 82 36 68 36 C54 36 46 44 45 56 Z" />
        {/* P */}
        <path
          fillRule="evenodd"
          d="M148 16 H224 C252 16 268 34 266 60 C264 88 244 102 214 102 H188 V148 H148 Z M188 42 V76 H214 C224 76 230 70 230 59 C230 48 224 42 214 42 Z"
        />
        {/* E */}
        <path d="M286 16 H392 V44 H326 V64 H380 V90 H326 V114 H394 V148 H286 Z" />
        {/* G */}
        <path
          fillRule="evenodd"
          d="M472 14 C510 14 532 30 536 52 L494 58 C491 48 483 42 472 42 C456 42 448 56 448 80 C448 106 458 118 476 118 C488 118 496 112 498 102 H472 V76 H538 V148 H504 L500 132 C490 144 476 150 458 150 C422 150 406 126 406 82 C406 38 432 14 472 14 Z"
        />
        {/* D */}
        <path
          fillRule="evenodd"
          d="M558 16 H630 C670 16 694 40 694 82 C694 124 670 148 630 148 H558 Z M598 46 V118 H628 C646 118 656 106 656 82 C656 58 646 46 628 46 Z"
        />
        {/* O */}
        <path
          fillRule="evenodd"
          d="M776 14 C820 14 848 40 848 82 C848 124 820 150 776 150 C732 150 704 124 704 82 C704 40 732 14 776 14 Z M776 44 C754 44 742 58 742 82 C742 106 754 120 776 120 C798 120 810 106 810 82 C810 58 798 44 776 44 Z"
        />
        {/* W */}
        <polygon points="862,16 902,16 920,98 944,24 972,24 994,98 1012,16 1052,16 1016,148 978,148 958,78 936,148 898,148" />
        {/* N */}
        <path d="M1066 16 H1104 L1148 92 V16 H1186 V148 H1150 L1104 72 V148 H1066 Z" />
      </g>
    </svg>
  );
}

export function DetailCardArt({ variant }: { variant: "when" | "time" | "where" | "entry" }) {
  if (variant === "when") {
    return (
      <svg viewBox="0 0 220 220" aria-hidden="true" className="detail-svg">
        <rect width="220" height="220" fill="#E8A6F8" />
        <circle cx="176" cy="44" r="24" fill="#9FF5F0" stroke="#0A0A0A" strokeWidth="4" />
        <path
          d="M28 175 L28 60 L60 44 L80 44 L80 175 Z"
          fill="#0A0A0A"
        />
        <path
          fillRule="evenodd"
          d="M144 42 C176 42 196 64 196 104 C196 154 170 180 132 180 C106 180 92 164 90 144 L124 140 C126 148 131 152 139 152 C154 152 162 138 163 116 C155 124 144 128 132 128 C104 128 88 110 88 85 C88 58 110 42 144 42 Z M142 68 C129 68 121 75 121 86 C121 97 129 104 142 104 C155 104 162 97 162 86 C162 75 155 68 142 68 Z"
          fill="#0A0A0A"
        />
        <rect x="20" y="186" width="180" height="14" fill="#0A0A0A" />
      </svg>
    );
  }
  if (variant === "time") {
    return (
      <svg viewBox="0 0 220 220" aria-hidden="true" className="detail-svg">
        <rect width="220" height="220" fill="#9FF5F0" />
        <circle cx="110" cy="110" r="76" fill="#FFFEFA" stroke="#0A0A0A" strokeWidth="6" />
        <circle cx="110" cy="110" r="56" fill="none" stroke="#0A0A0A" strokeWidth="3" strokeDasharray="8 8" />
        <path d="M110 54 V110 L152 132" stroke="#0A0A0A" strokeWidth="10" strokeLinecap="square" fill="none" />
        <circle cx="110" cy="110" r="9" fill="#E8A6F8" stroke="#0A0A0A" strokeWidth="4" />
        <polygon points="22,22 52,22 32,48" fill="#0A0A0A" />
        <polygon points="198,198 168,198 188,172" fill="#0A0A0A" />
      </svg>
    );
  }
  if (variant === "where") {
    return (
      <svg viewBox="0 0 220 220" aria-hidden="true" className="detail-svg">
        <rect width="220" height="220" fill="#B5F57C" />
        <circle cx="110" cy="110" r="72" fill="none" stroke="#0A0A0A" strokeWidth="5" />
        <circle cx="110" cy="110" r="44" fill="none" stroke="#0A0A0A" strokeWidth="4" strokeDasharray="10 6" />
        <line x1="110" y1="18" x2="110" y2="202" stroke="#0A0A0A" strokeWidth="4" />
        <line x1="18" y1="110" x2="202" y2="110" stroke="#0A0A0A" strokeWidth="4" />
        <rect x="64" y="76" width="92" height="68" fill="#0A0A0A" transform="rotate(-6 110 110)" />
        <text
          x="110"
          y="124"
          textAnchor="middle"
          fill="#9FF5F0"
          fontWeight="900"
          fontSize="44"
          fontFamily="Arial Black, sans-serif"
        >
          ?
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true" className="detail-svg">
      <rect width="220" height="220" fill="#F7F5F0" />
      <rect x="24" y="48" width="172" height="124" fill="#E8A6F8" stroke="#0A0A0A" strokeWidth="6" transform="rotate(-4 110 110)" />
      <circle cx="24" cy="110" r="14" fill="#F7F5F0" stroke="#0A0A0A" strokeWidth="5" />
      <circle cx="196" cy="110" r="14" fill="#F7F5F0" stroke="#0A0A0A" strokeWidth="5" />
      <text
        x="110"
        y="122"
        textAnchor="middle"
        fill="#0A0A0A"
        fontWeight="900"
        fontSize="44"
        fontFamily="Arial Black, sans-serif"
      >
        ₹{event.price}
      </text>
      <rect x="62" y="144" width="96" height="24" fill="#0A0A0A" />
      <text
        x="110"
        y="161"
        textAnchor="middle"
        fill="#9FF5F0"
        fontWeight="900"
        fontSize="12"
        fontFamily="Arial, sans-serif"
        letterSpacing="2"
      >
        18+ ONLY
      </text>
    </svg>
  );
}

export function StepCardArt({ step }: { step: 1 | 2 | 3 | 4 }) {
  if (step === 1) {
    return (
      <svg viewBox="0 0 280 160" aria-hidden="true" className="step-svg">
        <rect width="280" height="160" fill="#E8A6F8" />
        <rect x="26" y="24" width="228" height="112" fill="#FFFEFA" stroke="#0A0A0A" strokeWidth="4" />
        <rect x="44" y="44" width="120" height="14" fill="#0A0A0A" />
        <rect x="44" y="72" width="190" height="18" fill="#9FF5F0" stroke="#0A0A0A" strokeWidth="2.5" />
        <rect x="44" y="102" width="110" height="18" fill="#B5F57C" stroke="#0A0A0A" strokeWidth="2.5" />
        <circle cx="222" cy="110" r="18" fill="#0A0A0A" />
        <path d="M214 110 L220 116 L232 104" stroke="#9FF5F0" strokeWidth="4" fill="none" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg viewBox="0 0 280 160" aria-hidden="true" className="step-svg">
        <rect width="280" height="160" fill="#9FF5F0" />
        <path d="M36 32 H214 V108 H102 L62 134 V108 H36 Z" fill="#0A0A0A" />
        <rect x="58" y="54" width="134" height="12" fill="#B5F57C" />
        <rect x="58" y="76" width="92" height="12" fill="#E8A6F8" />
        <circle cx="226" cy="48" r="24" fill="#FFFEFA" stroke="#0A0A0A" strokeWidth="4" />
        <text x="226" y="55" textAnchor="middle" fill="#0A0A0A" fontWeight="900" fontSize="16" fontFamily="Arial Black, sans-serif">30m</text>
      </svg>
    );
  }
  if (step === 3) {
    return (
      <svg viewBox="0 0 280 160" aria-hidden="true" className="step-svg">
        <rect width="280" height="160" fill="#B5F57C" />
        <rect x="22" y="22" width="236" height="116" fill="#0A0A0A" />
        <circle cx="76" cy="80" r="32" fill="#E8A6F8" />
        <text x="76" y="92" textAnchor="middle" fill="#0A0A0A" fontWeight="900" fontSize="34" fontFamily="Arial Black, sans-serif">?</text>
        <text x="128" y="72" fill="#9FF5F0" fontWeight="900" fontSize="22" fontFamily="Arial Black, sans-serif">14 DEC</text>
        <text x="128" y="96" fill="#FFFEFA" fontWeight="700" fontSize="12" fontFamily="Arial, sans-serif" letterSpacing="1.5">HOOD REVEAL</text>
        <rect x="128" y="106" width="104" height="6" fill="#B5F57C" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 160" aria-hidden="true" className="step-svg">
      <rect width="280" height="160" fill="#F7F5F0" />
      <rect x="44" y="24" width="192" height="112" fill="#0A0A0A" transform="rotate(-2 140 80)" />
      <rect x="60" y="42" width="44" height="54" fill="#9FF5F0" />
      <circle cx="82" cy="62" r="10" fill="#0A0A0A" />
      <path d="M68 88 C68 78 96 78 96 88" fill="#0A0A0A" />
      <text x="118" y="68" fill="#E8A6F8" fontWeight="900" fontSize="26" fontFamily="Arial Black, sans-serif">18+ ID</text>
      <rect x="118" y="80" width="96" height="8" fill="#B5F57C" />
      <rect x="118" y="96" width="70" height="8" fill="#FFFEFA" />
    </svg>
  );
}
