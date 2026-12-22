(function () {
  var menu = document.querySelector(".navigation");
  var menuButton = document.querySelector(".navigation__button");
  if (!menu || !menuButton) return;

  var drawerQuery = window.matchMedia("(max-width: 61.24em)");

  function isDrawer() {
    return drawerQuery.matches;
  }

  function setOpen(open) {
    var active = isDrawer() && open;
    menu.classList.toggle("is-active", active);
    menuButton.classList.toggle("is-active", active);
    menuButton.setAttribute("aria-expanded", active ? "true" : "false");
    menuButton.setAttribute("aria-label", active ? "Close menu" : "Open menu");
    if (isDrawer() && !active) {
      menu.setAttribute("aria-hidden", "true");
      menu.inert = true;
    } else {
      menu.removeAttribute("aria-hidden");
      menu.inert = false;
    }
  }

  menuButton.addEventListener("click", function () {
    setOpen(!menu.classList.contains("is-active"));
  });

  menu.addEventListener("click", function (event) {
    var link = event.target.closest("a");
    if (!link || !isDrawer()) return;
    var href = link.getAttribute("href") || "";
    setOpen(false);
    if (href.charAt(0) === "#") {
      var target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", href);
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !menu.classList.contains("is-active")) return;
    setOpen(false);
    menuButton.focus();
  });

  function syncDrawer() {
    if (!isDrawer() || !menu.classList.contains("is-active")) setOpen(false);
  }

  if (drawerQuery.addEventListener) drawerQuery.addEventListener("change", syncDrawer);
  else if (drawerQuery.addListener) drawerQuery.addListener(syncDrawer);

  document.addEventListener("DOMContentLoaded", syncDrawer);
  syncDrawer();
})();
