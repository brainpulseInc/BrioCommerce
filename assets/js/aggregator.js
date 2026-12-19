(function () {
  var header = document.querySelector(".header");
  var hero = document.querySelector(".banner");
  var filters = document.querySelectorAll("[data-filter]");
  var showcase = document.querySelector(".showcase");
  var exits = document.querySelector(".exits");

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
      if (showcase) showcase.hidden = filter === "sold";
      if (exits) exits.hidden = filter === "active";
    });
  });
})();
