"""Builds public/client.html and public/register-<category>.html from a saved copy of https://award.modon.gov.sa/ (reproduced with the owner's
authorisation, as confirmed by the project owner).

Usage:  python -I scripts/build-home.py <saved-official.html>

Changes made to the saved page:
  * navigation bar, language button and the official chat assistant are not shown (the language switch lives in the registration form);
  * scripts for the assistant and the navigation (including a visit counter that posts to their API) are removed;
  * this project's registration form is added as the last section (on the home page after choosing
    one of three cards);
  * the "applications closed" bar becomes a "register now" bar, and scroll animations are added;
  * their sign-in / apply links point to this site's status page and cards;
  * guides and videos still load from the official site;
  * search-engine metadata that identifies the page as the official address is removed.
The script stops with an error if the official page has changed in a way it does not recognise.
"""
import pathlib
import re
import sys

OFFICIAL = "https://award.modon.gov.sa"
root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")


def must(pattern, replacement, text, count=0, flags=re.S):
    text, n = re.subn(pattern, replacement, text, count=count, flags=flags)
    if not n:
        sys.exit(f"not found in the official page: {pattern}")
    return text


CARDS = [
    ("guests", "تسجيل ضيوف الحفل", "نرحب بكم ضيوفًا في حفل جائزة مدن للتميز الصناعي."),
    ("nominees", "تسجيل المرشحين للجائزة", "نشكركم على ترشحكم لجائزة مدن للتميز الصناعي."),
    ("media", "تسجيل الفريق الإعلامي", "للصحفيين والمصورين والعاملين في الإعلام المعتمدين."),
]


