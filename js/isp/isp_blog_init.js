(function () {
  "use strict";

  function loadScript(src, fallbackSrc) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = () => {
        if (fallbackSrc) {
          const s2 = document.createElement("script");
          s2.src = fallbackSrc;
          s2.async = false;
          s2.onload = resolve;
          s2.onerror = reject;
          document.head.appendChild(s2);
        } else {
          reject(new Error("Failed to load " + src));
        }
      };
      document.head.appendChild(s);
    });
  }

  async function initIspArticle() {
    const marker = document.querySelector('[data-isp="1"]');
    const container = document.getElementById("article-container");
    if (!marker || !container) return;

    // 1. Render KaTeX formulas protected at build time
    try {
      await loadScript(
        "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js",
        "https://unpkg.com/katex@0.16.11/dist/katex.min.js"
      );
      await loadScript(
        "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js",
        "https://unpkg.com/katex@0.16.11/dist/contrib/auto-render.min.js"
      );
      if (typeof window.renderMathInElement === "function") {
        window.renderMathInElement(container, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false,
          ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
        });
      }
    } catch (err) {
      console.warn("KaTeX load error:", err);
    }

    // 2. Mount all 24 inline micro-labs inside the article
    if (container.querySelector(".inline-lab-anchor[data-widget]")) {
      try {
        await loadScript("/js/isp/stage1_sim_core.js");
        await loadScript("/js/isp/reader_widgets.js");
        if (window.ReaderWidgets && typeof window.ReaderWidgets.mountAll === "function") {
          window.ReaderWidgets.mountAll(container);
        }
      } catch (err) {
        console.warn("ISP widgets load error:", err);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initIspArticle);
  } else {
    initIspArticle();
  }
})();
