// 1. Live clock showing the current time in Wolaita Sodo (Ethiopia has no daylight saving).
(function () {
  var el = document.getElementById("clock");
  if (!el) return;
  var fmt;
  try {
    fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  } catch (e) { return; }
  function tick() { el.textContent = fmt.format(new Date()); }
  tick();
  setInterval(tick, 1000);
})();

// 2. Glass tab bar: a lens slides behind the active tab and follows the section you are reading.
(function () {
  var dock = document.querySelector(".dock");
  if (!dock) return;
  var thumb = dock.querySelector(".thumb");
  var links = Array.prototype.slice.call(dock.querySelectorAll("a"));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
  var current = links[0], lastX = null, timer;

  function place(a, animate) {
    if (!a) return;
    var x = a.offsetLeft, w = a.offsetWidth;
    if (animate && lastX !== null && lastX !== x) {
      thumb.classList.add("stretch");
      clearTimeout(timer);
      timer = setTimeout(function () { thumb.classList.remove("stretch"); }, 320);
    }
    thumb.style.width = w + "px";
    thumb.style.transform = "translateX(" + x + "px)";
    thumb.classList.add("on");
    lastX = x;
    // keep the active tab visible when the bar scrolls sideways (phones)
    var left = a.offsetLeft - (dock.clientWidth - a.offsetWidth) / 2;
    if (dock.scrollWidth > dock.clientWidth) dock.scrollTo({ left: left, behavior: animate ? "smooth" : "auto" });
  }

  function setActive(a, animate) {
    links.forEach(function (l) { l.classList.remove("active"); l.removeAttribute("aria-current"); });
    a.classList.add("active"); a.setAttribute("aria-current", "true");
    current = a; place(a, animate);
  }

  place(current, false);
  window.addEventListener("resize", function () { place(current, false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(current, false); });
  links.forEach(function (a) { a.addEventListener("click", function () { setActive(a, true); }); });

  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && map[e.target.id] && map[e.target.id] !== current) setActive(map[e.target.id], true);
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(map).forEach(function (id) {
    var s = document.getElementById(id);
    if (s) io.observe(s);
  });
})();


// 3. Force the resume to download instead of opening in the browser tab.
(function () {
  document.querySelectorAll("a[download]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!window.fetch || !window.URL || !URL.createObjectURL) return;      // fall back to the normal link
      e.preventDefault();
      fetch(a.href).then(function (r) {
        if (!r.ok) throw new Error("missing");
        return r.blob();
      }).then(function (blob) {
        var url = URL.createObjectURL(new Blob([blob], { type: "application/octet-stream" }));
        var t = document.createElement("a");
        t.href = url; t.download = a.getAttribute("download") || "download";
        document.body.appendChild(t); t.click(); t.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }).catch(function () { window.location.href = a.href; });             // e.g. opened from a local folder
    });
  });
})();