SCRIPT = """<script>
/* added by this project: the form frame, the register bar and scroll animations */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // touch screens and narrow windows get the light version of the animations
  var lite = window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
  if (lite) document.documentElement.classList.add("mr-lite");
  var section = document.getElementById("mr-register");
  var frame = document.getElementById("mr-frame");
  var bar = document.querySelector(".mr-bar");
  function go(el) { el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); }

  // keep the frame as tall as the form inside it (the client page has no frame)
  if (frame) {
    var watcher;
    frame.addEventListener("load", function () {
      var root = frame.contentDocument && frame.contentDocument.getElementById("embed-root");
      if (!root || !window.ResizeObserver) return;
      if (watcher) watcher.disconnect();
      watcher = new ResizeObserver(function () { frame.style.height = Math.ceil(root.getBoundingClientRect().height) + "px"; });
      watcher.observe(root);
    });
    // the frame may have finished loading before this script ran
    if (frame.src && frame.contentDocument && frame.contentDocument.getElementById("embed-root")) frame.dispatchEvent(new Event("load"));
  }

  document.querySelectorAll(".mr-card[data-cat]").forEach(function (card) {
    card.addEventListener("click", function () {
      document.querySelectorAll(".mr-card").forEach(function (c) { c.setAttribute("aria-pressed", String(c === card)); });
      var src = "/register/" + card.getAttribute("data-cat") + "/embed";
      if (frame.getAttribute("src") !== src) frame.src = src;
      frame.hidden = false;
      var empty = document.getElementById("mr-empty");
      if (empty) empty.hidden = true;
      go(frame);
    });
  });

  // client page: full addresses and copy buttons
  function copy(text) {
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:0;opacity:0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      area.remove();
      return ok;
    }
    if (!navigator.clipboard) return Promise.resolve(fallback());
    return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
  }
  var local = document.getElementById("mr-local");
  if (local && /^(localhost|127\\.|192\\.168\\.|10\\.)/.test(location.hostname)) local.hidden = false;
  document.querySelectorAll(".mr-link").forEach(function (card) {
    var url = location.origin + card.getAttribute("data-path");
    var button = card.querySelector("button"), note = card.querySelector(".mr-copied"), timer;
    card.querySelector(".mr-url").textContent = url;
    button.addEventListener("click", function () {
      copy(url).then(function (ok) {
        button.classList.toggle("mr-done", ok);
        note.textContent = ok ? "تم نسخ الرابط" : "تعذّر النسخ، انسخ الرابط يدويًا";
        clearTimeout(timer);
        timer = setTimeout(function () { button.classList.remove("mr-done"); note.textContent = ""; }, 2500);
      });
    });
  });

  document.addEventListener("click", function (ev) {
    var link = ev.target.closest && ev.target.closest('a[href="#mr-register"]');
    if (!link) return;
    ev.preventDefault();
    ev.stopPropagation();
    go(section);
  }, true);

  if (!window.IntersectionObserver) return;
  // the bar steps aside while the form is on screen
  new IntersectionObserver(function (entries) {
    bar.classList.toggle("mr-away", entries[0].isIntersecting);
  }, { rootMargin: "-25% 0px -25% 0px" }).observe(section);

  if (calm) return;
  // Collect the blocks to animate; very tall containers are split into their parts.
  var blocks = [];
  function collect(el, depth) {
    Array.prototype.forEach.call(el.children, function (child) {
      if (!child.offsetHeight || /^(SCRIPT|STYLE|DIALOG)$/.test(child.tagName)) return;
      var position = getComputedStyle(child).position;
      if (position === "absolute" || position === "fixed") return;
      if (depth < 3 && child.offsetHeight > window.innerHeight * 0.9 && child.children.length) collect(child, depth + 1);
      else blocks.push(child);
    });
  }
  document.querySelectorAll("main > section:not(.mr) > .wrap, footer > .wrap").forEach(function (el) { collect(el, 0); });

  var reveal = new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top >= 0) return;
      var el = e.target;
      reveal.unobserve(el);
      el.style.transitionDelay = order++ * (lite ? 40 : 130) + "ms";
      el.classList.add("mr-in");
      // afterwards hand the element back to the page's own styles (hover effects and so on)
      el.addEventListener("transitionend", function done(ev) {
        if (ev.target !== el || ev.propertyName !== "transform") return;
        el.removeEventListener("transitionend", done);
        el.classList.remove("mr-3d", "mr-3d-up", "mr-3d-left", "mr-3d-right", "mr-in");
        el.style.transitionDelay = "";
      });
    });
  }, { rootMargin: "0px" });
  function animate(el, direction) {
    el.classList.add("mr-3d", "mr-3d-" + direction);
    reveal.observe(el);
  }
  var turns = ["up", "left", "right"];
  blocks.forEach(function (el, i) { animate(el, turns[i % turns.length]); });
  // registration: introduction swings in from the right, the form from the left
  animate(section.querySelector(".mr-intro"), "right");
  animate(section.querySelector(".mr-body"), "left");
  document.documentElement.classList.add("mr-anim");

  if (lite) return;

  // the first screen tilts away and fades as the visitor scrolls past it
  var hero = document.querySelector("header.hero");
  var waiting = false;
  window.addEventListener("scroll", function () {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () {
      waiting = false;
      var p = Math.min(1, window.scrollY / hero.offsetHeight);
      var art = hero.querySelector(".hero-plate");
      // the first screen tips back into the distance
      art.style.transform = "perspective(1100px) translate3d(0," + (p * 14) + "%," + (-p * 260) + "px) rotateX(" + (p * 34) + "deg)";
      art.style.opacity = String(1 - p * 0.7);
    });
  }, { passive: true });
})();
</script>
"""

