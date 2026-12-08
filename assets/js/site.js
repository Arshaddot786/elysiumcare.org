/* Elysium Care site script · no dependencies */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.remove("no-js");

  /* Mobile drawer */
  var drawer = d.getElementById("drawer"), burger = d.getElementById("burger");
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("open", open);
    d.body.classList.toggle("menu-open", open);
    if (burger) burger.setAttribute("aria-expanded", open ? "true" : "false");
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) { var c = drawer.querySelector(".drawer-close"); if (c) c.focus(); }
    else if (burger) burger.focus({ preventScroll: true });
  }
  if (burger) burger.addEventListener("click", function () { setDrawer(true); });
  if (drawer) {
    drawer.addEventListener("click", function (e) {
      if (e.target.closest(".drawer-close") || e.target.closest("a")) setDrawer(false);
    });
    drawer.setAttribute("aria-hidden", "true");
  }
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (drawer && drawer.classList.contains("open")) setDrawer(false);
      d.querySelectorAll(".has-menu.open").forEach(function (m) { m.classList.remove("open"); m.querySelector("button").setAttribute("aria-expanded", "false"); });
    }
  });
  window.addEventListener("resize", function () { if (window.innerWidth >= 960) setDrawer(false); });

  /* Desktop dropdown: click/keyboard support for touch laptops */
  d.querySelectorAll(".has-menu > button").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = btn.parentElement, open = !li.classList.contains("open");
      d.querySelectorAll(".has-menu.open").forEach(function (m) { m.classList.remove("open"); m.querySelector("button").setAttribute("aria-expanded", "false"); });
      li.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  d.addEventListener("click", function () {
    d.querySelectorAll(".has-menu.open").forEach(function (m) { m.classList.remove("open"); m.querySelector("button").setAttribute("aria-expanded", "false"); });
  });

  /* Announcement bar expires automatically */
  var ann = d.querySelector(".announce[data-until]");
  if (ann) {
    var until = new Date(ann.getAttribute("data-until") + "T23:59:59");
    if (new Date() > until) ann.remove();
  }

  /* Collapse table of contents on small screens */
  d.querySelectorAll('details.toc').forEach(function(t){ if (window.innerWidth < 960) t.removeAttribute('open'); });

  /* Reveal on scroll */
  var rv = d.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add("in"); }); }

  /* Forms → Web3Forms (fields and subjects are unchanged from the old site) */
  d.querySelectorAll("form[data-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = f.querySelector("[type=submit]"), err = f.querySelector(".form-err");
      var label = btn ? btn.innerHTML : "";
      if (err) err.style.display = "none";
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      fetch("https://api.web3forms.com/submit", { method: "POST", headers: { Accept: "application/json" }, body: new FormData(f) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.success) throw new Error("fail");
          var ok = d.getElementById(f.getAttribute("data-ok")) || f.parentElement.querySelector(".form-ok");
          f.style.display = "none";
          if (ok) { ok.style.display = "block"; ok.scrollIntoView({ block: "center", behavior: "smooth" }); }
          if (window.gtag) gtag("event", "generate_lead", { event_label: f.getAttribute("data-form") });
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.innerHTML = label; }
          if (err) err.style.display = "block";
        });
    });
  });

  /* Countdown */
  var cd = d.querySelector("[data-countdown]");
  if (cd) {
    var parts = cd.getAttribute("data-countdown").split("-");
    var target = new Date(+parts[0], +parts[1] - 1, +parts[2], 0, 0, 0).getTime();
    var cells = { d: cd.querySelector("[data-d]"), h: cd.querySelector("[data-h]"), m: cd.querySelector("[data-m]") };
    var tick = function () {
      var t = target - Date.now();
      if (t <= 0) { cd.innerHTML = "<div class='cd-done'>Today is the day</div>"; return; }
      cells.d.textContent = Math.floor(t / 864e5);
      cells.h.textContent = Math.floor(t % 864e5 / 36e5);
      cells.m.textContent = Math.floor(t % 36e5 / 6e4);
    };
    tick(); setInterval(tick, 30000);
  }

  /* Contact: reason pills mirror into hidden field */
  d.querySelectorAll("[data-pills]").forEach(function (grp) {
    var target = d.getElementById(grp.getAttribute("data-pills"));
    grp.addEventListener("change", function () {
      var vals = []; grp.querySelectorAll("input:checked").forEach(function (i) { vals.push(i.value); });
      if (target) target.value = vals.join(", ");
    });
  });
  var q = new URLSearchParams(location.search).get("topic");
  if (q) d.querySelectorAll("[data-pills] input").forEach(function (i) { if (i.value.toLowerCase().indexOf(q.toLowerCase()) > -1) { i.checked = true; i.dispatchEvent(new Event("change", { bubbles: true })); } });
})();
