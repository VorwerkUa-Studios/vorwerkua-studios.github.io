(function () {
  function fmtBytes(bytes) {
    if (!bytes || bytes <= 0) return "";
    const units = ["B", "KB", "MB", "GB"];
    let i = 0, n = bytes;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
    return n.toFixed(n >= 100 ? 0 : 1) + " " + units[i];
  }

  document.querySelectorAll("[data-gh-release]").forEach(async function (box) {
    const repo = box.getAttribute("data-gh-release");
    const verEl = document.querySelector("[data-gh-version='" + repo + "']");
    const listEl = box.querySelector(".dl-list");
    if (!repo || !listEl) return;

    try {
      const res = await fetch("https://api.github.com/repos/" + repo + "/releases/latest", {
        headers: { "Accept": "application/vnd.github+json" }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (verEl && data.tag_name) {
        verEl.textContent = "Latest: " + data.tag_name;
      }
      if (Array.isArray(data.assets) && data.assets.length > 0) {
        listEl.innerHTML = "";
        data.assets.forEach(function (a) {
          const item = document.createElement("div");
          item.className = "dl-item";

          const left = document.createElement("div");
          const name = document.createElement("div");
          name.className = "dl-name";
          name.textContent = a.name;
          const meta = document.createElement("div");
          meta.className = "dl-meta";
          meta.textContent = fmtBytes(a.size) + (data.tag_name ? " · " + data.tag_name : "");
          left.appendChild(name);
          left.appendChild(meta);

          const btn = document.createElement("a");
          btn.className = "btn primary";
          btn.href = a.browser_download_url;
          btn.textContent = "Download";
          btn.rel = "noopener";

          item.appendChild(left);
          item.appendChild(btn);
          listEl.appendChild(item);
        });
      }
    } catch (_) {
      // Keep static fallback links rendered in HTML (for crawlers & offline users).
    }
  });
})();
