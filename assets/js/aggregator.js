(function () {
  var header = document.querySelector(".header");
  var sheet = document.querySelector(".sheet");
  var filters = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll(".app-card[data-status]");

  function updateHeader() {
    if (!header || !sheet) return;
    header.classList.toggle("is-scrolled", sheet.getBoundingClientRect().top <= 84);
  }

  if (header && sheet) {
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");
      filters.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });
      cards.forEach(function (card) {
        var status = card.getAttribute("data-status");
        var show = filter === "all" || status === filter;
        card.hidden = !show;
      });
    });
  });
})();
