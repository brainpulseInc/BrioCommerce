(function () {
  var header = document.querySelector(".header");
  var hero = document.querySelector(".banner");

  function updateHeader() {
    if (!header || !hero) return;
    header.classList.toggle("is-scrolled", hero.getBoundingClientRect().bottom <= 72);
  }

  if (header && hero) {
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
  }

  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    function updateBackToTop() {
      var hideOnMobile = window.innerWidth <= 768;
      var hideNearContact = false;
      var contact = document.getElementById("contact");
      if (contact) {
        var rect = contact.getBoundingClientRect();
        hideNearContact = rect.top < window.innerHeight && rect.bottom > 0;
      }
      backToTop.hidden = hideOnMobile || hideNearContact || window.scrollY < 600;
    }
    updateBackToTop();
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    window.addEventListener("resize", updateBackToTop);
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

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
    if (reviewIndex < 0) reviewIndex = 0;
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
      var perView = reviewsPerView();
      var maxIndex = Math.max(0, reviewCards.length - perView);
      reviewIndex = Math.min(maxIndex, reviewIndex + 1);
      updateReviews();
    });

    var drag = null;
    reviewsViewport.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target.closest("a, button")) return;
      drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
      reviewsViewport.classList.add("is-dragging");
      if (reviewsViewport.setPointerCapture) reviewsViewport.setPointerCapture(event.pointerId);
    });

    function endDrag(event) {
      if (!drag || (event && event.pointerId !== drag.id)) return;
      var dx = event.clientX - drag.x;
      var dy = event.clientY - drag.y;
      drag = null;
      reviewsViewport.classList.remove("is-dragging");
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
      var perView = reviewsPerView();
      var maxIndex = Math.max(0, reviewCards.length - perView);
      if (dx < 0) reviewIndex = Math.min(maxIndex, reviewIndex + 1);
      else reviewIndex = Math.max(0, reviewIndex - 1);
      updateReviews();
    }

    reviewsViewport.addEventListener("pointerup", endDrag);
    reviewsViewport.addEventListener("pointercancel", function () {
      drag = null;
      reviewsViewport.classList.remove("is-dragging");
    });

    window.addEventListener("resize", updateReviews);
    updateReviews();
  }
})();
