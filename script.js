"use strict";

const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
const isMobileViewer = window.matchMedia("(max-width: 700px)").matches;

const totalPages = 26;
const brochureVersion = "20261213-public11";
const pdfVersion = "20261213-public11";
const thumbnailVersion = "20261213-public11";
const pageWidth = 600;
const pageHeight = 848;
const pageTurnLockTime = 950;

const PDFJS_VERSION = "3.11.174";
const PDFJS_BASE_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/`;
const PDFJS_WORKER_URL = `${PDFJS_BASE_URL}build/pdf.worker.min.js`;
const MOBILE_PDF_TIMEOUT_MS = 5000;
const MOBILE_PDF_CACHE_LIMIT = 6;
const directImagePages = new Set(Array.from({ length: totalPages }, (_, i) => i + 1));

const pageTitles = {
  "1": "Cover",
  "2": "About Me",
  "3": "Why Couples Choose Keswick Discos",
  "4": "Great Weddings Deserve Great Parties",
  "5": "Your Special First Dance",
  "6": "Your Wedding Entertainment Journey",
  "7": "Wedding Entertainment Packages",
  "8": "Evening Wedding Package",
  "9": "All Day Wedding Package",
  "10": "Ceremony Package",
  "11": "How Your Wedding Day Could Look",
  "12": "Wedding DJ Booth Options",
  "13": "Looking as Good as It Sounds",
  "14": "Rustic & Modern DJ Booths",
  "15": "Bespoke Wedding Lighting",
  "16": "Lighting & Seasonal Lighting",
  "17": "Optional Extras",
  "18": "Mood Uplighting",
  "19": "Karaoke",
  "20": "Personalised LED Foam Sticks",
  "21": "Sax & DJ Combo",
  "22": "Live Entertainment",
  "23": "Cold Spark Experience",
  "24": "What Our Couples Say",
  "25": "Build Your Perfect Wedding Package",
  "26": "Let’s Talk About Your Wedding"
};

const contentsSections = [
  {
    "title": "Getting to Know Keswick Discos",
    "pages": [
      2,
      3,
      4,
      5,
      6
    ]
  },
  {
    "title": "Wedding Entertainment Packages",
    "pages": [
      7,
      8,
      9,
      10,
      11
    ]
  },
  {
    "title": "DJ Booths & Setups",
    "pages": [
      12,
      13,
      14
    ]
  },
  {
    "title": "Bespoke Wedding Lighting",
    "pages": [
      15,
      16
    ]
  },
  {
    "title": "Optional Wedding Extras",
    "pages": [
      17,
      18,
      19,
      20,
      21,
      22,
      23
    ]
  },
  {
    "title": "Reviews & Plan Your Wedding",
    "pages": [
      24,
      25,
      26
    ]
  }
];

const pageHotspots = {
  "21": [
    {
      "href": "https://youtube.com/shorts/O7Pyok7M7Do",
      "label": "Watch the Sax & DJ reel on YouTube",
      "left": 71.1,
      "top": 60.3,
      "width": 26.7,
      "height": 19.1,
      "pulse": true,
      "pulseShape": "circle",
      "pulseX": 50,
      "pulseY": 50,
      "pulseWidth": 96,
      "pulseHeight": 96,
      "pulseAnimation": "fixed-glow"
    }
  ],
  "24": [
    {
      "href": "https://www.google.com/search?q=Keswick+Discos+Keswick+reviews",
      "label": "Read Keswick Discos Google reviews",
      "left": 6,
      "top": 79.5,
      "width": 29.5,
      "height": 16
    }
  ],
  "25": [
    {
      "action": "package-builder",
      "label": "Open the wedding package creator",
      "left": 36.6,
      "top": 33.7,
      "width": 26.8,
      "height": 19.4,
      "pulse": true,
      "pulseShape": "circle",
      "pulseStyle": "classic-centered"
    }
  ],
  "26": [
    {
      "action": "copy-package",
      "label": "Copy my wedding package",
      "left": 16.7,
      "top": 34.6,
      "width": 16,
      "height": 11.4,
      "pulse": true,
      "pulseShape": "circle",
      "intrinsicPulse": {
        "cx": 356,
        "cy": 825,
        "r": 111
      }
    },
    {
      "href": "https://www.keswickdiscos.co.uk/contact",
      "label": "Check your wedding date",
      "left": 29.1,
      "top": 60.2,
      "width": 42,
      "height": 7.1
    }
  ]
};

const $ = (id) => document.getElementById(id);

const bookElement = $("book");
const bookStage = $("bookStage");
const zoomContainer = $("zoomContainer");
const thumbnailContainer = $("thumbnails");
const mobileThumbnailLauncher = $("mobileThumbnailLauncher");
const mobileThumbnailStrip = $("mobileThumbnailStrip");
const mobileThumbnailContainer = $("mobileThumbnails");
const mobileThumbnailHandle = $("mobileThumbnailHandle");
const mobileThumbnailHint = $("mobileThumbnailHint");
const mobileThumbnailTrayHandle = $("mobileThumbnailTrayHandle");
const mobileThumbnailTrayHint = $("mobileThumbnailTrayHint");
const contentsList = $("contentsList");
const pageStatus = $("pageStatus");
const loadingScreen = $("loadingScreen");
const loadingProgress = $("loadingProgress");
const errorMessage = $("errorMessage");
const pageProgress = $("pageProgress");
const previousButton = $("previousButton");
const nextButton = $("nextButton");
const firstButton = $("firstButton");
const fullscreenButton = $("fullscreenButton");
const shareButton = $("shareButton");
const soundButton = $("soundButton");
const resetReadingButton = $("resetReadingButton");
const edgePrevious = $("edgePrevious");
const edgeNext = $("edgeNext");
const pagesButton = $("pagesButton");
const moreButton = $("moreButton");
const contentsButton = $("contentsButton");
const floatingEnquire = $("floatingEnquire");
const contactModal = $("contactModal");
const thumbnailPanel = $("thumbnailPanel");
const morePanel = $("morePanel");
const contentsPanel = $("contentsPanel");
const copyLinkButton = $("copyLinkButton");
const pageSound = $("pageSound");

const imageZoomViewer = $("imageZoomViewer");
const imageZoomToolbar = imageZoomViewer?.querySelector(".image-zoom-toolbar");
const imageZoomScroll = $("imageZoomScroll");
const imageZoomCanvas = $("imageZoomCanvas");
const zoomPageImage = $("zoomPageImage");
const zoomPdfCanvas = $("zoomPdfCanvas");
const closeImageZoomButton = $("closeImageZoom");
const resetImageZoomButton = $("resetImageZoom");
const zoomInButton = $("zoomInButton");
const zoomOutButton = $("zoomOutButton");
const zoomViewerStatus = $("zoomViewerStatus");
const zoomButton = $("zoomButton");

const packageBuilder = $("packageBuilder");
const packageBuilderPanel = packageBuilder?.querySelector(".package-builder-panel");
const packageBuilderForm = $("packageBuilderForm");
const closePackageBuilderButton = $("closePackageBuilder");
const packageSummaryEmpty = $("packageSummaryEmpty");
const packageSummaryItems = $("packageSummaryItems");
const copyPackageButton = $("copyPackageButton");
const resetPackageButton = $("resetPackageButton");
const packageCopyStatus = $("packageCopyStatus");
const foamSticksSelect = $("foamSticksSelect");
const foamSticksColourInputs = [...document.querySelectorAll('input[name="foamSticksColour"]')];

let pageFlip = null;
let navigationLocked = false;
let soundEnabled = false;

let mobileCurrentPage = 1;
let mobileRequestedPage = 1;
let mobileLastDirection = 1;
let mobileNavigationTimer = null;
let mobileNavigationRequestId = 0;
let mobileSwipeLocked = false;
let mobilePageFrame = null;
let mobilePageHost = null;

let mobileThumbnailTrayOpen = false;
let mobileTrayGestureMoved = false;
let mobileThumbnailUnloadTimer = null;

let pdfjsLibPromise = null;
let mobilePdfLoadingTask = null;
let mobilePdfDocumentPromise = null;
let mobilePdfDocument = null;
let mobilePdfRenderTask = null;
let mobilePdfRenderPage = null;
let mobileWarmTimer = null;
let mobileWarmGeneration = 0;

const mobileRenderedPageCache = new Map();
const mobileThumbnailPrimePromises = new Map();

const desktopPageImages = new Map();
const desktopPageLoadPromises = new Map();


/* =========================================================
   HELPERS
   ========================================================= */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampPageNumber(value) {
  const page = Number.parseInt(value, 10);

  return Number.isFinite(page)
    ? clamp(page, 1, totalPages)
    : 1;
}

function validPageNumber(pageNumber) {
  return (
    Number.isInteger(pageNumber) &&
    pageNumber >= 1 &&
    pageNumber <= totalPages
  );
}

function isDirectImagePage(pageNumber) {
  return directImagePages.has(
    pageNumber
  );
}

function imagePath(pageNumber) {
  return `pages/page${pageNumber}.jpg?v=${brochureVersion}`;
}

function thumbnailPath(pageNumber) {
  return `thumbnails/page${pageNumber}.webp?v=${thumbnailVersion}`;
}

function combinedPdfPath() {
  return `pdf-pages/mobile-brochure-fixed.pdf?v=${pdfVersion}`;
}

function getPageTitle(pageNumber) {
  return pageTitles[pageNumber] || `Page ${pageNumber}`;
}

function getPageHotspots(
  pageNumber
) {
  return pageHotspots[
    pageNumber
  ] || [];
}

// Same two-layer animation is shared by pages 25 and 26.
function createClassicCenteredPulseGraphic() {
    const pulseWrapper =
      document.createElement(
        "span"
      );

    pulseWrapper.setAttribute(
      "aria-hidden",
      "true"
    );

    pulseWrapper.style.position =
      "absolute";

    pulseWrapper.style.inset =
      "0";

    pulseWrapper.style.borderRadius =
      "50%";

    pulseWrapper.style.overflow =
      "visible";

    pulseWrapper.style.pointerEvents =
      "none";

    const pulseCore =
      document.createElement(
        "span"
      );

    pulseCore.style.position =
      "absolute";

    pulseCore.style.inset =
      "0";

    pulseCore.style.borderRadius =
      "50%";

    pulseCore.style.background =
      "radial-gradient(circle, rgba(255,255,255,.22) 0%, rgba(255,255,255,.12) 22%, rgba(206,78,255,.18) 42%, rgba(206,78,255,.10) 58%, rgba(206,78,255,0) 74%)";

    pulseCore.style.filter =
      "drop-shadow(0 0 16px rgba(206,78,255,.42))";

    pulseCore.style.transformOrigin =
      "50% 50%";

    const pulseRing =
      document.createElement(
        "span"
      );

    pulseRing.style.position =
      "absolute";

    pulseRing.style.inset =
      "0";

    pulseRing.style.boxSizing =
      "border-box";

    pulseRing.style.border =
      "2px solid rgba(255,255,255,.70)";

    pulseRing.style.borderRadius =
      "50%";

    pulseRing.style.boxShadow =
      "0 0 0 1px rgba(210,87,255,.38), 0 0 14px rgba(210,87,255,.50), 0 0 28px rgba(210,87,255,.32)";

    pulseRing.style.transformOrigin =
      "50% 50%";

    pulseWrapper.appendChild(
      pulseCore
    );

    pulseWrapper.appendChild(
      pulseRing
    );

    const prefersReducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (
      !prefersReducedMotion &&
      typeof pulseCore.animate ===
        "function"
    ) {
      pulseCore.animate(
        [
          {
            opacity: 0.90,
            transform:
              "scale(.97)"
          },
          {
            opacity: 1,
            transform:
              "scale(1.06)"
          },
          {
            opacity: 0.90,
            transform:
              "scale(.97)"
          }
        ],
        {
          duration: 2200,
          iterations: Infinity,
          easing: "ease-in-out"
        }
      );

      pulseRing.animate(
        [
          {
            opacity: 0.82,
            transform:
              "scale(.88)"
          },
          {
            opacity: 0.12,
            transform:
              "scale(1.16)",
            offset: 0.70
          },
          {
            opacity: 0,
            transform:
              "scale(1.22)"
          }
        ],
        {
          duration: 2200,
          iterations: Infinity,
          easing: "ease-out"
        }
      );

    } else {
      pulseCore.style.opacity =
        ".92";

      pulseCore.style.transform =
        "scale(1)";

      pulseRing.style.opacity =
        ".55";

      pulseRing.style.transform =
        "scale(1)";
    }

    return pulseWrapper;
}

function createPageHotspot(
  pageNumber,
  hotspot
) {
  const isAction =
    Boolean(
      hotspot.action
    );

  const control =
    document.createElement(
      isAction
        ? "button"
        : "a"
    );

  control.className =
    "page-hotspot";

  const useClassicCenteredPulse =
    hotspot.pulse &&
    hotspot.pulseStyle ===
      "classic-centered";

  const useNestedPulse =
    hotspot.pulse &&
    !useClassicCenteredPulse &&
    !hotspot.pagePulse &&
    !hotspot.artworkPulse &&
    !hotspot.intrinsicPulse;

  if (
    useClassicCenteredPulse
  ) {
    control.appendChild(
      createClassicCenteredPulseGraphic()
    );
  }

  if (
    useNestedPulse
  ) {
    control.classList.add(
      "page-hotspot--pulse"
    );

    const pulseVisual =
      document.createElement(
        "span"
      );

    pulseVisual.className =
      "page-hotspot-pulse-visual";

    pulseVisual.setAttribute(
      "aria-hidden",
      "true"
    );

    control.appendChild(
      pulseVisual
    );

    if (
      hotspot.pulseAnimation ===
      "fixed-glow"
    ) {
      pulseVisual.style.animation =
        "none";

      pulseVisual.style.transform =
        "translate(-50%, -50%) scale(1)";

      const prefersReducedMotion =
        window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

      if (
        !prefersReducedMotion &&
        typeof pulseVisual.animate ===
          "function"
      ) {
        pulseVisual.animate(
          [
            {
              opacity: 0.92,
              boxShadow:
                "0 0 0 0 rgba(213,90,255,.58), 0 0 16px 5px rgba(195,49,255,.42)"
            },
            {
              opacity: 1,
              boxShadow:
                "0 0 0 7px rgba(213,90,255,.22), 0 0 30px 12px rgba(195,49,255,.62)"
            },
            {
              opacity: 0.92,
              boxShadow:
                "0 0 0 0 rgba(213,90,255,.58), 0 0 16px 5px rgba(195,49,255,.42)"
            }
          ],
          {
            duration: 1650,
            iterations: Infinity,
            easing: "ease-in-out"
          }
        );
      }
    }
  }

  if (
    hotspot.pulseShape
  ) {
    control.classList.add(
      `page-hotspot--${hotspot.pulseShape}`
    );
  }

  if (isAction) {
    control.type =
      "button";

  } else {
    control.href =
      hotspot.href;

    control.target =
      "_blank";

    control.rel =
      "noopener noreferrer";
  }

  control.setAttribute(
    "aria-label",
    hotspot.label
  );

  control.title =
    hotspot.label;

  control.style.setProperty(
    "--hotspot-left",
    `${hotspot.left}%`
  );

  control.style.setProperty(
    "--hotspot-top",
    `${hotspot.top}%`
  );

  control.style.setProperty(
    "--hotspot-width",
    `${hotspot.width}%`
  );

  control.style.setProperty(
    "--hotspot-height",
    `${hotspot.height}%`
  );

  const pulseX =
    !isMobileViewer &&
    hotspot.desktopPulseX !==
      undefined
      ? hotspot.desktopPulseX
      : hotspot.pulseX;

  const pulseY =
    !isMobileViewer &&
    hotspot.desktopPulseY !==
      undefined
      ? hotspot.desktopPulseY
      : hotspot.pulseY;

  const pulseWidth =
    !isMobileViewer &&
    hotspot.desktopPulseWidth !==
      undefined
      ? hotspot.desktopPulseWidth
      : hotspot.pulseWidth;

  const pulseHeight =
    !isMobileViewer &&
    hotspot.desktopPulseHeight !==
      undefined
      ? hotspot.desktopPulseHeight
      : hotspot.pulseHeight;

  if (
    pulseX !==
    undefined
  ) {
    control.style.setProperty(
      "--hotspot-pulse-x",
      `${pulseX}%`
    );
  }

  if (
    pulseY !==
    undefined
  ) {
    control.style.setProperty(
      "--hotspot-pulse-y",
      `${pulseY}%`
    );
  }

  if (
    pulseWidth !==
    undefined
  ) {
    control.style.setProperty(
      "--hotspot-pulse-width",
      `${pulseWidth}%`
    );
  }

  if (
    pulseHeight !==
    undefined
  ) {
    control.style.setProperty(
      "--hotspot-pulse-height",
      `${pulseHeight}%`
    );
  }

  const stopGesture =
    (event) => {
      event.stopPropagation();
    };

  control.addEventListener(
    "pointerdown",
    stopGesture
  );

  control.addEventListener(
    "touchstart",
    stopGesture,
    {
      passive: true
    }
  );

  control.addEventListener(
    "dragstart",
    (event) => {
      event.preventDefault();
    }
  );

  control.addEventListener(
    "click",
    (event) => {
      event.stopPropagation();

      if (
        hotspot.action ===
        "package-builder"
      ) {
        event.preventDefault();

        openPackageBuilder();
      } else if (
        hotspot.action === "copy-package"
      ) {
        event.preventDefault();
        void copyPackageFromBrochurePage();
      }
    }
  );

  return control;
}

function appendIntrinsicPulse(
  container,
  hotspot
) {
  if (
    !container ||
    !hotspot?.intrinsicPulse
  ) {
    return;
  }

  const image =
    container.querySelector(
      "img"
    );

  if (!image) {
    return;
  }

  const pulse =
    hotspot.intrinsicPulse;

  // Exactly the same animated glow and white ring as page 25.
  // Only the positioning differs: page 26 uses printed-image pixels.
  const visual = createClassicCenteredPulseGraphic();
  visual.className = "page-intrinsic-classic-pulse";
  visual.style.inset = "auto";
  visual.style.transform = "translate(-50%, -50%)";
  visual.style.zIndex = "39";

  container.appendChild(visual);

  const positionPulse =
    () => {
      if (
        !image.naturalWidth ||
        !image.naturalHeight
      ) {
        return;
      }

      const boxWidth =
        image.clientWidth;

      const boxHeight =
        image.clientHeight;

      if (
        boxWidth <= 0 ||
        boxHeight <= 0
      ) {
        return;
      }

      const contentScale =
        Math.min(
          boxWidth /
            image.naturalWidth,

          boxHeight /
            image.naturalHeight
        );

      const contentWidth =
        image.naturalWidth *
        contentScale;

      const contentHeight =
        image.naturalHeight *
        contentScale;

      const imageContentLeft =
        image.offsetLeft +
        (
          boxWidth -
          contentWidth
        ) /
        2;

      const imageContentTop =
        image.offsetTop +
        (
          boxHeight -
          contentHeight
        ) /
        2;

      const centreX =
        imageContentLeft +
        pulse.cx *
        contentScale;

      const centreY =
        imageContentTop +
        pulse.cy *
        contentScale;

      // Page 25 ring starts at scale(.88); compensate its
      // starting diameter while keeping the pixel-anchored centre.
      const baseRadius = (pulse.r / 0.88) * contentScale;

      visual.style.left =
        `${centreX}px`;

      visual.style.top =
        `${centreY}px`;

      visual.style.width =
        `${baseRadius * 2}px`;

      visual.style.height =
        `${baseRadius * 2}px`;
    };

  if (
    image.complete &&
    image.naturalWidth > 0
  ) {
    window.requestAnimationFrame(
      positionPulse
    );

  } else {
    image.addEventListener(
      "load",
      () => {
        window.requestAnimationFrame(
          positionPulse
        );
      },
      {
        once: true
      }
    );
  }

  if (
    typeof ResizeObserver ===
    "function"
  ) {
    const observer =
      new ResizeObserver(
        () => {
          positionPulse();
        }
      );

    observer.observe(
      image
    );

    observer.observe(
      container
    );
  }

  window.requestAnimationFrame(
    positionPulse
  );
}

function appendPageHotspots(
  container,
  pageNumber
) {
  if (!container) {
    return;
  }

  getPageHotspots(
    pageNumber
  ).forEach(
    (hotspot) => {
      container.appendChild(
        createPageHotspot(
          pageNumber,
          hotspot
        )
      );

      appendIntrinsicPulse(
        container,
        hotspot
      );
    }
  );
}

function createMobilePageSurface(
  pageNumber,
  node
) {
  if (
    !node ||
    getPageHotspots(
      pageNumber
    ).length === 0
  ) {
    return node;
  }

  const surface =
    document.createElement(
      "div"
    );

  surface.className =
    "mobile-page-surface";

  if (
    isDirectImagePage(
      pageNumber
    ) &&
    node instanceof
      HTMLImageElement &&
    node.naturalWidth > 0 &&
    node.naturalHeight > 0
  ) {
    const frameRect =
      mobilePageFrame
        ?.getBoundingClientRect();

    const availableWidth =
      Math.max(
        1,
        frameRect?.width ||
        bookElement?.clientWidth ||
        window.innerWidth
      );

    const availableHeight =
      Math.max(
        1,
        frameRect?.height ||
        bookElement?.clientHeight ||
        window.innerHeight
      );

    const fitScale =
      Math.min(
        availableWidth /
          node.naturalWidth,

        availableHeight /
          node.naturalHeight
      );

    const displayWidth =
      Math.max(
        1,
        node.naturalWidth *
        fitScale
      );

    const displayHeight =
      Math.max(
        1,
        node.naturalHeight *
        fitScale
      );

    surface.style.width =
      `${displayWidth}px`;

    surface.style.height =
      `${displayHeight}px`;

    node.style.width =
      "100%";

    node.style.height =
      "100%";

    node.style.maxWidth =
      "none";

    node.style.maxHeight =
      "none";

  } else {
    if (
      node.style?.width
    ) {
      surface.style.width =
        node.style.width;
    }

    if (
      node.style?.height
    ) {
      surface.style.height =
        node.style.height;
    }
  }

  surface.appendChild(
    node
  );

  appendPageHotspots(
    surface,
    pageNumber
  );

  return surface;
}

function mountMobilePageNode(
  pageNumber,
  node
) {
  if (
    !mobilePageHost ||
    !node
  ) {
    return;
  }

  clearMobileLoadingPreview();
  resetInlineMobileZoom();
  mobilePageHost.replaceChildren(
    createMobilePageSurface(
      pageNumber,
      node
    )
  );
}

function getCurrentPageNumber() {
  if (isMobileViewer) {
    return mobileCurrentPage;
  }

  if (!pageFlip) {
    return 1;
  }

  return clampPageNumber(
    pageFlip.getCurrentPageIndex() + 1
  );
}

function isImageZoomOpen() {
  return Boolean(
    imageZoomViewer &&
    !imageZoomViewer.hidden
  );
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function waitForTwoFrames() {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(resolve);
    });
  });
}

function hideLoadingScreen() {
  if (!loadingScreen) {
    return;
  }

  window.requestAnimationFrame(() => {
    loadingScreen.classList.add("hidden");
  });
}


/* =========================================================
   URLS
   ========================================================= */

function getPageFromUrl() {
  const value =
    new URLSearchParams(
      window.location.search
    ).get("page");

  return value
    ? clampPageNumber(value)
    : null;
}

function getStartingPage() {
  return getPageFromUrl() ?? 1;
}

function updateUrlPage(pageNumber) {
  try {
    const url =
      new URL(window.location.href);

    if (pageNumber <= 1) {
      url.searchParams.delete("page");
    } else {
      url.searchParams.set(
        "page",
        String(pageNumber)
      );
    }

    window.history.replaceState(
      {},
      "",
      url
    );

  } catch (error) {
    console.warn(
      "Unable to update brochure URL:",
      error
    );
  }
}

function getShareUrl() {
  const url =
    new URL(window.location.href);

  const page =
    getCurrentPageNumber();

  if (page <= 1) {
    url.searchParams.delete("page");
  } else {
    url.searchParams.set(
      "page",
      String(page)
    );
  }

  return url.toString();
}


/* =========================================================
   PANELS / MODALS
   ========================================================= */

function closeAllPanels() {
  if (thumbnailPanel) {
    thumbnailPanel.hidden = true;
  }

  if (morePanel) {
    morePanel.hidden = true;
  }

  if (contentsPanel) {
    contentsPanel.hidden = true;
  }
}

function togglePanel(panel) {
  if (!panel) {
    return;
  }

  if (isMobileViewer) {
    closeMobileThumbnailTray();
  }

  const open =
    panel.hidden;

  closeAllPanels();

  panel.hidden =
    !open;
}

function openContactModal() {
  if (!contactModal) {
    return;
  }

  closeMobileThumbnailTray();

  contactModal.hidden = false;

  document.body.style.overflow =
    "hidden";
}

function closeContactModal() {
  if (!contactModal) {
    return;
  }

  contactModal.hidden = true;

  document.body.style.overflow =
    "";
}


/* =========================================================
   THUMBNAILS
   ========================================================= */

function createThumbnailButton(pageNumber, className) {
  const button =
    document.createElement("button");

  button.type =
    "button";

  button.className =
    className;

  button.dataset.pageIndex =
    String(pageNumber - 1);

  button.dataset.pageNumber =
    String(pageNumber);

  button.setAttribute(
    "aria-label",
    `Go to ${getPageTitle(pageNumber)}, page ${pageNumber}`
  );

  const image =
    document.createElement("img");

  if (className !== "mobile-thumbnail-button") image.src = thumbnailPath(pageNumber);

  image.alt =
    "";

  image.decoding =
    "async";

  image.loading = className === "mobile-thumbnail-button" ? "lazy" : "eager";

  image.fetchPriority = className === "mobile-thumbnail-button" ? "low" : "auto";

  button.appendChild(
    image
  );

  if (
    className ===
    "mobile-thumbnail-button"
  ) {
    const number =
      document.createElement("span");

    number.className =
      "mobile-thumbnail-number";

    number.textContent =
      String(pageNumber);

    button.appendChild(
      number
    );
  }

  let primeTimer =
    null;

  let pointerStartX =
    0;

  let pointerStartY =
    0;

  const clearPrimeTimer =
    () => {
      if (
        primeTimer !== null
      ) {
        window.clearTimeout(
          primeTimer
        );

        primeTimer =
          null;
      }
    };

  if (
    className ===
    "mobile-thumbnail-button"
  ) {
    button.addEventListener(
      "pointerdown",
      (event) => {
        if (
          event.pointerType ===
          "mouse"
        ) {
          return;
        }

        pointerStartX =
          event.clientX;

        pointerStartY =
          event.clientY;

        clearPrimeTimer();

        primeTimer =
          window.setTimeout(
            () => {
              primeTimer =
                null;

              void primeMobileThumbnailPage(
                pageNumber
              );
            },
            45
          );
      },
      {
        passive: true
      }
    );

    button.addEventListener(
      "pointermove",
      (event) => {
        if (
          Math.abs(
            event.clientX -
            pointerStartX
          ) > 10 ||
          Math.abs(
            event.clientY -
            pointerStartY
          ) > 10
        ) {
          clearPrimeTimer();
        }
      },
      {
        passive: true
      }
    );

    button.addEventListener(
      "pointercancel",
      clearPrimeTimer,
      {
        passive: true
      }
    );
  }

  button.addEventListener(
    "click",
    () => {
      clearPrimeTimer();

      if (
        className ===
        "mobile-thumbnail-button"
      ) {
        void primeMobileThumbnailPage(
          pageNumber
        );

        void navigateMobileThumbnailPage(
          pageNumber
        );

        return;
      }

      void (async () => {
        await goToPage(
          pageNumber
        );

        closeAllPanels();
      })();
    }
  );

  return button;
}

function createDrawerThumbnails() {
  if (!thumbnailContainer) {
    return;
  }

  thumbnailContainer.innerHTML =
    "";

  for (
    let page = 1;
    page <= totalPages;
    page += 1
  ) {
    thumbnailContainer.appendChild(
      createThumbnailButton(
        page,
        "thumbnail-button"
      )
    );
  }
}

function createMobileThumbnails() {
  if (!mobileThumbnailContainer) {
    return;
  }

  mobileThumbnailContainer.innerHTML =
    "";

  for (
    let page = 1;
    page <= totalPages;
    page += 1
  ) {
    mobileThumbnailContainer.appendChild(
      createThumbnailButton(
        page,
        "mobile-thumbnail-button"
      )
    );
  }
}

function loadThumbnailImage(image) {
  if (
    !image ||
    image.hasAttribute("src")
  ) {
    return;
  }

  const button =
    image.closest(
      "[data-page-number]"
    );

  const pageNumber =
    Number(
      button?.dataset.pageNumber
    );

  if (
    validPageNumber(
      pageNumber
    )
  ) {
    image.src =
      thumbnailPath(
        pageNumber
      );
  }
}

function unloadThumbnailImage(image) {}

function unloadAllMobileThumbnailImages() {}

function trimThumbnailMemory(
  container,
  selector
) {
  if (!container) {
    return;
  }

  container
    .querySelectorAll(
      `${selector} img`
    )
    .forEach(
      loadThumbnailImage
    );
}

function centreThumbnail(
  container,
  selector,
  pageIndex,
  behavior = "smooth"
) {
  if (!container) {
    return;
  }

  const button =
    container.querySelector(
      `${selector}[data-page-index="${pageIndex}"]`
    );

  if (!button) {
    return;
  }

  const left =
    button.offsetLeft -
    container.clientWidth / 2 +
    button.clientWidth / 2;

  container.scrollTo({
    left: Math.max(
      0,
      left
    ),
    behavior
  });
}


/* =========================================================
   MOBILE PAGE TRAY
   ========================================================= */

function updateMobileTrayText() {
  if (mobileThumbnailHandle) {
    mobileThumbnailHandle.setAttribute(
      "aria-expanded",
      String(
        mobileThumbnailTrayOpen
      )
    );

    mobileThumbnailHandle.setAttribute(
      "aria-label",
      mobileThumbnailTrayOpen
        ? "Page thumbnails are open"
        : "Swipe up or tap to show page thumbnails"
    );
  }

  if (mobileThumbnailHint) {
    mobileThumbnailHint.textContent =
      "Swipe up for pages";
  }

  if (mobileThumbnailTrayHint) {
    mobileThumbnailTrayHint.textContent =
      "Swipe down to hide";
  }

  if (mobileThumbnailStrip) {
    mobileThumbnailStrip.setAttribute(
      "aria-hidden",
      String(
        !mobileThumbnailTrayOpen
      )
    );
  }
}

function openMobileThumbnailTray() {
  if (
    !isMobileViewer ||
    !mobileThumbnailStrip ||
    isImageZoomOpen()
  ) {
    return;
  }

  if (
    mobileThumbnailUnloadTimer
  ) {
    clearTimeout(
      mobileThumbnailUnloadTimer
    );

    mobileThumbnailUnloadTimer =
      null;
  }

  closeAllPanels();

  mobileThumbnailTrayOpen =
    true;

  mobileThumbnailStrip.classList.add(
    "open"
  );

  mobileThumbnailLauncher?.classList.add(
    "tray-open"
  );

  document.body.classList.add(
    "mobile-pages-open"
  );

  updateMobileTrayText();

  trimThumbnailMemory(
    mobileThumbnailContainer,
    ".mobile-thumbnail-button"
  );

  window.setTimeout(
    () => {
      centreThumbnail(
        mobileThumbnailContainer,
        ".mobile-thumbnail-button",
        mobileCurrentPage - 1,
        "smooth"
      );
    },
    80
  );
}

function closeMobileThumbnailTray(
  unload = true
) {
  if (!mobileThumbnailStrip) {
    return;
  }

  mobileThumbnailTrayOpen =
    false;

  mobileThumbnailStrip.classList.remove(
    "open"
  );

  mobileThumbnailLauncher?.classList.remove(
    "tray-open"
  );

  document.body.classList.remove(
    "mobile-pages-open"
  );

  updateMobileTrayText();

  if (
    mobileThumbnailUnloadTimer
  ) {
    clearTimeout(
      mobileThumbnailUnloadTimer
    );
  }

  if (unload) {
    mobileThumbnailUnloadTimer =
      window.setTimeout(
        () => {
          if (
            !mobileThumbnailTrayOpen
          ) {
            unloadAllMobileThumbnailImages();
          }

          mobileThumbnailUnloadTimer =
            null;
        },
        240
      );
  }
}

function toggleMobileThumbnailTray() {
  if (
    mobileThumbnailTrayOpen
  ) {
    closeMobileThumbnailTray();
  } else {
    openMobileThumbnailTray();
  }
}

function attachVerticalTrayGesture(
  element,
  direction
) {
  if (!element) {
    return;
  }

  let startX = 0;
  let startY = 0;

  element.addEventListener(
    "touchstart",
    (event) => {
      if (
        event.touches.length !==
        1
      ) {
        return;
      }

      startX =
        event.touches[0].clientX;

      startY =
        event.touches[0].clientY;

      mobileTrayGestureMoved =
        false;
    },
    {
      passive: true
    }
  );

  element.addEventListener(
    "touchend",
    (event) => {
      if (
        event.changedTouches.length !==
        1
      ) {
        return;
      }

      const deltaX =
        event.changedTouches[0].clientX -
        startX;

      const deltaY =
        event.changedTouches[0].clientY -
        startY;

      const verticalEnough =
        Math.abs(deltaY) >= 24 &&
        Math.abs(deltaY) >
        Math.abs(deltaX) * 1.15;

      if (!verticalEnough) {
        return;
      }

      if (
        direction === "open" &&
        deltaY < 0
      ) {
        mobileTrayGestureMoved =
          true;

        openMobileThumbnailTray();
      }

      if (
        direction === "close" &&
        deltaY > 0
      ) {
        mobileTrayGestureMoved =
          true;

        closeMobileThumbnailTray();
      }

      if (
        mobileTrayGestureMoved
      ) {
        window.setTimeout(
          () => {
            mobileTrayGestureMoved =
              false;
          },
          350
        );
      }
    },
    {
      passive: true
    }
  );
}

function initialiseMobileThumbnailTray() {
  if (
    !isMobileViewer ||
    !mobileThumbnailContainer ||
    !mobileThumbnailHandle ||
    !mobileThumbnailTrayHandle
  ) {
    return;
  }

  updateMobileTrayText();

  unloadAllMobileThumbnailImages();

  mobileThumbnailContainer.addEventListener(
    "scroll",
    () => {
      if (
        !mobileThumbnailTrayOpen
      ) {
        return;
      }

      window.requestAnimationFrame(
        () => {
          trimThumbnailMemory(
            mobileThumbnailContainer,
            ".mobile-thumbnail-button"
          );
        }
      );
    },
    {
      passive: true
    }
  );

  attachVerticalTrayGesture(
    mobileThumbnailHandle,
    "open"
  );

  attachVerticalTrayGesture(
    mobileThumbnailTrayHandle,
    "close"
  );

  mobileThumbnailHandle.addEventListener(
    "click",
    () => {
      if (
        !mobileTrayGestureMoved
      ) {
        openMobileThumbnailTray();
      }
    }
  );

  mobileThumbnailTrayHandle.addEventListener(
    "click",
    () => {
      if (
        !mobileTrayGestureMoved
      ) {
        closeMobileThumbnailTray();
      }
    }
  );
}


/* =========================================================
   CONTENTS
   ========================================================= */

function createContentsButton(
  pageNumber,
  extraClass = ""
) {
  const button =
    document.createElement(
      "button"
    );

  button.type =
    "button";

  button.className =
    `contents-button ${extraClass}`.trim();

  button.dataset.pageIndex =
    String(
      pageNumber - 1
    );

  button.setAttribute(
    "aria-label",
    `Go to ${getPageTitle(pageNumber)}, page ${pageNumber}`
  );

  const copy =
    document.createElement(
      "span"
    );

  copy.className =
    "contents-item-copy";

  const title =
    document.createElement(
      "strong"
    );

  title.textContent =
    getPageTitle(
      pageNumber
    );

  const pageLabel =
    document.createElement(
      "small"
    );

  pageLabel.textContent =
    `Page ${pageNumber}`;

  copy.append(
    title,
    pageLabel
  );

  const arrow =
    document.createElement(
      "span"
    );

  arrow.className =
    "contents-item-arrow";

  arrow.setAttribute(
    "aria-hidden",
    "true"
  );

  arrow.textContent =
    "›";

  button.append(
    copy,
    arrow
  );

  button.addEventListener(
    "click",
    async () => {
      await goToPage(
        pageNumber
      );

      closeAllPanels();

      closeMobileThumbnailTray();
    }
  );

  return button;
}

function buildContents() {
  if (!contentsList) {
    return;
  }

  contentsList.innerHTML =
    "";

  const home =
    document.createElement(
      "div"
    );

  home.className =
    "contents-home";

  home.appendChild(
    createContentsButton(
      1,
      "contents-cover-button"
    )
  );

  contentsList.appendChild(
    home
  );

  contentsSections.forEach(
    (section) => {
      const sectionElement =
        document.createElement(
          "section"
        );

      sectionElement.className =
        "contents-section";

      const heading =
        document.createElement(
          "div"
        );

      heading.className =
        "contents-section-heading";

      const title =
        document.createElement(
          "h3"
        );

      title.className =
        "contents-section-title";

      title.textContent =
        section.title;

      const range =
        document.createElement(
          "span"
        );

      range.className =
        "contents-section-range";

      const firstPage =
        section.pages[0];

      const lastPage =
        section.pages[
          section.pages.length - 1
        ];

      range.textContent =
        firstPage === lastPage
          ? `Page ${firstPage}`
          : `Pages ${firstPage}–${lastPage}`;

      heading.append(
        title,
        range
      );

      const grid =
        document.createElement(
          "div"
        );

      grid.className =
        "contents-section-grid";

      section.pages.forEach(
        (page) => {
          grid.appendChild(
            createContentsButton(
              page
            )
          );
        }
      );

      sectionElement.append(
        heading,
        grid
      );

      contentsList.appendChild(
        sectionElement
      );
    }
  );
}



/* =========================================================
   WEDDING PACKAGE CREATOR
   ========================================================= */

const PACKAGE_BUILDER_STORAGE_KEY = "keswickDiscosPublicWeddingPackage";
let packageBuilderReturnFocus = null;

function getSelectedPackageItems() {
  const form = packageBuilderForm;
  const main = form?.querySelector('input[name="mainPackage"]:checked');
  const items = [];
  if (main) items.push({label: main.dataset.label || main.value});
  form?.querySelectorAll('input[name="extras"]:checked, input[name="poaExtras"]:checked').forEach(input => {
    items.push({label: input.dataset.label || input.value});
  });
  if (foamSticksSelect?.value) {
    const option = foamSticksSelect.options[foamSticksSelect.selectedIndex];
    const colour = form?.querySelector('input[name="foamSticksColour"]:checked');
    items.push({label: (option.dataset.label || option.textContent.trim()) +
      (colour ? " — " + (colour.dataset.label || colour.value) : " — colour to be chosen")});
  }
  return {items, hasMain: Boolean(main)};
}

function getPublicWeddingDayLabel() {
  const selected = packageBuilderForm?.querySelector('input[name="publicWeddingDay"]:checked');
  return selected?.dataset.label || "Not yet confirmed";
}

function buildPackageCopyText() {
  const selection = getSelectedPackageItems();
  return [
    "Keswick Discos — My Wedding Package",
    "",
    "Wedding day: " + getPublicWeddingDayLabel(),
    "",
    ...selection.items.map(item => "• " + item.label),
    "",
    "Wedding date:",
    "Wedding venue:",
    "",
    "Please confirm availability and provide a personalised quotation for my wedding."
  ].join("\n");
}

function savePackageBuilderState() {
  if (!packageBuilderForm) return;
  const form = packageBuilderForm;
  const picked = name => form.querySelector('input[name="' + name + '"]:checked')?.value || "";
  const list = name => [...form.querySelectorAll('input[name="' + name + '"]:checked')].map(input => input.value);
  try {
    sessionStorage.setItem(PACKAGE_BUILDER_STORAGE_KEY, JSON.stringify({
      weddingDay: picked("publicWeddingDay"),
      main: picked("mainPackage"),
      extras: list("extras"),
      special: list("poaExtras"),
      foam: foamSticksSelect?.value || "",
      colour: picked("foamSticksColour")
    }));
  } catch (_) {}
}

function restorePackageBuilderState() {
  if (!packageBuilderForm) return;
  try {
    const raw = sessionStorage.getItem(PACKAGE_BUILDER_STORAGE_KEY);
    if (!raw) return;
    const state = JSON.parse(raw);
    const set = (name, values) => {
      packageBuilderForm.querySelectorAll('input[name="' + name + '"]').forEach(input => {
        input.checked = values.includes(input.value);
      });
    };
    set("publicWeddingDay", [state.weddingDay === "bank-holiday" ? "thursday-sunday" : state.weddingDay]);
    set("mainPackage", [state.main]);
    set("extras", Array.isArray(state.extras) ? state.extras : []);
    set("poaExtras", Array.isArray(state.special) ? state.special : []);
    set("foamSticksColour", [state.colour]);
    if (foamSticksSelect) foamSticksSelect.value = state.foam || "";
  } catch (_) {}
}

function updatePackageBuilderSummary() {
  if (!packageSummaryItems) return;
  const selection = getSelectedPackageItems();
  const daySummary = document.getElementById("publicWeddingDaySummary");
  if (daySummary) daySummary.textContent = "Wedding day: " + getPublicWeddingDayLabel();
  packageSummaryItems.replaceChildren();
  selection.items.forEach(item => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = item.label;
    const tick = document.createElement("strong");
    tick.textContent = "✓";
    tick.setAttribute("aria-hidden", "true");
    li.append(label, tick);
    packageSummaryItems.appendChild(li);
  });
  if (packageSummaryEmpty) {
    packageSummaryEmpty.hidden = selection.hasMain;
    packageSummaryEmpty.textContent = "Start by choosing your main package.";
  }
  if (copyPackageButton) copyPackageButton.disabled = !selection.hasMain;
  const mobile = document.getElementById("packageMobileLiveTotal");
  const count = document.getElementById("packageMobileTotalValue");
  if (mobile) mobile.hidden = selection.items.length === 0;
  if (count) count.textContent = selection.items.length + " selected";
  savePackageBuilderState();
}

function openPackageBuilder() {
  if (!packageBuilder) {
    return;
  }

  packageBuilderReturnFocus =
    document.activeElement;

  closeAllPanels();
  closeMobileThumbnailTray();

  restorePackageBuilderState();
  updatePackageBuilderSummary();

  packageBuilder.hidden =
    false;

  document.body.classList.add(
    "package-builder-open"
  );

  window.requestAnimationFrame(
    () => {
      if (
        packageBuilderPanel &&
        window.matchMedia(
          "(max-width: 850px)"
        ).matches
      ) {
        packageBuilderPanel.scrollTop =
          0;
      }

      closePackageBuilderButton?.focus();
    }
  );
}

function closePackageBuilder() {
  if (!packageBuilder) {
    return;
  }

  packageBuilder.hidden =
    true;

  document.body.classList.remove(
    "package-builder-open"
  );

  if (
    packageBuilderReturnFocus &&
    typeof packageBuilderReturnFocus.focus ===
      "function"
  ) {
    packageBuilderReturnFocus.focus();
  }

  packageBuilderReturnFocus =
    null;
}

function resetPackageBuilder() {
  if (!packageBuilderForm) {
    return;
  }

  packageBuilderForm.reset();

  try {
    window.sessionStorage.removeItem(
      PACKAGE_BUILDER_STORAGE_KEY
    );
  } catch (error) {}

  if (packageCopyStatus) {
    packageCopyStatus.textContent =
      "Choices reset.";
  }

  updatePackageBuilderSummary();
}

async function copyPackageBuilderSummary() {
  const text =
    buildPackageCopyText();

  let copied =
    false;

  try {
    if (
      navigator.clipboard &&
      window.isSecureContext
    ) {
      await navigator.clipboard.writeText(
        text
      );

      copied =
        true;
    }
  } catch (error) {}

  if (!copied) {
    const textarea =
      document.createElement(
        "textarea"
      );

    textarea.value =
      text;

    textarea.setAttribute(
      "readonly",
      ""
    );

    textarea.style.position =
      "fixed";

    textarea.style.opacity =
      "0";

    document.body.appendChild(
      textarea
    );

    textarea.select();

    try {
      copied =
        document.execCommand(
          "copy"
        );
    } catch (error) {}

    textarea.remove();
  }

  if (packageCopyStatus) {
    packageCopyStatus.textContent =
      copied
        ? "Package copied — ready to paste into your enquiry."
        : "Unable to copy automatically. Please try again.";
  }
}

// The page 26 button copies the saved package without opening an extra window.
function showBrochureCopyNotice(message) {
  let notice = document.getElementById("brochureCopyNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "brochureCopyNotice";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    notice.style.cssText =
      "position:fixed;z-index:1500;left:50%;bottom:100px;" +
      "transform:translateX(-50%);width:min(425px,90vw);" +
      "padding:15px 18px;border:1px solid #d7b66f;" +
      "border-radius:14px;background:#181818;color:#fff;" +
      "font:600 14px/1.5 Arial,sans-serif;text-align:center;" +
      "box-shadow:0 12px 38px #0009;pointer-events:none";
    document.body.appendChild(notice);
  }
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(showBrochureCopyNotice.timeout);
  showBrochureCopyNotice.timeout = window.setTimeout(() => {
    notice.hidden = true;
  }, 4300);
}

async function copyPackageFromBrochurePage() {
  const selectedMain = packageBuilderForm?.querySelector(
    'input[name="mainPackage"]:checked'
  );
  if (!selectedMain) {
    openPackageBuilder();
    showBrochureCopyNotice(
      "Choose your wedding package first, then tap Copy My Package."
    );
    return;
  }
  await copyPackageBuilderSummary();
  const message = packageCopyStatus?.textContent || "";
  showBrochureCopyNotice(
    message.startsWith("Package copied")
      ? "Package copied! Paste your choices into your wedding enquiry."
      : "Couldn't copy automatically. Please use Copy inside the package creator."
  );
}

function initialisePackageBuilder() {
  if (
    !packageBuilder ||
    !packageBuilderForm
  ) {
    return;
  }

  restorePackageBuilderState();
  updatePackageBuilderSummary();

  packageBuilderForm.addEventListener(
    "change",
    () => {
      if (packageCopyStatus) {
        packageCopyStatus.textContent =
          "";
      }

      updatePackageBuilderSummary();
    }
  );

  closePackageBuilderButton?.addEventListener(
    "click",
    closePackageBuilder
  );

  packageBuilder
    .querySelectorAll(
      "[data-package-close]"
    )
    .forEach(
      (element) => {
        element.addEventListener(
          "click",
          closePackageBuilder
        );
      }
    );

  resetPackageButton?.addEventListener(
    "click",
    resetPackageBuilder
  );

  copyPackageButton?.addEventListener(
    "click",
    () => {
      void copyPackageBuilderSummary();
    }
  );
}

/* =========================================================
   SOUND
   ========================================================= */

function playPageTurnSound() {
  if (
    !soundEnabled ||
    !pageSound
  ) {
    return;
  }

  try {
    pageSound.pause();

    pageSound.currentTime =
      0;

    pageSound.volume =
      0.28;

    const promise =
      pageSound.play();

    if (
      promise &&
      typeof promise.catch ===
      "function"
    ) {
      promise.catch(
        () => {}
      );
    }

  } catch (error) {
    console.warn(
      "Page sound unavailable:",
      error
    );
  }
}


/* =========================================================
   DESKTOP FLIPBOOK
   ========================================================= */

function createDesktopPages() {
  if (!bookElement) {
    return;
  }

  bookElement.innerHTML =
    "";

  desktopPageImages.clear();

  for (
    let pageNumber = 1;
    pageNumber <= totalPages;
    pageNumber += 1
  ) {
    const page =
      document.createElement(
        "div"
      );

    page.className =
      "page";

    page.dataset.pageNumber =
      String(
        pageNumber
      );

    if (
      pageNumber === 1 ||
      pageNumber === totalPages
    ) {
      page.classList.add(
        "page-cover"
      );

      page.dataset.density =
        "hard";
    }

    const image =
      document.createElement(
        "img"
      );

    image.alt =
      `${getPageTitle(pageNumber)} — Keswick Discos Wedding Brochure`;

    image.decoding =
      "async";

    image.loading =
      pageNumber <= 4
        ? "eager"
        : "lazy";

    image.fetchPriority =
      pageNumber === 1
        ? "high"
        : "auto";

    image.dataset.src =
      imagePath(
        pageNumber
      );

    image.dataset.loadState = "waiting";

    if (pageNumber <= 4) {
      image.src = image.dataset.src;
    }

    desktopPageImages.set(
      pageNumber,
      image
    );

    page.appendChild(
      image
    );

    appendPageHotspots(
      page,
      pageNumber
    );

    bookElement.appendChild(
      page
    );
  }
}

function ensureDesktopPageLoaded(
  pageNumber
) {
  if (
    !validPageNumber(
      pageNumber
    )
  ) {
    return Promise.resolve();
  }

  const image =
    desktopPageImages.get(
      pageNumber
    );

  if (!image) {
    return Promise.resolve();
  }

  if (
    image.dataset.loadState ===
    "loaded"
  ) {
    return Promise.resolve();
  }

  if (
    desktopPageLoadPromises.has(
      pageNumber
    )
  ) {
    return desktopPageLoadPromises.get(
      pageNumber
    );
  }

  const promise =
    new Promise(
      (resolve) => {
        let settled =
          false;

        const finish =
          (state) => {
            if (settled) {
              return;
            }

            settled =
              true;

            image.dataset.loadState =
              state;

            desktopPageLoadPromises.delete(
              pageNumber
            );

            resolve();
          };

        const loaded =
          async () => {
            try {
              if (
                typeof image.decode ===
                "function"
              ) {
                await image.decode();
              }
            } catch (error) {}

            finish(
              "loaded"
            );
          };

        image.dataset.loadState =
          "loading";

        image.loading =
          "eager";

        if (
          !image.getAttribute(
            "src"
          )
        ) {
          image.src =
            image.dataset.src;
        }

        if (
          image.complete
        ) {
          if (
            image.naturalWidth >
            0
          ) {
            void loaded();

          } else {
            finish(
              "error"
            );
          }

          return;
        }

        image.addEventListener(
          "load",
          loaded,
          {
            once: true
          }
        );

        image.addEventListener(
          "error",
          () => {
            finish(
              "error"
            );
          },
          {
            once: true
          }
        );
      }
    );

  desktopPageLoadPromises.set(pageNumber, promise);
  void promise.then(() => {
    if (desktopPageLoadPromises.get(pageNumber) === promise) {
      desktopPageLoadPromises.delete(pageNumber);
    }
  });

  return promise;
}

// Desktop-only progressive loading. Keep the opening pages fast, then
// load remaining artwork in a bounded, reading-order queue.
let desktopPreloadCentre = 1;
let desktopPreloadRunning = 0;
const desktopPreloadLimit = 3;

function pumpDesktopPreload() {
  if (isMobileViewer) return;

  const current = desktopPreloadCentre;
  const order = [];
  for (let offset = 0; offset <= 8; offset++) order.push(current + offset);
  for (let offset = 1; offset <= 2; offset++) order.push(current - offset);
  for (let page = current + 9; page <= totalPages; page++) order.push(page);
  for (let page = current - 3; page >= 1; page--) order.push(page);

  while (desktopPreloadRunning < desktopPreloadLimit) {
    const page = order.find(number => {
      const image = desktopPageImages.get(number);
      return validPageNumber(number) && image &&
        image.dataset.loadState === "waiting" &&
        !desktopPageLoadPromises.has(number);
    });
    if (page === undefined) break;

    const image = desktopPageImages.get(page);
    image.fetchPriority = page >= current && page <= current + 8 ? "auto" : "low";
    desktopPreloadRunning++;
    void ensureDesktopPageLoaded(page).finally(() => {
      desktopPreloadRunning--;
      window.setTimeout(pumpDesktopPreload, 0);
    });
  }
}

function preloadDesktopAround(pageNumber) {
  desktopPreloadCentre = clampPageNumber(pageNumber);
  pumpDesktopPreload();
}

async function loadDesktopStartupPages(
  startingPage
) {
  const pages =
    new Set([
      startingPage,
      startingPage - 1,
      startingPage + 1,
      startingPage + 2
    ]);

  if (
    startingPage === 1
  ) {
    pages.add(
      3
    );
  }

  const criticalPages =
    [...pages].filter(
      validPageNumber
    );

  let complete =
    0;

  if (loadingProgress) {
    loadingProgress.style.width =
      "8%";
  }

  await Promise.all(
    criticalPages.map(
      async (
        pageNumber
      ) => {
        await ensureDesktopPageLoaded(
          pageNumber
        );

        complete +=
          1;

        if (
          loadingProgress
        ) {
          loadingProgress.style.width =
            `${Math.round(
              8 +
              (
                complete /
                criticalPages.length
              ) *
              92
            )}%`;
        }
      }
    )
  );
}

function initialiseDesktopFlipbook(
  startingPage
) {
  if (
    !window.St ||
    !window.St.PageFlip
  ) {
    throw new Error(
      "StPageFlip did not load."
    );
  }

  pageFlip =
    new St.PageFlip(
      bookElement,
      {
        width:
          pageWidth,

        height:
          pageHeight,

        size:
          "stretch",

        minWidth:
          280,

        maxWidth:
          pageWidth,

        minHeight:
          396,

        maxHeight:
          pageHeight,

        showCover:
          true,

        usePortrait:
          true,

        autoSize:
          true,

        drawShadow:
          true,

        maxShadowOpacity:
          0.45,

        flippingTime:
          850,

        mobileScrollSupport:
          false,

        clickEventForward:
          true,

        useMouseEvents:
          !isTouchDevice,

        swipeDistance:
          30,

        showPageCorners:
          true,

        disableFlipByClick:
          false
      }
    );

  pageFlip.loadFromHTML(
    document.querySelectorAll(
      ".page"
    )
  );

  pageFlip.on(
    "init",
    () => {
      if (
        zoomContainer
      ) {
        zoomContainer.style.transform =
          "none";
      }

      if (
        startingPage >
        1
      ) {
        pageFlip.turnToPage(
          startingPage -
          1
        );
      }

      window.setTimeout(
        () => {
          const index =
            pageFlip.getCurrentPageIndex();

          const page =
            clampPageNumber(
              index + 1
            );

          updateInterface(
            index
          );

          updateUrlPage(
            page
          );

          preloadDesktopAround(
            page
          );

          hideLoadingScreen();
        },
        startingPage > 1
          ? 100
          : 30
      );
    }
  );

  pageFlip.on(
    "flip",
    (event) => {
      const index =
        event.data;

      const page =
        clampPageNumber(
          index + 1
        );

      updateInterface(
        index
      );

      updateUrlPage(
        page
      );

      playPageTurnSound();

      preloadDesktopAround(
        page
      );
    }
  );

  pageFlip.on(
    "changeOrientation",
    () => {
      window.setTimeout(
        () => {
          const index =
            pageFlip.getCurrentPageIndex();

          updateInterface(
            index
          );

          preloadDesktopAround(
            index + 1
          );
        },
        120
      );
    }
  );
}


/* =========================================================
   PDF.JS MOBILE READER
   ========================================================= */

async function ensurePdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = (async () => {
      if (!window.pdfjsLib?.getDocument) {
        await new Promise((resolve,reject)=>{
          const script=document.createElement("script");
          script.src=PDFJS_BASE_URL+"build/pdf.min.js";
          script.onload=resolve;
          script.onerror=()=>{script.remove();reject(new Error("PDF.js did not load."));};
          document.head.appendChild(script);
        });
      }
      if (!window.pdfjsLib?.getDocument) throw new Error("PDF.js did not load.");
      window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_WORKER_URL;
      return window.pdfjsLib;
    })().catch(error=>{pdfjsLibPromise=null;throw error;});
  }
  return pdfjsLibPromise;
}

async function ensureMobilePdfDocument() {
  if (
    mobilePdfDocument
  ) {
    return mobilePdfDocument;
  }

  if (
    !mobilePdfDocumentPromise
  ) {
    mobilePdfDocumentPromise =
      ensurePdfJs()
        .then(
          (pdfjsLib) => {
            const loadingTask =
              pdfjsLib.getDocument({
                url:
                  combinedPdfPath(),

                disableAutoFetch:
                  false,

                disableStream:
                  false,

                disableRange:
                  false
              });

            mobilePdfLoadingTask =
              loadingTask;

            return loadingTask.promise;
          }
        )
        .then(
          (pdfDocument) => {
            mobilePdfDocument =
              pdfDocument;

            mobilePdfLoadingTask =
              null;

            if (
              pdfDocument.numPages !==
              totalPages
            ) {
              console.warn(
                `Combined mobile PDF has ${pdfDocument.numPages} pages; expected ${totalPages}.`
              );
            }

            return pdfDocument;
          }
        )
        .catch(
          (error) => {
            mobilePdfLoadingTask =
              null;

            mobilePdfDocumentPromise =
              null;

            throw error;
          }
        );
  }

  return mobilePdfDocumentPromise;
}

function brochurePageToPdfPage(
  pageNumber
) {
  return pageNumber;
}

function getCachedMobileCanvas(
  pageNumber
) {
  const canvas =
    mobileRenderedPageCache.get(
      pageNumber
    );

  if (!canvas) {
    return null;
  }

  mobileRenderedPageCache.delete(
    pageNumber
  );

  mobileRenderedPageCache.set(
    pageNumber,
    canvas
  );

  return canvas;
}

function trimMobileRenderedCache() {
  while (
    mobileRenderedPageCache.size >
    MOBILE_PDF_CACHE_LIMIT
  ) {
    let removableKey =
      null;

    for (
      const key of
      mobileRenderedPageCache.keys()
    ) {
      if (
        key !== mobileCurrentPage &&
        key !== mobileRequestedPage
      ) {
        removableKey =
          key;

        break;
      }
    }

    if (
      removableKey ===
      null
    ) {
      break;
    }

    const canvas =
      mobileRenderedPageCache.get(
        removableKey
      );

    mobileRenderedPageCache.delete(
      removableKey
    );

    if (
      canvas &&
      !canvas.isConnected
    ) {
      canvas.width =
        1;

      canvas.height =
        1;
    }
  }
}

function cacheMobileCanvas(
  pageNumber,
  canvas
) {
  if (!canvas) {
    return;
  }

  const previous =
    mobileRenderedPageCache.get(
      pageNumber
    );

  if (
    previous &&
    previous !== canvas &&
    !previous.isConnected
  ) {
    previous.width =
      1;

    previous.height =
      1;
  }

  mobileRenderedPageCache.delete(
    pageNumber
  );

  mobileRenderedPageCache.set(
    pageNumber,
    canvas
  );

  trimMobileRenderedCache();
}

function clearMobileRenderedCache() {
  for (
    const canvas of
    mobileRenderedPageCache.values()
  ) {
    if (
      canvas &&
      !canvas.isConnected
    ) {
      canvas.width =
        1;

      canvas.height =
        1;
    }
  }

  mobileRenderedPageCache.clear();
}

function cancelMobileWarm() {
  mobileWarmGeneration +=
    1;

  if (
    mobileWarmTimer
  ) {
    window.clearTimeout(
      mobileWarmTimer
    );

    mobileWarmTimer =
      null;
  }
}

function cancelActiveMobilePdfWork() {
  if (
    mobilePdfRenderTask
  ) {
    try {
      mobilePdfRenderTask.cancel();
    } catch (error) {}

    mobilePdfRenderTask =
      null;

    mobilePdfRenderPage =
      null;
  }
}


/* =========================================================
   INSTANT THUMBNAIL NAVIGATION
   ========================================================= */

function createMobileThumbnailPreview(
  pageNumber
) {
  const image =
    new Image();

  image.className =
    "mobile-page-image mobile-page-preview";

  image.alt =
    `${getPageTitle(pageNumber)} — Keswick Discos Wedding Brochure`;

  image.decoding =
    "async";

  image.loading =
    "eager";

  image.fetchPriority =
    "high";

  image.draggable =
    false;

  image.src =
    thumbnailPath(
      pageNumber
    );

  return image;
}

function primeMobileThumbnailPage(pageNumber) {
  if (!isMobileViewer) return Promise.resolve(null);
  return prepareMobileFallbackImage(clampPageNumber(pageNumber)).catch(() => null);
}

async function navigateMobileThumbnailPage(pageNumber) {
  if (!isMobileViewer || !mobilePageHost || isImageZoomOpen()) return false;
  const safePage=clampPageNumber(pageNumber);
  closeMobileThumbnailTray(false);
  if(safePage===mobileCurrentPage && safePage===mobileRequestedPage)return true;
  return showMobilePage(safePage,false,true);
}


/* =========================================================
   MOBILE VIEWER
   ========================================================= */


/* Mobile inline zoom and swipe — independent of desktop and full-size zoom viewer. */
const inlineZoom = {scale:1, x:0, y:0, gesture:null, lastTap:null, suppressClickUntil:0, controls:null};
function mobileZoomBounds(scale, frameWidth, frameHeight, imageWidth, imageHeight) {
  const fit = Math.min(frameWidth / Math.max(1,imageWidth), frameHeight / Math.max(1,imageHeight));
  return {x:Math.max(0,(imageWidth*fit*scale-frameWidth)/2), y:Math.max(0,(imageHeight*fit*scale-frameHeight)/2)};
}
function mobileZoomLimits(scale = inlineZoom.scale) {
  const img = mobilePageHost?.querySelector("img");
  const frame = mobilePageFrame;
  if (!img?.naturalWidth || !img.naturalHeight || !frame?.clientWidth || !frame.clientHeight) return {x:0,y:0};
  return mobileZoomBounds(scale,frame.clientWidth,frame.clientHeight,img.naturalWidth,img.naturalHeight);
}
function renderInlineMobileZoom(scale,x=0,y=0) {
  if (!mobilePageHost || !mobilePageFrame) return;
  const z = Math.max(1,Math.min(3,scale));
  inlineZoom.scale = z <= 1.025 ? 1 : z;
  const limit = mobileZoomLimits();
  inlineZoom.x = Math.max(-limit.x,Math.min(limit.x,x));
  inlineZoom.y = Math.max(-limit.y,Math.min(limit.y,y));
  const active = inlineZoom.scale > 1;
  mobilePageHost.style.transform = active ? "translate3d("+inlineZoom.x+"px,"+inlineZoom.y+"px,0) scale("+inlineZoom.scale+")" : "";
  mobilePageFrame.classList.toggle("mobile-inline-zoomed",active);
  const controls = inlineZoom.controls;
  if (controls) {
    controls.reset.hidden = !active;
    controls.horizontal.hidden = !active || limit.x < 1;
    controls.vertical.hidden = !active || limit.y < 1;
    controls.horizontal.value = limit.x ? String(Math.round(100*(limit.x-inlineZoom.x)/(2*limit.x))) : "50";
    controls.vertical.value = limit.y ? String(Math.round(100*(limit.y-inlineZoom.y)/(2*limit.y))) : "50";
    controls.reset.textContent = "Reset "+Math.round(inlineZoom.scale*100)+"%";
  }
}
function resetInlineMobileZoom() {
  inlineZoom.gesture = null;
  inlineZoom.lastTap = null;
  renderInlineMobileZoom(1,0,0);
}
function freezeMobileNavigationForZoom() {
  if (mobileNavigationTimer) { window.clearTimeout(mobileNavigationTimer); mobileNavigationTimer = null; }
  if (mobileRequestedPage !== mobileCurrentPage) {
    ++mobileNavigationRequestId;
    mobileRequestedPage = mobileCurrentPage;
    if (pageStatus) pageStatus.textContent = "Page "+mobileCurrentPage+" of "+totalPages;
  }
  cancelMobileWarm();
}
function zoomInlineAt(scale,fx,fy) {
  const oldScale = inlineZoom.scale;
  const nextScale = Math.max(1,Math.min(3,scale));
  if (oldScale === 1 && nextScale > 1.025) freezeMobileNavigationForZoom();
  const ratio = nextScale / oldScale;
  renderInlineMobileZoom(nextScale,fx-(fx-inlineZoom.x)*ratio,fy-(fy-inlineZoom.y)*ratio);
}
function mobileInlineZoomReady() {
  const img = mobilePageHost?.querySelector("img");
  return !mobileLoadingPreview && !!(img?.naturalWidth && img.naturalHeight && !img.classList.contains("mobile-page-preview"));
}
function initialiseInlineMobileGestures() {
  const frame = mobilePageFrame;
  if (!isMobileViewer || !frame || frame.dataset.inlineGesturesReady === "true") return;
  frame.dataset.inlineGesturesReady = "true";
  const horizontal = document.createElement("input");
  horizontal.type = "range"; horizontal.min = "0"; horizontal.max = "100"; horizontal.value = "50";
  horizontal.className = "mobile-inline-pan-x"; horizontal.setAttribute("aria-label","Move horizontally across enlarged page");
  const vertical = document.createElement("input");
  vertical.type = "range"; vertical.min = "0"; vertical.max = "100"; vertical.value = "50";
  vertical.className = "mobile-inline-pan-y"; vertical.setAttribute("aria-label","Move vertically across enlarged page");
  const reset = document.createElement("button");
  reset.type = "button"; reset.className = "mobile-inline-reset"; reset.setAttribute("aria-label","Reset mobile page zoom");
  inlineZoom.controls = {horizontal,vertical,reset};
  for (const el of [horizontal,vertical,reset]) { el.hidden = true; frame.appendChild(el); }
  horizontal.addEventListener("input",()=>{ const max = mobileZoomLimits().x; renderInlineMobileZoom(inlineZoom.scale,max*(1-2*Number(horizontal.value)/100),inlineZoom.y); });
  vertical.addEventListener("input",()=>{ const max = mobileZoomLimits().y; renderInlineMobileZoom(inlineZoom.scale,inlineZoom.x,max*(1-2*Number(vertical.value)/100)); });
  reset.addEventListener("click",()=>{resetInlineMobileZoom(); scheduleMobileWarmAround(mobileCurrentPage,mobileLastDirection);});
  const onControl = target => !!target?.closest?.(".mobile-inline-pan-x,.mobile-inline-pan-y,.mobile-inline-reset");
  const interactive = target => !!target?.closest?.("button,a,input,select,textarea,[role=button]");
  const position = t => {const rect = frame.getBoundingClientRect(); return {x:t.clientX-rect.left-rect.width/2,y:t.clientY-rect.top-rect.height/2};};
  const pair = touches => {const a=position(touches[0]),b=position(touches[1]); return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};};
  const stop = e => {if(e.cancelable)e.preventDefault(); e.stopPropagation();};
  const blockClick = () => {inlineZoom.suppressClickUntil=Date.now()+350;};
  const beginPinch = e => {
    if (!mobileInlineZoomReady()) { inlineZoom.gesture={mode:"blocked"}; stop(e); return; }
    const p=pair(e.touches);
    inlineZoom.gesture={mode:"pinch",start:p,scale:inlineZoom.scale,x:inlineZoom.x,y:inlineZoom.y};
    inlineZoom.lastTap=null; blockClick(); stop(e);
  };
  frame.addEventListener("touchstart",e=>{
    if (onControl(e.target) || isImageZoomOpen()) return;
    if(e.touches.length===2){beginPinch(e);return;}
    if(e.touches.length!==1){inlineZoom.gesture={mode:"blocked"};stop(e);return;}
    const t=e.touches[0];
    inlineZoom.gesture={mode:inlineZoom.scale>1?"pan":"single",x:t.clientX,y:t.clientY,panX:inlineZoom.x,panY:inlineZoom.y,moved:false,interactive:interactive(e.target)};
  },{capture:true,passive:false});
  frame.addEventListener("touchmove",e=>{
    if (onControl(e.target) || isImageZoomOpen()) return;
    let g=inlineZoom.gesture;
    if(e.touches.length===2 && g?.mode!=="pinch"){beginPinch(e);g=inlineZoom.gesture;}
    if(!g)return;
    if(g.mode==="blocked"){stop(e);return;}
    if(g.mode==="pinch"){
      if(e.touches.length!==2){stop(e);return;}
      const pt=pair(e.touches), scale=Math.max(1,Math.min(3,g.scale*pt.d/g.start.d)), ratio=scale/g.scale;
      if(inlineZoom.scale===1 && scale>1.025)freezeMobileNavigationForZoom();
      renderInlineMobileZoom(scale,pt.x-(g.start.x-g.x)*ratio,pt.y-(g.start.y-g.y)*ratio);
      stop(e);return;
    }
    if(e.touches.length!==1)return;
    const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(Math.hypot(dx,dy)>10)g.moved=true;
    if(g.mode==="pan"){if(g.moved){renderInlineMobileZoom(inlineZoom.scale,g.panX+dx,g.panY+dy);stop(e);}return;}
    if(g.moved && Math.abs(dx)>Math.abs(dy)*1.15)stop(e);
  },{capture:true,passive:false});
  frame.addEventListener("touchend",e=>{
    if (onControl(e.target) || isImageZoomOpen()) return;
    const g=inlineZoom.gesture;
    if(!g)return;
    if(g.mode==="pinch" || g.mode==="blocked"){
      blockClick();stop(e);inlineZoom.lastTap=null;
      if(e.touches.length===1){const t=e.touches[0];inlineZoom.gesture={mode:inlineZoom.scale>1?"pan":"blocked",x:t.clientX,y:t.clientY,panX:inlineZoom.x,panY:inlineZoom.y,moved:true,interactive:false};}
      else if(e.touches.length===0){inlineZoom.gesture=null;if(inlineZoom.scale===1)scheduleMobileWarmAround(mobileCurrentPage,mobileLastDirection);}
      return;
    }
    if(e.touches.length)return;
    inlineZoom.gesture=null;
    const t=e.changedTouches[0];if(!t)return;
    const dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(g.mode==="pan" && (g.moved||Math.hypot(dx,dy)>10)){blockClick();inlineZoom.lastTap=null;stop(e);return;}
    if(g.mode==="single" && Math.abs(dx)>=45 && Math.abs(dx)>Math.abs(dy)*1.35){
      inlineZoom.lastTap=null;blockClick();stop(e);queueMobileRelativeNavigation(dx<0?1:-1);return;
    }
    if(g.moved || Math.hypot(dx,dy)>10 || g.interactive){inlineZoom.lastTap=null;return;}
    if(!mobileInlineZoomReady())return;
    const now=Date.now(),old=inlineZoom.lastTap;
    if(old && now-old.time<300 && Math.hypot(t.clientX-old.x,t.clientY-old.y)<30){
      const focal=position(t);inlineZoom.lastTap=null;blockClick();stop(e);
      if(inlineZoom.scale>1){resetInlineMobileZoom();scheduleMobileWarmAround(mobileCurrentPage,mobileLastDirection);}
      else zoomInlineAt(2,focal.x,focal.y);
    }else inlineZoom.lastTap={time:now,x:t.clientX,y:t.clientY};
  },{capture:true,passive:false});
  frame.addEventListener("touchcancel",()=>{inlineZoom.gesture=null;inlineZoom.lastTap=null;blockClick();},{capture:true,passive:true});
  frame.addEventListener("click",e=>{if(!onControl(e.target)&&Date.now()<inlineZoom.suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
}

function createMobileViewer() {
  if (!bookElement) {
    return;
  }

  bookElement.innerHTML =
    "";

  bookElement.classList.add(
    "mobile-book"
  );

  mobilePageFrame =
    document.createElement(
      "div"
    );

  mobilePageFrame.className =
    "mobile-page-frame";

  mobilePageHost =
    document.createElement(
      "div"
    );

  mobilePageHost.className =
    "mobile-page-host";

  mobilePageFrame.appendChild(
    mobilePageHost
  );

  bookElement.appendChild(
    mobilePageFrame
  );
  initialiseInlineMobileGestures();
}

async function prepareMobileCover() {
  return prepareMobileFallbackImage(1);
}

async function renderMobilePdfCanvas(
  pageNumber,
  {
    requestId = null,
    warmGeneration = null
  } = {}
) {
  const cached =
    getCachedMobileCanvas(
      pageNumber
    );

  if (cached) {
    return cached;
  }

  const pdfDocument =
    await ensureMobilePdfDocument();

  if (
    !mobileRenderStillWanted(
      requestId,
      warmGeneration
    )
  ) {
    return null;
  }

  const pdfPageNumber =
    brochurePageToPdfPage(
      pageNumber
    );

  if (
    pdfPageNumber < 1 ||
    pdfPageNumber >
      pdfDocument.numPages
  ) {
    throw new Error(
      `PDF page ${pdfPageNumber} is unavailable.`
    );
  }

  const pdfPage =
    await pdfDocument.getPage(
      pdfPageNumber
    );

  if (
    !mobileRenderStillWanted(
      requestId,
      warmGeneration
    )
  ) {
    try {
      pdfPage.cleanup();
    } catch (error) {}

    return null;
  }

  try {
    const rect =
      mobilePageFrame
        ?.getBoundingClientRect();

    const availableWidth =
      Math.max(
        1,
        rect?.width ||
        bookElement?.clientWidth ||
        window.innerWidth
      );

    const availableHeight =
      Math.max(
        1,
        rect?.height ||
        bookElement?.clientHeight ||
        window.innerHeight
      );

    const baseViewport =
      pdfPage.getViewport({
        scale: 1
      });

    const fitScale =
      Math.min(
        availableWidth /
          baseViewport.width,

        availableHeight /
          baseViewport.height
      );

    const outputScale =
      Math.min(
        window.devicePixelRatio ||
        1,
        2
      );

    const viewport =
      pdfPage.getViewport({
        scale:
          fitScale *
          outputScale
      });

    const canvas =
      document.createElement(
        "canvas"
      );

    canvas.className =
      "mobile-pdf-canvas";

    canvas.setAttribute(
      "role",
      "img"
    );

    canvas.setAttribute(
      "aria-label",
      `${getPageTitle(pageNumber)} — Keswick Discos Wedding Brochure`
    );

    canvas.width =
      Math.max(
        1,
        Math.ceil(
          viewport.width
        )
      );

    canvas.height =
      Math.max(
        1,
        Math.ceil(
          viewport.height
        )
      );

    canvas.style.width =
      `${viewport.width / outputScale}px`;

    canvas.style.height =
      `${viewport.height / outputScale}px`;

    const context =
      canvas.getContext(
        "2d",
        {
          alpha: false
        }
      );

    if (!context) {
      throw new Error(
        "Canvas rendering is not available."
      );
    }

    context.imageSmoothingEnabled =
      true;

    context.imageSmoothingQuality =
      "high";

    const renderTask =
      pdfPage.render({
        canvasContext:
          context,

        viewport,

        background:
          "rgb(255,255,255)"
      });

    mobilePdfRenderTask =
      renderTask;

    mobilePdfRenderPage =
      pageNumber;

    await renderTask.promise;

    if (
      !mobileRenderStillWanted(
        requestId,
        warmGeneration
      )
    ) {
      canvas.width =
        1;

      canvas.height =
        1;

      return null;
    }

    cacheMobileCanvas(
      pageNumber,
      canvas
    );

    return canvas;

  } catch (error) {
    if (
      !mobileRenderStillWanted(
        requestId,
        warmGeneration
      ) ||
      error?.name ===
        "RenderingCancelledException"
    ) {
      return null;
    }

    throw error;

  } finally {
    try {
      pdfPage.cleanup();
    } catch (error) {}

    if (
      mobilePdfRenderPage ===
      pageNumber
    ) {
      mobilePdfRenderTask =
        null;

      mobilePdfRenderPage =
        null;
    }
  }
}

// Mobile-only WebP assets; keep the desktop JPG as a fallback and for zoom.
const mobileImageCache = new Map();
const mobileImagePending = new Map();
const mobileImageVersion = "20261213-public11";
function mobileImagePath(pageNumber) {
  return `mobile-pages/page${pageNumber}.webp?v=${mobileImageVersion}`;
}
// Keep mobile image loads bounded. A foreground swipe promotes a pending prefetch.
function loadMobileImageWithin(image,source,timeoutMs) {
  return new Promise((resolve,reject)=>{
    let done=false, timer=null;
    const cleanup=()=>{
      if(timer!==null)window.clearTimeout(timer);
      image.removeEventListener("load",loaded);
      image.removeEventListener("error",failed);
    };
    const finish=(error)=>{
      if(done)return;
      done=true;cleanup();
      if(error){image.removeAttribute("src");reject(error);}
      else resolve(image);
    };
    const loaded=()=>image.naturalWidth>0?finish():finish(new Error("Image has no usable dimensions: "+source));
    const failed=()=>finish(new Error("Unable to load "+source));
    image.addEventListener("load",loaded);
    image.addEventListener("error",failed);
    timer=window.setTimeout(()=>finish(new Error("Image request timed out: "+source)),timeoutMs);
    image.src=source;
    if(image.complete)queueMicrotask(()=>{if(!done){if(image.naturalWidth>0)loaded();else failed();}});
  });
}
function makeMobileImage(pageNumber,priority) {
  const image=new Image();
  image.className="mobile-page-image";
  image.alt=getPageTitle(pageNumber)+" — Keswick Discos Wedding Brochure";
  image.decoding="async";
  image.loading="eager";
  image.fetchPriority=priority;
  image.draggable=false;
  return image;
}
async function prepareMobileFallbackImage(pageNumber,background=false) {
  const cached=mobileImageCache.get(pageNumber);
  if(cached){
    mobileImageCache.delete(pageNumber);
    mobileImageCache.set(pageNumber,cached);
    return cached;
  }
  const existing=mobileImagePending.get(pageNumber);
  if(existing){
    if(!background){
      existing.foreground=true;
      existing.image.fetchPriority="high";
    }
    return existing.promise;
  }
  const entry={foreground:!background,image:makeMobileImage(pageNumber,background?"auto":"high"),promise:null};
  const work=(async()=>{
    try {
      await loadMobileImageWithin(entry.image,mobileImagePath(pageNumber),6000);
    } catch(error) {
      if(!entry.foreground)throw error;
      entry.image=makeMobileImage(pageNumber,"high");
      await loadMobileImageWithin(entry.image,imagePath(pageNumber),7000);
    }
    mobileImageCache.set(pageNumber,entry.image);
    while(mobileImageCache.size>5)mobileImageCache.delete(mobileImageCache.keys().next().value);
    return entry.image;
  })();
  entry.promise=work;
  mobileImagePending.set(pageNumber,entry);
  try{return await work;}
  finally{if(mobileImagePending.get(pageNumber)===entry)mobileImagePending.delete(pageNumber);}
}

async function prepareMobilePdfWithFallback(
  pageNumber,
  requestId
) {
  const cached =
    getCachedMobileCanvas(
      pageNumber
    );

  if (cached) {
    return cached;
  }

  let timeoutId =
    null;

  try {
    const timeout =
      new Promise(
        (
          resolve,
          reject
        ) => {
          timeoutId =
            window.setTimeout(
              () => {
                cancelActiveMobilePdfWork();

                reject(
                  new Error(
                    `PDF page ${pageNumber} took too long to render.`
                  )
                );
              },
              MOBILE_PDF_TIMEOUT_MS
            );
        }
      );

    return await Promise.race([
      renderMobilePdfCanvas(
        pageNumber,
        {
          requestId
        }
      ),
      timeout
    ]);

  } catch (error) {
    if (
      requestId !==
      mobileNavigationRequestId
    ) {
      return null;
    }

    console.warn(
      `PDF.js fallback used for page ${pageNumber}:`,
      error
    );

    cancelActiveMobilePdfWork();

    return prepareMobileFallbackImage(
      pageNumber
    );

  } finally {
    if (
      timeoutId !==
      null
    ) {
      window.clearTimeout(
        timeoutId
      );
    }
  }
}

async function warmMobilePdfPage(
  pageNumber,
  generation
) {
  if (
    !validPageNumber(
      pageNumber
    ) ||
    pageNumber === 1 ||
    isDirectImagePage(
      pageNumber
    ) ||
    generation !==
      mobileWarmGeneration ||
    getCachedMobileCanvas(
      pageNumber
    )
  ) {
    return;
  }

  try {
    await renderMobilePdfCanvas(
      pageNumber,
      {
        warmGeneration:
          generation
      }
    );

  } catch (error) {
    if (
      generation ===
      mobileWarmGeneration
    ) {
      console.warn(
        `Unable to warm PDF page ${pageNumber}:`,
        error
      );
    }
  }
}

// Mobile image-only viewer: prefetch just the next page in reading direction.
function scheduleMobileWarmAround(pageNumber, direction = mobileLastDirection) {
  cancelMobileWarm();
  if (!isMobileViewer || navigator.connection?.saveData) return;
  const generation = mobileWarmGeneration;
  const step = direction >= 0 ? 1 : -1;
  const candidates = [pageNumber + step, pageNumber + 2 * step, pageNumber - step];
  mobileWarmTimer = window.setTimeout(async () => {
    mobileWarmTimer = null;
    for (const candidate of candidates) {
      if (generation !== mobileWarmGeneration) return;
      if (!validPageNumber(candidate)) continue;
      try { await prepareMobileFallbackImage(candidate, true); } catch (error) {}
    }
  }, 40);
}

async function primeMobilePdfPage(
  pageNumber
) {
  try {
    await ensureMobilePdfDocument();

    if (
      !getCachedMobileCanvas(
        pageNumber
      )
    ) {
      await renderMobilePdfCanvas(
        pageNumber
      );
    }

    return true;

  } catch (error) {
    console.warn(
      "Unable to prime mobile PDF reader:",
      error
    );

    return false;
  }
}

// Keep the existing readable page visible until the delayed preview is ready.
// The preview does not change the committed page or enable zoom/hotspots.
let mobileLoadingPreview=null;
function clearMobileLoadingPreview(){
  if(mobileLoadingPreview){
    mobileLoadingPreview.remove();
    mobileLoadingPreview=null;
  }
}
function scheduleMobileLoadingPreview(pageNumber,requestId){
  if(!mobilePageFrame || pageNumber===mobileCurrentPage)return null;
  return window.setTimeout(()=>{
    if(requestId!==mobileNavigationRequestId || pageNumber!==mobileRequestedPage)return;
    const image=new Image();
    image.className="mobile-loading-preview";
    image.alt="Loading "+getPageTitle(pageNumber);
    image.fetchPriority="high";
    image.decoding="async";
    image.onload=()=>{
      if(requestId!==mobileNavigationRequestId || pageNumber!==mobileRequestedPage || pageNumber===mobileCurrentPage || isImageZoomOpen() || inlineZoom.scale>1)return;
      clearMobileLoadingPreview();
      mobileLoadingPreview=image;
      mobilePageFrame.appendChild(image);
    };
    image.src=thumbnailPath(pageNumber);
  },350);
}

async function commitMobilePageRequest(
  pageNumber,
  requestId,
  {
    initial = false,
    playSound = false
  } = {}
) {
  if (!mobilePageHost) {
    return false;
  }

  const safePage =
    clampPageNumber(
      pageNumber
    );

  if (
    pageStatus &&
    !initial
  ) {
    pageStatus.textContent =
      `Loading page ${safePage}…`;
  }

  clearMobileLoadingPreview();
  const previewTimer = initial ? null : scheduleMobileLoadingPreview(safePage,requestId);
  let preparedNode =
    null;

  try {
    preparedNode =
      safePage === 1
        ? await prepareMobileCover()
        : isDirectImagePage(
            safePage
          )
          ? await prepareMobileFallbackImage(
              safePage
            )
          : await prepareMobilePdfWithFallback(
              safePage,
              requestId
            );

  } catch (error) {
    console.error(
      `Unable to prepare page ${safePage}:`,
      error
    );

    if (requestId === mobileNavigationRequestId) {
      clearMobileLoadingPreview();
      mobileRequestedPage = mobileCurrentPage;
      if (pageStatus) pageStatus.textContent = `Page ${safePage} could not load — swipe again to retry`;
      scheduleMobileWarmAround(mobileCurrentPage,mobileLastDirection);
    }
    if (initial) throw error;
    return false;
  } finally {
    if (previewTimer !== null) window.clearTimeout(previewTimer);
  }

  if (
    !preparedNode ||
    requestId !==
      mobileNavigationRequestId ||
    safePage !==
      mobileRequestedPage
  ) {
    return false;
  }

  mountMobilePageNode(
    safePage,
    preparedNode
  );

  mobileCurrentPage =
    safePage;

  updateInterface(
    safePage - 1
  );

  updateUrlPage(
    safePage
  );

  scheduleMobileWarmAround(
    safePage,
    mobileLastDirection
  );

  if (
    mobileThumbnailTrayOpen
  ) {
    trimThumbnailMemory(
      mobileThumbnailContainer,
      ".mobile-thumbnail-button"
    );

    centreThumbnail(
      mobileThumbnailContainer,
      ".mobile-thumbnail-button",
      safePage - 1,
      initial
        ? "auto"
        : "smooth"
    );
  }

  if (
    playSound
  ) {
    playPageTurnSound();
  }

  return true;
}

async function showMobilePage(
  pageNumber,
  initial = false,
  playSound = false
) {
  clearMobileLoadingPreview();
  resetInlineMobileZoom();
  const safePage =
    clampPageNumber(
      pageNumber
    );

  if (
    mobileNavigationTimer
  ) {
    window.clearTimeout(
      mobileNavigationTimer
    );

    mobileNavigationTimer =
      null;
  }

  cancelMobileWarm();

  cancelActiveMobilePdfWork();

  mobileLastDirection =
    safePage >=
      mobileRequestedPage
      ? 1
      : -1;

  mobileRequestedPage =
    safePage;

  const requestId =
    ++mobileNavigationRequestId;

  return commitMobilePageRequest(
    safePage,
    requestId,
    {
      initial,
      playSound
    }
  );
}

function queueMobileRelativeNavigation(
  delta
) {
  if (
    isImageZoomOpen() ||
    mobileSwipeLocked
  ) {
    return;
  }

  clearMobileLoadingPreview();
  resetInlineMobileZoom();
  const basePage =
    clampPageNumber(
      mobileRequestedPage ||
      mobileCurrentPage
    );

  const targetPage =
    clampPageNumber(
      basePage +
      delta
    );

  if (
    targetPage ===
    basePage
  ) {
    return;
  }

  mobileLastDirection =
    delta >= 0
      ? 1
      : -1;

  mobileRequestedPage =
    targetPage;

  const requestId =
    ++mobileNavigationRequestId;

  cancelMobileWarm();

  cancelActiveMobilePdfWork();

  if (
    mobileNavigationTimer
  ) {
    window.clearTimeout(
      mobileNavigationTimer
    );

    mobileNavigationTimer =
      null;
  }

  const cached = mobileImageCache.get(targetPage) || getCachedMobileCanvas(targetPage);

  if (cached) {
    mountMobilePageNode(
      targetPage,
      cached
    );

    mobileCurrentPage =
      targetPage;

    updateInterface(
      targetPage - 1
    );

    updateUrlPage(
      targetPage
    );

    playPageTurnSound();

    scheduleMobileWarmAround(
      targetPage,
      mobileLastDirection
    );

    return;
  }

  if (
    pageStatus
  ) {
    pageStatus.textContent =
      `Loading page ${targetPage}…`;
  }

  mobileNavigationTimer =
    window.setTimeout(
      () => {
        mobileNavigationTimer =
          null;

        void commitMobilePageRequest(
          targetPage,
          requestId,
          {
            initial: false,
            playSound: true
          }
        );
      },
      45
    );
}

window.addEventListener(
  "pagehide",
  () => {
    cancelMobileWarm();

    cancelActiveMobilePdfWork();

    cancelZoomPdfRender();

    if (
      mobilePdfDocument
    ) {
      try {
        void mobilePdfDocument.destroy();
      } catch (error) {}

    } else if (
      mobilePdfLoadingTask
    ) {
      try {
        void mobilePdfLoadingTask.destroy();
      } catch (error) {}
    }

    mobilePdfDocument =
      null;

    mobilePdfDocumentPromise =
      null;

    mobilePdfLoadingTask =
      null;

    clearMobileRenderedCache();

    mobileThumbnailPrimePromises.clear();
  }
);


/* =========================================================
   NAVIGATION
   ========================================================= */

async function goToPage(
  pageNumber
) {
  if (
    isImageZoomOpen()
  ) {
    return;
  }

  const safePage =
    clampPageNumber(
      pageNumber
    );

  if (
    isMobileViewer
  ) {
    if (
      safePage ===
        mobileRequestedPage &&
      safePage ===
        mobileCurrentPage
    ) {
      return;
    }

    await showMobilePage(
      safePage,
      false,
      true
    );

    return;
  }

  if (
    navigationLocked ||
    !pageFlip
  ) {
    return;
  }

  navigationLocked =
    true;

  try {
    await Promise.all([
      ensureDesktopPageLoaded(
        safePage
      ),

      ensureDesktopPageLoaded(
        safePage - 1
      ),

      ensureDesktopPageLoaded(
        safePage + 1
      )
    ]);

    pageFlip.turnToPage(
      safePage - 1
    );

    preloadDesktopAround(
      safePage
    );

  } finally {
    window.setTimeout(
      () => {
        navigationLocked =
          false;
      },
      180
    );
  }
}

async function goPrevious() {
  if (
    isImageZoomOpen()
  ) {
    return;
  }

  if (
    isMobileViewer
  ) {
    queueMobileRelativeNavigation(
      -1
    );

    return;
  }

  if (
    navigationLocked ||
    !pageFlip
  ) {
    return;
  }

  const current =
    getCurrentPageNumber();

  const target =
    clampPageNumber(
      current - 1
    );

  if (
    target ===
    current
  ) {
    return;
  }

  navigationLocked =
    true;

  try {
    await Promise.all([
      ensureDesktopPageLoaded(target),
      ensureDesktopPageLoaded(target - 1),
      ensureDesktopPageLoaded(target - 2)
    ]);

    pageFlip.flipPrev();

    preloadDesktopAround(
      target
    );

  } finally {
    window.setTimeout(
      () => {
        navigationLocked =
          false;
      },
      pageTurnLockTime
    );
  }
}

async function goNext() {
  if (
    isImageZoomOpen()
  ) {
    return;
  }

  if (
    isMobileViewer
  ) {
    queueMobileRelativeNavigation(
      1
    );

    return;
  }

  if (
    navigationLocked ||
    !pageFlip
  ) {
    return;
  }

  const current =
    getCurrentPageNumber();

  const target =
    clampPageNumber(
      current + 1
    );

  if (
    target ===
    current
  ) {
    return;
  }

  navigationLocked =
    true;

  try {
    await Promise.all([
      ensureDesktopPageLoaded(target),
      ensureDesktopPageLoaded(target + 1),
      ensureDesktopPageLoaded(target + 2)
    ]);

    pageFlip.flipNext();

    preloadDesktopAround(
      target
    );

  } finally {
    window.setTimeout(
      () => {
        navigationLocked =
          false;
      },
      pageTurnLockTime
    );
  }
}


/* =========================================================
   INTERFACE
   ========================================================= */

function updateInterface(
  pageIndex
) {
  const page =
    clampPageNumber(
      pageIndex + 1
    );

  if (
    pageStatus
  ) {
    pageStatus.textContent =
      `Page ${page} of ${totalPages}`;
  }

  if (
    pageProgress
  ) {
    pageProgress.style.width =
      `${(page / totalPages) * 100}%`;
  }

  if (
    previousButton
  ) {
    previousButton.disabled =
      pageIndex <= 0;
  }

  if (
    nextButton
  ) {
    nextButton.disabled =
      pageIndex >=
      totalPages - 1;
  }

  if (
    edgePrevious
  ) {
    edgePrevious.disabled =
      pageIndex <= 0;
  }

  if (
    edgeNext
  ) {
    edgeNext.disabled =
      pageIndex >=
      totalPages - 1;
  }

  document
    .querySelectorAll(
      ".thumbnail-button, .mobile-thumbnail-button, .contents-button"
    )
    .forEach(
      (button) => {
        button.classList.toggle(
          "active",
          Number(
            button.dataset.pageIndex
          ) === pageIndex
        );
      }
    );
}


/* =========================================================
   DEDICATED ZOOM READER
   ========================================================= */

const ZOOM_MIN =
  1;

const ZOOM_MAX =
  4;

const ZOOM_STEP =
  0.5;

const ZOOM_PDF_OUTPUT_SCALE =
  4;

let zoomScale =
  1;

let zoomBaseWidth =
  0;

let zoomBaseHeight =
  0;

let zoomGeometry =
  null;

let pinchStartDistance =
  0;

let pinchStartScale =
  1;

let pinchActive =
  false;

let imageZoomRequestId =
  0;

let imageZoomPageNumber =
  1;

let zoomContentKind =
  "none";

let zoomSourceWidth =
  0;

let zoomSourceHeight =
  0;

let zoomPdfRenderTask =
  null;

let zoomPdfRenderPage =
  null;

function touchDistance(
  touches
) {
  const first =
    touches[0];

  const second =
    touches[1];

  return Math.hypot(
    second.clientX -
      first.clientX,

    second.clientY -
      first.clientY
  );
}

function touchMidpoint(
  touches,
  rect
) {
  return {
    x:
      (
        touches[0].clientX +
        touches[1].clientX
      ) /
      2 -
      rect.left,

    y:
      (
        touches[0].clientY +
        touches[1].clientY
      ) /
      2 -
      rect.top
  };
}

function waitForReadyImage(
  image,
  source
) {
  return new Promise(
    (
      resolve,
      reject
    ) => {
      let settled =
        false;

      const cleanup =
        () => {
          image.removeEventListener(
            "load",
            loaded
          );

          image.removeEventListener(
            "error",
            failed
          );
        };

      const loaded =
        async () => {
          if (
            settled
          ) {
            return;
          }

          settled =
            true;

          cleanup();

          try {
            if (
              typeof image.decode ===
              "function"
            ) {
              await image.decode();
            }
          } catch (error) {}

          if (
            image.naturalWidth >
            0
          ) {
            resolve(
              image
            );

          } else {
            reject(
              new Error(
                "Image loaded without usable dimensions."
              )
            );
          }
        };

      const failed =
        () => {
          if (
            settled
          ) {
            return;
          }

          settled =
            true;

          cleanup();

          reject(
            new Error(
              `Unable to load ${source}`
            )
          );
        };

      image.addEventListener(
        "load",
        loaded
      );

      image.addEventListener(
        "error",
        failed
      );

      image.src =
        source;

      if (
        image.complete
      ) {
        window.queueMicrotask(
          () => {
            if (
              image.naturalWidth >
              0
            ) {
              void loaded();

            } else {
              failed();
            }
          }
        );
      }
    }
  );
}

function getActiveZoomElement() {
  if (
    zoomContentKind === "pdf"
  ) {
    return zoomPdfCanvas;
  }

  if (
    zoomContentKind === "image"
  ) {
    return zoomPageImage;
  }

  return null;
}

function setZoomContentKind(
  kind
) {
  zoomContentKind =
    kind;

  if (
    zoomPageImage
  ) {
    zoomPageImage.hidden =
      kind !== "image";
  }

  if (
    zoomPdfCanvas
  ) {
    zoomPdfCanvas.hidden =
      kind !== "pdf";
  }
}

function cancelZoomPdfRender() {
  if (
    zoomPdfRenderTask
  ) {
    try {
      zoomPdfRenderTask.cancel();
    } catch (error) {}

    zoomPdfRenderTask =
      null;

    zoomPdfRenderPage =
      null;
  }
}

function clearZoomPdfCanvas() {
  if (
    !zoomPdfCanvas
  ) {
    return;
  }

  zoomPdfCanvas.removeAttribute(
    "style"
  );

  zoomPdfCanvas.width =
    1;

  zoomPdfCanvas.height =
    1;

  zoomPdfCanvas.setAttribute(
    "aria-label",
    ""
  );

  zoomPdfCanvas.hidden =
    true;
}

function calculateZoomBaseSize() {
  if (
    !imageZoomScroll ||
    !zoomSourceWidth ||
    !zoomSourceHeight
  ) {
    return;
  }

  const viewportWidth =
    imageZoomScroll.clientWidth;

  const viewportHeight =
    imageZoomScroll.clientHeight;

  const fit =
    Math.min(
      viewportWidth /
        zoomSourceWidth,

      viewportHeight /
        zoomSourceHeight
    );

  zoomBaseWidth =
    Math.max(
      1,
      zoomSourceWidth *
      fit
    );

  zoomBaseHeight =
    Math.max(
      1,
      zoomSourceHeight *
      fit
    );
}

function getGeometryForScale(
  scale
) {
  const viewportWidth =
    imageZoomScroll.clientWidth;

  const viewportHeight =
    imageZoomScroll.clientHeight;

  const imageWidth =
    zoomBaseWidth *
    scale;

  const imageHeight =
    zoomBaseHeight *
    scale;

  const canvasWidth =
    Math.max(
      viewportWidth,
      imageWidth
    );

  const canvasHeight =
    Math.max(
      viewportHeight,
      imageHeight
    );

  const imageLeft =
    Math.max(
      0,
      (
        canvasWidth -
        imageWidth
      ) /
      2
    );

  const imageTop =
    Math.max(
      0,
      (
        canvasHeight -
        imageHeight
      ) /
      2
    );

  return {
    viewportWidth,
    viewportHeight,
    imageWidth,
    imageHeight,
    canvasWidth,
    canvasHeight,
    imageLeft,
    imageTop
  };
}

function renderZoomScale(
  scale,
  focalX = null,
  focalY = null
) {
  const activeElement =
    getActiveZoomElement();

  if (
    !imageZoomScroll ||
    !imageZoomCanvas ||
    !activeElement ||
    !zoomBaseWidth ||
    !zoomBaseHeight
  ) {
    return;
  }

  const oldGeometry =
    zoomGeometry ||
    getGeometryForScale(
      zoomScale
    );

  const oldScrollLeft =
    imageZoomScroll.scrollLeft;

  const oldScrollTop =
    imageZoomScroll.scrollTop;

  const focusX =
    focalX ??
    oldGeometry.viewportWidth /
    2;

  const focusY =
    focalY ??
    oldGeometry.viewportHeight /
    2;

  const ratioX =
    clamp(
      (
        oldScrollLeft +
        focusX -
        oldGeometry.imageLeft
      ) /
      Math.max(
        1,
        oldGeometry.imageWidth
      ),
      0,
      1
    );

  const ratioY =
    clamp(
      (
        oldScrollTop +
        focusY -
        oldGeometry.imageTop
      ) /
      Math.max(
        1,
        oldGeometry.imageHeight
      ),
      0,
      1
    );

  zoomScale =
    clamp(
      scale,
      ZOOM_MIN,
      ZOOM_MAX
    );

  const next =
    getGeometryForScale(
      zoomScale
    );

  zoomGeometry =
    next;

  imageZoomCanvas.style.width =
    `${next.canvasWidth}px`;

  imageZoomCanvas.style.height =
    `${next.canvasHeight}px`;

  activeElement.style.width =
    `${next.imageWidth}px`;

  activeElement.style.height =
    `${next.imageHeight}px`;

  activeElement.style.left =
    `${next.imageLeft}px`;

  activeElement.style.top =
    `${next.imageTop}px`;

  window.requestAnimationFrame(
    () => {
      imageZoomScroll.scrollLeft =
        next.imageLeft +
        ratioX *
        next.imageWidth -
        focusX;

      imageZoomScroll.scrollTop =
        next.imageTop +
        ratioY *
        next.imageHeight -
        focusY;
    }
  );

  imageZoomScroll.classList.toggle(
    "is-zoomed",
    zoomScale > 1.01
  );

  if (
    zoomOutButton
  ) {
    zoomOutButton.disabled =
      zoomScale <=
      ZOOM_MIN +
      0.01;
  }

  if (
    zoomInButton
  ) {
    zoomInButton.disabled =
      zoomScale >=
      ZOOM_MAX -
      0.01;
  }
}

function resetImageZoom() {
  if (
    !imageZoomScroll
  ) {
    return;
  }

  zoomScale =
    1;

  calculateZoomBaseSize();

  zoomGeometry =
    null;

  renderZoomScale(
    1
  );

  window.requestAnimationFrame(
    () => {
      imageZoomScroll.scrollLeft =
        0;

      imageZoomScroll.scrollTop =
        0;
    }
  );
}

function zoomIn() {
  renderZoomScale(
    zoomScale +
    ZOOM_STEP
  );
}

function zoomOut() {
  renderZoomScale(
    zoomScale -
    ZOOM_STEP
  );
}

function initialiseNativeZoomGestures() {
  if (
    !imageZoomScroll ||
    imageZoomScroll.dataset.zoomGesturesReady ===
      "true"
  ) {
    return;
  }

  imageZoomScroll.dataset.zoomGesturesReady =
    "true";

  imageZoomScroll.addEventListener(
    "touchstart",
    (event) => {
      if (
        !isImageZoomOpen() ||
        event.touches.length !==
        2
      ) {
        return;
      }

      pinchActive =
        true;

      pinchStartDistance =
        Math.max(
          1,
          touchDistance(
            event.touches
          )
        );

      pinchStartScale =
        zoomScale;
    },
    {
      passive: true
    }
  );

  imageZoomScroll.addEventListener(
    "touchmove",
    (event) => {
      if (
        !isImageZoomOpen() ||
        !pinchActive ||
        event.touches.length !==
        2
      ) {
        return;
      }

      event.preventDefault();

      const rect =
        imageZoomScroll.getBoundingClientRect();

      const midpoint =
        touchMidpoint(
          event.touches,
          rect
        );

      const distance =
        Math.max(
          1,
          touchDistance(
            event.touches
          )
        );

      const targetScale =
        pinchStartScale *
        (
          distance /
          pinchStartDistance
        );

      renderZoomScale(
        targetScale,
        midpoint.x,
        midpoint.y
      );
    },
    {
      passive: false
    }
  );

  imageZoomScroll.addEventListener(
    "touchend",
    (event) => {
      if (
        event.touches.length <
        2
      ) {
        pinchActive =
          false;
      }
    },
    {
      passive: true
    }
  );

  imageZoomScroll.addEventListener(
    "touchcancel",
    () => {
      pinchActive =
        false;
    },
    {
      passive: true
    }
  );

  imageZoomScroll.addEventListener(
    "wheel",
    (event) => {
      if (
        !isImageZoomOpen()
      ) {
        return;
      }

      event.preventDefault();

      const rect =
        imageZoomScroll.getBoundingClientRect();

      const focalX =
        event.clientX -
        rect.left;

      const focalY =
        event.clientY -
        rect.top;

      const direction =
        event.deltaY < 0
          ? 1
          : -1;

      renderZoomScale(
        zoomScale +
        direction *
        0.25,
        focalX,
        focalY
      );
    },
    {
      passive: false
    }
  );
}

async function renderZoomCover(
  pageNumber,
  requestId
) {
  if (
    !zoomPageImage
  ) {
    return false;
  }

  setZoomContentKind(
    "image"
  );

  zoomPageImage.onload =
    null;

  zoomPageImage.onerror =
    null;

  zoomPageImage.removeAttribute(
    "src"
  );

  zoomPageImage.removeAttribute(
    "style"
  );

  zoomPageImage.alt =
    "";

  zoomPageImage.decoding =
    "async";

  zoomPageImage.loading =
    "eager";

  zoomPageImage.fetchPriority =
    "high";

  return new Promise(
    (resolve) => {
      zoomPageImage.onload =
        async () => {
          if (
            requestId !==
              imageZoomRequestId ||
            !isImageZoomOpen() ||
            imageZoomPageNumber !==
              pageNumber
          ) {
            resolve(
              false
            );

            return;
          }

          zoomSourceWidth =
            zoomPageImage.naturalWidth;

          zoomSourceHeight =
            zoomPageImage.naturalHeight;

          zoomPageImage.alt =
            `${getPageTitle(pageNumber)} — enlarged brochure page`;

          if (
            zoomViewerStatus
          ) {
            zoomViewerStatus.textContent =
              `Page ${pageNumber} of ${totalPages}`;
          }

          await waitForTwoFrames();

          if (
            requestId !==
              imageZoomRequestId ||
            !isImageZoomOpen()
          ) {
            resolve(
              false
            );

            return;
          }

          resetImageZoom();

          resolve(
            true
          );
        };

      zoomPageImage.onerror =
        () => {
          if (
            requestId ===
              imageZoomRequestId &&
            isImageZoomOpen()
          ) {
            if (
              zoomViewerStatus
            ) {
              zoomViewerStatus.textContent =
                `Unable to load page ${pageNumber}`;
            }
          }

          resolve(
            false
          );
        };

      zoomPageImage.src =
        imagePath(
          pageNumber
        );
    }
  );
}

async function renderZoomPdf(
  pageNumber,
  requestId
) {
  if (
    !zoomPdfCanvas ||
    !imageZoomScroll
  ) {
    return false;
  }

  cancelZoomPdfRender();

  setZoomContentKind(
    "none"
  );

  clearZoomPdfCanvas();

  const pdfDocument =
    await ensureMobilePdfDocument();

  if (
    requestId !==
      imageZoomRequestId ||
    !isImageZoomOpen() ||
    imageZoomPageNumber !==
      pageNumber
  ) {
    return false;
  }

  const pdfPageNumber =
    brochurePageToPdfPage(
      pageNumber
    );

  if (
    pdfPageNumber < 1 ||
    pdfPageNumber >
      pdfDocument.numPages
  ) {
    throw new Error(
      `PDF page ${pdfPageNumber} is unavailable.`
    );
  }

  const pdfPage =
    await pdfDocument.getPage(
      pdfPageNumber
    );

  try {
    await waitForTwoFrames();

    if (
      requestId !==
        imageZoomRequestId ||
      !isImageZoomOpen() ||
      imageZoomPageNumber !==
        pageNumber
    ) {
      return false;
    }

    const viewportWidth =
      Math.max(
        1,
        imageZoomScroll.clientWidth
      );

    const viewportHeight =
      Math.max(
        1,
        imageZoomScroll.clientHeight
      );

    const baseViewport =
      pdfPage.getViewport({
        scale: 1
      });

    const fitScale =
      Math.min(
        viewportWidth /
          baseViewport.width,

        viewportHeight /
          baseViewport.height
      );

    const renderViewport =
      pdfPage.getViewport({
        scale:
          fitScale *
          ZOOM_PDF_OUTPUT_SCALE
      });

    zoomPdfCanvas.width =
      Math.max(
        1,
        Math.ceil(
          renderViewport.width
        )
      );

    zoomPdfCanvas.height =
      Math.max(
        1,
        Math.ceil(
          renderViewport.height
        )
      );

    zoomPdfCanvas.removeAttribute(
      "style"
    );

    zoomPdfCanvas.setAttribute(
      "role",
      "img"
    );

    zoomPdfCanvas.setAttribute(
      "aria-label",
      `${getPageTitle(pageNumber)} — enlarged brochure page`
    );

    const context =
      zoomPdfCanvas.getContext(
        "2d",
        {
          alpha: false
        }
      );

    if (
      !context
    ) {
      throw new Error(
        "Zoom canvas rendering is not available."
      );
    }

    context.imageSmoothingEnabled =
      true;

    context.imageSmoothingQuality =
      "high";

    const renderTask =
      pdfPage.render({
        canvasContext:
          context,

        viewport:
          renderViewport,

        background:
          "rgb(255,255,255)"
      });

    zoomPdfRenderTask =
      renderTask;

    zoomPdfRenderPage =
      pageNumber;

    await renderTask.promise;

    if (
      requestId !==
        imageZoomRequestId ||
      !isImageZoomOpen() ||
      imageZoomPageNumber !==
        pageNumber
    ) {
      clearZoomPdfCanvas();

      return false;
    }

    zoomSourceWidth =
      zoomPdfCanvas.width;

    zoomSourceHeight =
      zoomPdfCanvas.height;

    setZoomContentKind(
      "pdf"
    );

    if (
      zoomViewerStatus
    ) {
      zoomViewerStatus.textContent =
        `Page ${pageNumber} of ${totalPages}`;
    }

    resetImageZoom();

    return true;

  } catch (error) {
    if (
      error?.name ===
        "RenderingCancelledException"
    ) {
      return false;
    }

    throw error;

  } finally {
    try {
      pdfPage.cleanup();
    } catch (error) {}

    if (
      zoomPdfRenderPage ===
        pageNumber
    ) {
      zoomPdfRenderTask =
        null;

      zoomPdfRenderPage =
        null;
    }
  }
}

async function openImageZoomViewer() {
  if (
    !imageZoomViewer ||
    !zoomPageImage ||
    !zoomPdfCanvas ||
    isImageZoomOpen()
  ) {
    return;
  }

  if (isMobileViewer) {
    clearMobileLoadingPreview();
    resetInlineMobileZoom();
    freezeMobileNavigationForZoom();
  }
  closeMobileThumbnailTray(
    true
  );

  closeAllPanels();

  const currentPage =
    isMobileViewer
      ? clampPageNumber(
          mobileRequestedPage ||
          mobileCurrentPage
        )
      : getCurrentPageNumber();

  const requestId =
    ++imageZoomRequestId;

  imageZoomPageNumber =
    currentPage;

  mobileSwipeLocked =
    true;

  pinchActive =
    false;

  zoomScale =
    1;

  zoomGeometry =
    null;

  zoomBaseWidth =
    0;

  zoomBaseHeight =
    0;

  zoomSourceWidth =
    0;

  zoomSourceHeight =
    0;

  cancelMobileWarm();

  if (
    mobilePdfRenderTask &&
    mobilePdfRenderPage !==
      currentPage
  ) {
    cancelActiveMobilePdfWork();
  }

  cancelZoomPdfRender();

  clearZoomPdfCanvas();

  if (
    zoomPageImage
  ) {
    zoomPageImage.onload =
      null;

    zoomPageImage.onerror =
      null;

    zoomPageImage.removeAttribute(
      "src"
    );

    zoomPageImage.removeAttribute(
      "style"
    );

    zoomPageImage.alt =
      "";

    zoomPageImage.hidden =
      true;
  }

  setZoomContentKind(
    "none"
  );

  imageZoomCanvas?.removeAttribute(
    "style"
  );

  if (
    imageZoomScroll
  ) {
    imageZoomScroll.classList.remove(
      "is-zoomed"
    );

    imageZoomScroll.scrollLeft =
      0;

    imageZoomScroll.scrollTop =
      0;
  }

  if (
    zoomViewerStatus
  ) {
    zoomViewerStatus.textContent =
      `Loading page ${currentPage}…`;
  }

  imageZoomViewer.hidden =
    false;

  document.body.classList.add(
    "zoom-viewer-open"
  );

  initialiseNativeZoomGestures();

  try {
    if (
      currentPage === 1 ||
      isDirectImagePage(
        currentPage
      )
    ) {
      await renderZoomCover(
        currentPage,
        requestId
      );

    } else {
      await renderZoomPdf(
        currentPage,
        requestId
      );
    }

  } catch (error) {
    if (
      requestId !==
        imageZoomRequestId ||
      !isImageZoomOpen()
    ) {
      return;
    }

    console.error(
      `Unable to open enlarged page ${currentPage}:`,
      error
    );

    setZoomContentKind(
      "none"
    );

    if (
      zoomViewerStatus
    ) {
      zoomViewerStatus.textContent =
        `Unable to load page ${currentPage}`;
    }
  }
}

function closeImageZoomViewer() {
  if (
    !imageZoomViewer
  ) {
    return;
  }

  imageZoomRequestId +=
    1;

  imageZoomPageNumber =
    1;

  pinchActive =
    false;

  zoomScale =
    1;

  zoomGeometry =
    null;

  zoomBaseWidth =
    0;

  zoomBaseHeight =
    0;

  zoomSourceWidth =
    0;

  zoomSourceHeight =
    0;

  cancelZoomPdfRender();

  clearZoomPdfCanvas();

  if (
    zoomPageImage
  ) {
    zoomPageImage.onload =
      null;

    zoomPageImage.onerror =
      null;

    zoomPageImage.removeAttribute(
      "src"
    );

    zoomPageImage.removeAttribute(
      "style"
    );

    zoomPageImage.alt =
      "";

    zoomPageImage.hidden =
      true;
  }

  setZoomContentKind(
    "none"
  );

  imageZoomViewer.hidden =
    true;

  document.body.classList.remove(
    "zoom-viewer-open"
  );

  imageZoomCanvas?.removeAttribute(
    "style"
  );

  if (
    imageZoomScroll
  ) {
    imageZoomScroll.classList.remove(
      "is-zoomed"
    );

    imageZoomScroll.scrollLeft =
      0;

    imageZoomScroll.scrollTop =
      0;
  }

  mobileSwipeLocked =
    false;
}


/* =========================================================
   ZOOM TOOLBAR INPUT SHIELD
   ========================================================= */

function bindZoomToolbarButton(
  button,
  handler
) {
  if (!button) {
    return;
  }

  let suppressClickUntil =
    0;

  button.addEventListener(
    "pointerdown",
    (event) => {
      if (
        event.pointerType ===
          "mouse" &&
        event.button !==
          0
      ) {
        return;
      }

      event.preventDefault();

      event.stopPropagation();

      suppressClickUntil =
        Date.now() +
        750;

      handler();
    },
    {
      passive: false
    }
  );

  button.addEventListener(
    "click",
    (event) => {
      event.preventDefault();

      event.stopPropagation();

      if (
        Date.now() <
        suppressClickUntil
      ) {
        return;
      }

      handler();
    }
  );
}

if (
  imageZoomToolbar
) {
  [
    "pointerdown",
    "pointermove",
    "pointerup",
    "click"
  ].forEach(
    (eventName) => {
      imageZoomToolbar.addEventListener(
        eventName,
        (event) => {
          event.stopPropagation();
        }
      );
    }
  );
}


/* =========================================================
   CONTROLS
   ========================================================= */

previousButton?.addEventListener(
  "click",
  goPrevious
);

nextButton?.addEventListener(
  "click",
  goNext
);

edgePrevious?.addEventListener(
  "click",
  goPrevious
);

edgeNext?.addEventListener(
  "click",
  goNext
);

firstButton?.addEventListener(
  "click",
  async () => {
    await goToPage(
      1
    );

    closeAllPanels();

    closeMobileThumbnailTray();
  }
);

zoomButton?.addEventListener(
  "click",
  openImageZoomViewer
);

bindZoomToolbarButton(
  closeImageZoomButton,
  closeImageZoomViewer
);

bindZoomToolbarButton(
  resetImageZoomButton,
  resetImageZoom
);

bindZoomToolbarButton(
  zoomInButton,
  zoomIn
);

bindZoomToolbarButton(
  zoomOutButton,
  zoomOut
);

window.addEventListener(
  "resize",
  () => {
    if (
      isImageZoomOpen()
    ) {
      const previousScale =
        zoomScale;

      calculateZoomBaseSize();

      zoomGeometry =
        null;

      renderZoomScale(
        previousScale
      );

      return;
    }

    if (isMobileViewer) {
      resetInlineMobileZoom();
    }
    if (
      isMobileViewer &&
      mobileCurrentPage >=
      2
    ) {
      void showMobilePage(
        mobileCurrentPage,
        true,
        false
      );
    }
  }
);

fullscreenButton?.addEventListener(
  "click",
  async () => {
    try {
      if (
        !document.fullscreenElement
      ) {
        await document
          .documentElement
          .requestFullscreen();

      } else {
        await document
          .exitFullscreen();
      }

    } catch (error) {
      console.error(
        "Fullscreen failed:",
        error
      );
    }
  }
);

document.addEventListener(
  "fullscreenchange",
  () => {
    const active =
      Boolean(
        document.fullscreenElement
      );

    document.body.classList.toggle(
      "fullscreen-mode",
      active
    );

    if (
      fullscreenButton
    ) {
      fullscreenButton.textContent =
        active
          ? "Exit full screen"
          : "Full screen";
    }
  }
);

shareButton?.addEventListener(
  "click",
  async () => {
    const currentPage =
      getCurrentPageNumber();

    const shareData = {
      title:
        document.title,

      text:
        currentPage ===
        1
          ? "View the Keswick Discos Wedding Brochure."
          : `View page ${currentPage} of the Keswick Discos Wedding Brochure.`,

      url:
        getShareUrl()
    };

    try {
      if (
        navigator.share
      ) {
        await navigator.share(
          shareData
        );

      } else {
        await navigator
          .clipboard
          .writeText(
            shareData.url
          );

        shareButton.textContent =
          "Link copied";

        window.setTimeout(
          () => {
            shareButton.textContent =
              "Share this page";
          },
          1800
        );
      }

    } catch (error) {
      if (
        error.name !==
        "AbortError"
      ) {
        console.error(
          "Sharing failed:",
          error
        );
      }
    }
  }
);

pagesButton?.addEventListener(
  "click",
  () => {
    if (
      isMobileViewer
    ) {
      toggleMobileThumbnailTray();

      return;
    }

    togglePanel(
      thumbnailPanel
    );

    if (
      thumbnailPanel &&
      !thumbnailPanel.hidden
    ) {
      trimThumbnailMemory(
        thumbnailContainer,
        ".thumbnail-button"
      );

      window.setTimeout(
        () => {
          centreThumbnail(
            thumbnailContainer,
            ".thumbnail-button",
            getCurrentPageNumber() - 1
          );
        },
        60
      );
    }
  }
);

moreButton?.addEventListener(
  "click",
  () => {
    togglePanel(
      morePanel
    );
  }
);

contentsButton?.addEventListener(
  "click",
  () => {
    togglePanel(
      contentsPanel
    );
  }
);

floatingEnquire?.addEventListener(
  "click",
  openContactModal
);

document
  .querySelectorAll(
    "[data-close]"
  )
  .forEach(
    (button) => {
      button.addEventListener(
        "click",
        () => {
          const targetId =
            button.dataset.close;

          const target =
            $(
              targetId
            );

          if (
            targetId ===
            "contactModal"
          ) {
            closeContactModal();

          } else if (
            target
          ) {
            target.hidden =
              true;
          }
        }
      );
    }
  );

copyLinkButton?.addEventListener(
  "click",
  async () => {
    try {
      await navigator
        .clipboard
        .writeText(
          getShareUrl()
        );

      copyLinkButton.textContent =
        "Link copied";

      window.setTimeout(
        () => {
          copyLinkButton.textContent =
            "Copy this brochure page";
        },
        1600
      );

    } catch (error) {
      console.error(
        "Copy failed:",
        error
      );
    }
  }
);

soundButton?.addEventListener(
  "click",
  () => {
    soundEnabled =
      !soundEnabled;

    soundButton.textContent =
      `Sound: ${
        soundEnabled
          ? "on"
          : "off"
      }`;
  }
);

resetReadingButton?.addEventListener(
  "click",
  () => {
    try {
      localStorage.removeItem(
        "keswickLastPage"
      );
    } catch (error) {}

    resetReadingButton.textContent =
      "Saved page cleared";

    window.setTimeout(
      () => {
        resetReadingButton.textContent =
          "Forget saved page";
      },
      1800
    );
  }
);


/* =========================================================
   KEYBOARD
   ========================================================= */

document.addEventListener(
  "keydown",
  async (event) => {
    if (
      packageBuilder &&
      !packageBuilder.hidden
    ) {
      if (
        event.key ===
        "Escape"
      ) {
        closePackageBuilder();
      }

      return;
    }

    if (
      event.key ===
        "Escape" &&
      isImageZoomOpen()
    ) {
      closeImageZoomViewer();

      return;
    }

    if (
      event.key ===
      "Escape"
    ) {
      closeMobileThumbnailTray();

      closeAllPanels();

      closeContactModal();

      return;
    }

    if (
      isImageZoomOpen()
    ) {
      if (
        event.key === "+" ||
        event.key === "="
      ) {
        zoomIn();
      }

      if (
        event.key === "-"
      ) {
        zoomOut();
      }

      return;
    }

    if (
      event.key ===
      "ArrowLeft"
    ) {
      await goPrevious();
    }

    if (
      event.key ===
      "ArrowRight"
    ) {
      await goNext();
    }

    if (
      event.key ===
      "Home"
    ) {
      await goToPage(
        1
      );
    }

    if (
      event.key === "+" ||
      event.key === "="
    ) {
      await openImageZoomViewer();
    }
  }
);


/* =========================================================
   START
   ========================================================= */

async function startMobileBrochure(
  startingPage
) {
  createMobileViewer();

  createMobileThumbnails();

  initialiseMobileThumbnailTray();

  mobileRequestedPage =
    startingPage;

  if (
    loadingProgress
  ) {
    loadingProgress.style.width =
      "24%";
  }

  if (
    startingPage ===
    1
  ) {
    await showMobilePage(
      1,
      true,
      false
    );

    if (
      loadingProgress
    ) {
      loadingProgress.style.width =
        "52%";
    }

    // Page 2 is one of the optimised direct-image pages.
    // Preload its lightweight JPEG instead of opening the old
    // combined mobile PDF when the brochure starts.
    if (isDirectImagePage(2)) {
      void primeMobileThumbnailPage(2);
    } else {
      const prime = primeMobilePdfPage(2);
      await Promise.race([prime, wait(1400)]);
    }

    if (
      loadingProgress
    ) {
      loadingProgress.style.width =
        "92%";
    }

    scheduleMobileWarmAround(
      1,
      1
    );

  } else {
    await showMobilePage(
      startingPage,
      true,
      false
    );

    if (
      loadingProgress
    ) {
      loadingProgress.style.width =
        "92%";
    }
  }

  if (
    loadingProgress
  ) {
    loadingProgress.style.width =
      "100%";
  }

  hideLoadingScreen();
}

async function startDesktopBrochure(
  startingPage
) {
  createDesktopPages();

  await loadDesktopStartupPages(
    startingPage
  );

  initialiseDesktopFlipbook(
    startingPage
  );
}

async function startBrochure() {
  try {
    const startingPage =
      getStartingPage();

    buildContents();

    initialisePackageBuilder();

    if (
      isMobileViewer
    ) {
      document.body.classList.add(
        "mobile-viewer-mode"
      );

      await startMobileBrochure(
        startingPage
      );

    } else {
      createDrawerThumbnails();

      document.body.classList.add(
        "desktop-viewer-mode"
      );

      await startDesktopBrochure(
        startingPage
      );
    }

  } catch (error) {
    console.error(
      error
    );

    hideLoadingScreen();

    if (
      bookStage
    ) {
      bookStage.style.display =
        "none";
    }

    if (
      errorMessage
    ) {
      errorMessage.hidden =
        false;
    }
  }
}

startBrochure();
