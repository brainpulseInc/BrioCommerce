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

  var reviewsTrack = document.querySelector(".merchant-reviews__track");
  var reviewsViewport = document.querySelector(".merchant-reviews__viewport");
  var reviewsPrev = document.querySelector("[data-reviews-prev]");
  var reviewsNext = document.querySelector("[data-reviews-next]");
  var reviewCards = reviewsTrack ? reviewsTrack.querySelectorAll(".merchant-reviews__card") : [];
  var reviewIndex = 0;

  function reviewsPerView() {
    if (window.innerWidth <= 740) return 1;
    if (window.innerWidth <= 979) return 2;
    return 3;
  }

  function updateReviews() {
    if (!reviewsTrack || !reviewCards.length) return;
    var perView = reviewsPerView();
    var maxIndex = Math.max(0, reviewCards.length - perView);
    if (reviewIndex > maxIndex) reviewIndex = maxIndex;
    var cardWidth = reviewCards[0].getBoundingClientRect().width;
    var gap = parseFloat(window.getComputedStyle(reviewsTrack).columnGap || window.getComputedStyle(reviewsTrack).gap) || 0;
    reviewsTrack.style.transform = "translateX(" + (-reviewIndex * (cardWidth + gap)) + "px)";
    if (reviewsPrev) reviewsPrev.disabled = reviewIndex <= 0;
    if (reviewsNext) reviewsNext.disabled = reviewIndex >= maxIndex;
  }

  if (reviewsTrack && reviewsViewport && reviewsPrev && reviewsNext) {
    reviewsPrev.addEventListener("click", function () {
      reviewIndex = Math.max(0, reviewIndex - 1);
      updateReviews();
    });
    reviewsNext.addEventListener("click", function () {
      reviewIndex += 1;
      updateReviews();
    });
    window.addEventListener("resize", updateReviews);
    updateReviews();
  }
})();
