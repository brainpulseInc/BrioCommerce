(function () {
  var header = document.querySelector(".header");
  var hero = document.querySelector(".banner");
  var filters = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll(".showcase-card[data-status]");
  var soldNote = document.querySelector(".sold-note");

  function updateHeader() {
    if (!header || !hero) return;
    header.classList.toggle("is-scrolled", hero.getBoundingClientRect().bottom <= 72);
  }

  if (header && hero) {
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
        card.hidden = filter !== "all" && status !== filter;
      });
      if (soldNote) soldNote.hidden = filter === "active";
    });
  });
})();