def build(only=None):
    """only: a category key for its own page, "client" for the page with the links to send, or None for the home page."""
    client = only == "client"
    chosen = [c for c in CARDS if only in (None, "client", c[0])]
    html = source
    # 1. Scripts: keep only the ones that drive the page itself.
    removed = []


    def keep_script(match):
        attrs, code = match.group(1), match.group(2)
        if "ld+json" in attrs:
            removed.append("structured data")
            return ""
        if "/api/v1/public/visits" in code:
            removed.append("navigation shim and visit counter")
            return ""
        if "MIEA_APPLICATIONS_CLOSE" in code and "cdown" in code:
            removed.append("applications countdown")
            return ""
        if "awl-fab" in code and "/assistant" in code:
            removed.append("chat assistant")
            return ""
        return match.group(0)


    html = re.sub(r"<script\b([^>]*)>(.*?)</script>", keep_script, html, flags=re.S)
    if len(removed) != 4:
        sys.exit(f"expected to remove 4 scripts, removed: {removed}")
    for forbidden in ("fetch(\"/api", "sendBeacon", "document.cookie", "XMLHttpRequest"):
        if forbidden in html:
            sys.exit(f"unexpected code in a kept script: {forbidden}")

    # 2. Head: our title, no claim to be the official address.
    title = "روابط التسجيل" if client else chosen[0][1] if only else "التسجيل"
    html = must(r"<title>.*?</title>", f"<title>{title} | جائزة مدن للتميز الصناعي</title>", html, count=1)
    html = re.sub(r"<link\b[^>]*rel=\"(?:canonical|alternate|icon|shortcut icon|apple-touch-icon)\"[^>]*>", "", html)
    html = re.sub(r"<meta\b[^>]*(?:property=\"og:|name=\"twitter:|name=\"robots\")[^>]*>", "", html)

    if client:  # the links page is not for search engines
        html = must(r"<head>", '<head><meta name="robots" content="noindex, nofollow">', html, count=1)

    # 3. Assistant markup.
    html = must(r"<button type=\"button\" class=\"awl-fab\".*?</button>", "", html, count=1)
    html = must(r"<div class=\"awl-frame-wrap\".*?</div>", "", html, count=1)

    # 4. Files that stay on the official site.
    html = must(r"([\"'(])/(guides|media)/", rf"\g<1>{OFFICIAL}/\g<2>/", html)

    # 5. Links into their platform.
    html = re.sub(r"(<a\b[^>]*?)href=\"/register\"", r'\1href="#mr-register"', html)
    html = re.sub(
        r"<a\b([^>]*?)href=\"/login\"([^>]*)>(\s*)تسجيل الدخول لمتابعة طلبك(\s*)</a>",
        lambda m: "<a" + re.sub(r"\sdata-i18n=\"[^\"]*\"", "", m.group(1)) + 'href="/status"'
        + re.sub(r"\sdata-i18n=\"[^\"]*\"", "", m.group(2)) + ">متابعة طلب التسجيل</a>",
        html,
    )
    html = html.replace('href="/login"', 'href="/status"')

    # 6. The button on the first screen: to the cards on the home page, straight to the form on a category page.
    cue = "#mr-register"
    html = must(
        r"<a class=\"scroll-cue\" href=\"#about\">(\s*)<span data-i18n=\"hero\.cue\">.*?</span>",
        rf'<a class="scroll-cue" href="{cue}">\1<span>{"اعرض الروابط" if client else "ابدأ التسجيل"}</span>',
        html,
        count=1,
    )

    # 7. The registration form, as the last section of the page: introduction beside a compact form.
    #    On the home page the visitor picks a category first.
    if client:
        heading, sub, choices = "روابط التسجيل", "لكل فئة رابط خاص. انسخه وأرسله للمعنيين بهذه الفئة فقط.", ""
        body = '<p class="mr-local" id="mr-local" hidden>الروابط الحالية تعمل على هذا الجهاز فقط، وتتحدث تلقائيًا بعد نشر الموقع.</p>' + "".join(
            f'<article class="mr-link" data-path="/register/{key}"><h3>{name}</h3>'
            f'<div class="mr-url" dir="ltr">/register/{key}</div>'
            f'<div class="mr-actions"><a href="/register/{key}" target="_blank" rel="noopener">فتح الصفحة</a>'
            f'<button type="button" aria-label="نسخ رابط {name}">نسخ الرابط</button></div>'
            '<p class="mr-copied" role="status" aria-live="polite"></p></article>'
            for key, name, _ in chosen
        )
    elif only:
        heading, sub, choices = chosen[0][1], chosen[0][2], ""
        # a category page is the introduction; registration itself happens on /register/<category>/form
        body = (
            '<div class="mr-start"><p>التسجيل في صفحة مستقلة: أدخل بياناتك ثم راجعها وأرسل الطلب.</p>'
            f'<a class="mr-go" href="/register/{only}/form">سجّل الآن</a></div>'
        )
    else:
        heading, sub = "سجّل حضورك", "اختر فئتك ليظهر نموذج التسجيل الخاص بها."
        choices = '<div class="mr-choices">' + "".join(
            f'<button type="button" class="mr-card" data-cat="{key}" aria-pressed="false">'
            f"<strong>{name}</strong><span>{text}</span></button>"
            for key, name, text in chosen
        ) + "</div>"
        body = (
            '<p class="mr-empty" id="mr-empty">اختر فئة التسجيل ليظهر النموذج هنا.</p>'
            '<iframe class="mr-frame" id="mr-frame" title="نموذج التسجيل" hidden></iframe>'
        )
    steps = "".join(
        f"<li>{t}</li>"
        for t in (("انسخ رابط الفئة", "أرسله للمعنيين بها", "يسجّلون من صفحة فئتهم") if client else ("أدخل بياناتك", "راجعها وأرسل الطلب", "تابع حالة طلبك برقم المرجع"))
    )
    section = (
        '<section class="section mr" id="mr-register" aria-labelledby="mr-title"><div class="wrap mr-layout">'
        f'<div class="mr-intro"><p class="eyebrow">{"للإرسال" if client else "التسجيل"}</p>'
        f'<h2 class="h2" id="mr-title">{heading}</h2><p class="mr-sub">{sub}</p>'
        f'{choices or f"<ol class=\'mr-steps\'>{steps}</ol>"}'
        '<p class="mr-status">سبق أن سجّلت؟ <a href="/status">متابعة الطلب</a></p></div>'
        f'<div class="mr-body">{body}</div></div></section>'
    )
    html = must(r"</main>", lambda m: section + m.group(0), html, count=1)

    # The "applications closed" bar becomes this site's "register now" bar.
    html = must(
        r"<div class=\"cdown\" id=\"cdown\".*?data-i18n=\"cd\.closed\">[^<]*</span>\s*</div>\s*</div>",
        f'<nav class="mr-bar" aria-label="التسجيل"><a class="mr-now" href="#mr-register">{"روابط التسجيل" if client else "سجّل الآن"}</a></nav>',
        html,
        count=1,
    )
    # On a category page every "register" button opens that category's form page.
    if only and not client:
        html, n = re.subn(r'href="#mr-register"(?!\])', f'href="/register/{only}/form"', html)
        if n < 2:
            sys.exit("register buttons not found on the category page")
    html = must(r"</body>", lambda m: SCRIPT + "</body>", html, count=1)

    # 8. Styles: hide the navigation and language button; style the added section.
    STYLE = """<style>
/* added by this project */
.nav, .lang-fab { display: none !important; }
.mr { border-top: 1px solid rgba(150,217,232,.18); }
.mr-layout { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 72px); align-items: start; }
.mr-intro { position: sticky; top: 40px; }
.mr-sub { color: #c7cde9; margin: 14px 0 26px; }
.mr-choices { display: grid; gap: 12px; }
.mr-card { display: grid; gap: 4px; padding: 16px 20px; text-align: start; border-radius: 16px; cursor: pointer; font: inherit; color: #fff; border: 1px solid rgba(124,196,255,.28); background: rgba(255,255,255,.04); transition: transform .25s, border-color .25s, background .25s; }
.mr-card:hover { transform: translateX(-4px); border-color: #96d9e8; }
.mr-card[aria-pressed="true"] { border-color: #96d9e8; background: rgba(150,217,232,.14); }
.mr-card strong { font-size: 17px; }
.mr-card span { color: #c7cde9; font-size: 13.5px; }
.mr-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; counter-reset: mr; }
.mr-steps li { counter-increment: mr; display: flex; align-items: center; gap: 12px; color: #e6ecf8; }
.mr-steps li::before { content: counter(mr); display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(150,217,232,.45); color: #96d9e8; font-weight: 700; }
.mr-body { min-width: 0; }
.mr-empty { margin: 0; display: grid; place-items: center; min-height: 260px; padding: 24px; text-align: center; color: #c7cde9; border: 1px dashed rgba(150,217,232,.35); border-radius: 22px; }
.mr-empty[hidden] { display: none; }
.mr-frame { display: block; width: 100%; height: 640px; border: 0; color-scheme: light; transition: height .35s ease; }
.mr-frame[hidden] { display: none; }
.mr-body > .mr-link + .mr-link { margin-top: 14px; }
.mr-local { margin: 0 0 14px; padding: 10px 14px; border-radius: 12px; color: #ffe2b0; background: rgba(255,190,90,.1); border: 1px solid rgba(255,190,90,.35); font-size: 14px; }
.mr-local[hidden] { display: none; }
.mr-link { padding: 20px 22px 10px; border-radius: 20px; border: 1px solid rgba(124,196,255,.28); background: radial-gradient(120% 90% at 15% 0%, rgba(21,90,125,.55), transparent 70%), rgba(255,255,255,.04); }
.mr-link h3 { margin: 0 0 12px; color: #fff; font-size: 19px; }
.mr-url { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12); font-family: ui-monospace, Consolas, monospace; font-size: 13px; color: #e6ecf8; text-align: left; overflow-wrap: anywhere; user-select: all; }
.mr-actions { display: flex; gap: 10px; margin-top: 12px; }
.mr-actions > * { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; flex: 1; border-radius: 999px; font: inherit; font-weight: 700; cursor: pointer; text-decoration: none; }
.mr-actions button { background: #96d9e8; color: #0B233F; border: 0; }
.mr-actions button:hover { background: #fff; }
.mr-actions button.mr-done { background: #55a980; color: #fff; }
.mr-actions a { color: #fff; border: 1px solid rgba(255,255,255,.35); }
.mr-actions a:hover { background: rgba(255,255,255,.12); }
.mr-copied { min-height: 22px; margin: 6px 0 0; color: #bae7c9; font-size: 13.5px; }
.mr-start { display: grid; justify-items: center; gap: 22px; padding: clamp(32px, 6vw, 56px) 24px; text-align: center; border-radius: 22px; border: 1px solid rgba(124,196,255,.28); background: radial-gradient(120% 90% at 15% 0%, rgba(21,90,125,.55), transparent 70%), rgba(255,255,255,.04); }
.mr-start p { margin: 0; max-width: 34ch; color: #c7cde9; }
.mr-go { display: inline-flex; align-items: center; justify-content: center; min-height: 54px; min-width: min(280px, 100%); border-radius: 999px; background: #96d9e8; color: #0B233F; font-weight: 700; font-size: 18px; text-decoration: none; transition: transform .25s, background .25s; }
.mr-go:hover { background: #fff; transform: translateY(-3px); }
.mr-status { margin: 26px 0 0; color: #c7cde9; }
.mr-status a { color: #96d9e8; font-weight: 700; text-decoration: underline; }
@media (max-width: 900px) { .mr-layout { grid-template-columns: minmax(0, 1fr); } .mr-intro { position: static; } }
@media (max-width: 640px) {
  .mr { padding-top: 40px; padding-bottom: 110px; }
  .mr-intro { text-align: center; }
  .mr-sub { margin-bottom: 0; }
  /* the buttons come straight after the heading; the numbered steps are for wide screens */
  .mr-steps { display: none; }
  .mr-status { margin-top: 12px; }
  .mr-layout { gap: 22px; }
  .mr-link { padding: 16px 14px 6px; }
  .mr-link h3 { font-size: 17px; text-align: center; }
  .mr-url { font-size: 11px; padding: 9px 10px; text-align: center; }
  .mr-actions > * { min-height: 48px; font-size: 15px; }
  .mr-start { padding: 26px 16px; gap: 16px; }
  .mr-go { width: 100%; }
}
.mr-bar { position: fixed; inset-inline: 0; bottom: 0; z-index: 40; display: flex; justify-content: center; padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: rgba(7,24,44,.9); border-top: 1px solid rgba(150,217,232,.35); backdrop-filter: blur(10px); transition: transform .35s ease; }
.mr-bar.mr-away { transform: translateY(110%); visibility: hidden; transition: transform .35s ease, visibility 0s .35s; }
.mr-now { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; min-width: min(320px, 100%); padding: 0 34px; border-radius: 999px; background: #96d9e8; color: #0B233F; font-weight: 700; font-size: 17px; text-decoration: none; }
.mr-now:hover { background: #fff; }
@media (prefers-reduced-motion: no-preference) {
  .mr-now { animation: mr-pulse 2.6s ease-in-out infinite; }
  /* 3D slides: blocks swing into place as they scroll into view */
  .mr-anim main, .mr-anim footer { overflow-x: clip; }
  .mr-anim .mr-3d { opacity: 0; transition: opacity .8s ease, transform 1.15s cubic-bezier(.19,1,.22,1); will-change: transform, opacity; }
  .mr-anim .mr-3d-up { transform: perspective(1100px) translate3d(0, 110px, -220px) rotateX(38deg); transform-origin: 50% 100%; }
  .mr-anim .mr-3d-left { transform: perspective(1100px) translate3d(-140px, 40px, -240px) rotateY(42deg); }
  .mr-anim .mr-3d-right { transform: perspective(1100px) translate3d(140px, 40px, -240px) rotateY(-42deg); }
  /* narrow screens: turn in place, without sliding in from beyond the edge */
  @media (max-width: 900px) {
    .mr-anim .mr-3d-left { transform: perspective(1100px) translate3d(0, 60px, -260px) rotateY(34deg); }
    .mr-anim .mr-3d-right { transform: perspective(1100px) translate3d(0, 60px, -260px) rotateY(-34deg); }
  }
  .mr-anim .mr-3d.mr-in { opacity: 1; transform: none; }
}
/* phones and tablets: .mr-lite is set by the script below */
.mr-lite .mr-bar, .mr-lite .cdown { backdrop-filter: none !important; background: #07182c; }
.mr-lite .mr-now { animation: none; }
.mr-lite *, .mr-lite *::before, .mr-lite *::after { backdrop-filter: none !important; }
.mr-lite .trophy-wrap::before, .mr-lite .trophy-wrap::after, .mr-lite .trophy-cta::before, .mr-lite .trophy-cta::after,
.mr-lite .gp-banner::before, .mr-lite .btn-soon::after { display: none !important; }
.mr-lite .journey *, .mr-lite .spine::before, .mr-lite .cat-card, .mr-lite .gp-banner, .mr-lite .scroll-cue svg { animation: none !important; }
@media (prefers-reduced-motion: no-preference) {
  .mr-lite.mr-anim .mr-3d { transition: opacity .35s ease-out, transform .45s ease-out; will-change: auto; }
  .mr-lite.mr-anim .mr-3d-up, .mr-lite.mr-anim .mr-3d-left, .mr-lite.mr-anim .mr-3d-right { transform: translate3d(0, 24px, 0); }
  .mr-lite.mr-anim .mr-3d.mr-in { transform: none; }
}
@keyframes mr-pulse { 50% { box-shadow: 0 0 0 7px rgba(150,217,232,.22); } }
</style>
</head>"""
    html = must(r"</head>", lambda m: STYLE, html, count=1)

    # a category page follows requests only inside its own category (the client page keeps the chooser at /status)
    if only and not client:
        html = html.replace('href="/status"', f'href="/status/{only}"')

    name = "client.html" if client else f"register-{only}.html" if only else "home.html"
    out = root / "public" / name
    out.write_text(html, encoding="utf-8", newline="\n")
    print("wrote", out.name, f"{out.stat().st_size // 1024} KB; removed:", ", ".join(removed))


# the home address ("/") redirects to the client page, so no home page is built
for page in (*(key for key, _, _ in CARDS), "client"):
    build(page)
