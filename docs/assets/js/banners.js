export const CARD_BANNERS = {
      policy: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-pol" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0A2244"/>
              <stop offset="100%" stop-color="#1A4B8C"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-pol)"/>
          <g stroke="#60A5FA" stroke-width="0.7" fill="none" opacity="0.35">
            <circle cx="275" cy="55" r="46"/>
            <ellipse cx="275" cy="55" rx="22" ry="46"/>
            <ellipse cx="275" cy="55" rx="46" ry="18"/>
            <line x1="229" y1="55" x2="321" y2="55"/>
            <line x1="275" y1="9" x2="275" y2="101"/>
          </g>
          <g fill="#93C5FD" opacity="0.8">
            <circle cx="255" cy="36" r="2.2"/>
            <circle cx="294" cy="48" r="2.5"/>
            <circle cx="268" cy="74" r="2"/>
          </g>
          <path d="M0 90 Q 90 68, 185 82 T 360 66" fill="none" stroke="#38BDF8" stroke-width="1" opacity="0.35"/>
        </svg>`,
      standards: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-std" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0B254B"/>
              <stop offset="100%" stop-color="#1E54A3"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-std)"/>
          <g stroke="#93C5FD" stroke-width="0.7" fill="none" opacity="0.3">
            <rect x="215" y="16" width="110" height="78" rx="4" stroke-dasharray="3 3"/>
            <circle cx="270" cy="55" r="28"/>
            <line x1="205" y1="55" x2="335" y2="55"/>
            <line x1="270" y1="8" x2="270" y2="102"/>
          </g>
          <g stroke="#60A5FA" stroke-width="1.2" fill="none" opacity="0.65">
            <path d="M242 75 L270 28 L298 75"/>
            <line x1="252" y1="58" x2="288" y2="58"/>
          </g>
          <path d="M20 88 H175 M20 76 H125 M20 64 H90" stroke="#93C5FD" stroke-width="0.9" opacity="0.25"/>
        </svg>`,
      papers: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-pap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0D2246"/>
              <stop offset="100%" stop-color="#1D5BFF"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-pap)"/>
          <g stroke="#BAE6FD" stroke-width="0.8" opacity="0.4">
            <line x1="210" y1="32" x2="262" y2="56"/>
            <line x1="262" y1="56" x2="318" y2="28"/>
            <line x1="262" y1="56" x2="306" y2="82"/>
            <line x1="210" y1="32" x2="232" y2="80"/>
            <line x1="232" y1="80" x2="306" y2="82"/>
            <line x1="168" y1="62" x2="210" y2="32"/>
          </g>
          <g fill="#E0F2FE" opacity="0.85">
            <circle cx="210" cy="32" r="3.5"/>
            <circle cx="262" cy="56" r="5"/>
            <circle cx="318" cy="28" r="3"/>
            <circle cx="306" cy="82" r="3.5"/>
            <circle cx="232" cy="80" r="2.8"/>
            <circle cx="168" cy="62" r="2.5"/>
          </g>
        </svg>`,
      solutions: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-sol" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#081E3D"/>
              <stop offset="100%" stop-color="#0369A1"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-sol)"/>
          <g stroke="#7DD3FC" stroke-width="0.9" fill="none" opacity="0.35">
            <line x1="220" y1="55" x2="336" y2="55"/>
            <line x1="278" y1="12" x2="278" y2="98"/>
            <rect x="220" y="12" width="116" height="86" rx="4"/>
          </g>
          <path d="M278 24 L306 36 V58 C306 74 292 85 278 90 C264 85 250 74 250 58 V36 Z" fill="#38BDF8" fill-opacity="0.16" stroke="#7DD3FC" stroke-width="1.2"/>
          <circle cx="294" cy="34" r="2.5" fill="#E0F2FE"/>
          <circle cx="316" cy="26" r="2" fill="#BAE6FD"/>
        </svg>`,
      opensource: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-os" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0A1E3F"/>
              <stop offset="100%" stop-color="#1E40AF"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-os)"/>
          <g stroke="#93C5FD" stroke-width="1.4" fill="none" opacity="0.55">
            <path d="M190 34 H325"/>
            <path d="M222 34 C236 34, 240 72, 260 72 H325"/>
            <path d="M262 34 C274 34, 280 54, 296 54 H325"/>
          </g>
          <g fill="#E0F2FE">
            <circle cx="190" cy="34" r="3.5"/>
            <circle cx="222" cy="34" r="3.5"/>
            <circle cx="262" cy="34" r="3.5"/>
            <circle cx="260" cy="72" r="3.5"/>
            <circle cx="296" cy="54" r="3.5"/>
            <circle cx="325" cy="34" r="3.5"/>
          </g>
        </svg>`,
      threats: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-thr" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0C1B36"/>
              <stop offset="100%" stop-color="#1E3A5F"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-thr)"/>
          <g stroke="#60A5FA" stroke-width="0.8" fill="none" opacity="0.35">
            <circle cx="280" cy="55" r="14"/>
            <circle cx="280" cy="55" r="28"/>
            <circle cx="280" cy="55" r="42"/>
            <line x1="234" y1="55" x2="326" y2="55"/>
            <line x1="280" y1="10" x2="280" y2="100"/>
          </g>
          <path d="M280 55 L312 28" stroke="#FBBF24" stroke-width="1.3" opacity="0.8"/>
          <circle cx="300" cy="38" r="3" fill="#FBBF24"/>
          <polyline points="20,76 75,76 92,52 108,88 126,64 142,76 205,76" fill="none" stroke="#38BDF8" stroke-width="1.2" opacity="0.45"/>
        </svg>`,
      orgs: `
        <svg viewBox="0 0 360 110" class="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-org" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0A2042"/>
              <stop offset="100%" stop-color="#0E4A8A"/>
            </linearGradient>
          </defs>
          <rect width="360" height="110" fill="url(#bg-org)"/>
          <g stroke="#93C5FD" stroke-width="0.9" fill="none" opacity="0.38">
            <ellipse cx="272" cy="55" rx="52" ry="22" transform="rotate(-18 272 55)"/>
            <ellipse cx="272" cy="55" rx="52" ry="22" transform="rotate(24 272 55)"/>
            <circle cx="272" cy="55" r="10" fill="#60A5FA" fill-opacity="0.22"/>
          </g>
          <g fill="#E0F2FE" opacity="0.9">
            <circle cx="226" cy="40" r="3"/>
            <circle cx="316" cy="68" r="3"/>
            <circle cx="242" cy="76" r="2.6"/>
            <circle cx="305" cy="34" r="2.6"/>
          </g>
        </svg>`
    };

    // -----------------------------------------------------------------------
    // 4.2 7大维度完整结构化数据（支持三级深度研判与跨维度关联穿透）
    // -----------------------------------------------------------------------
