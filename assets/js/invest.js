(function () {
  var form = document.querySelector(".invest__form");
  if (!form) return;

  var confirmEl = document.querySelector(".invest__confirm");
  var summary = document.querySelector(".invest__summary");
  var copyButton = document.querySelector(".invest__copy");
  var mailLink = document.querySelector(".invest__mail");
  var details = "";

  function field(name) {
    var element = form.elements[name];
    return element ? String(element.value || "").trim() : "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var lines = [
      "Name: " + field("name"),
      "Email: " + field("email"),
      "Investment preference: " + field("preference"),
      "Minimum investment interest: " + (field("minimum") || "Not specified"),
      "Maximum investment interest: " + (field("maximum") || "Not specified"),
      "Investment experience: " + (field("experience") || "Not specified")
    ];
    details = lines.join("\n");
    var href = "mailto:questions@briocommerce.com?subject=" +
      encodeURIComponent("Invest with Brio Commerce") +
      "&body=" + encodeURIComponent(details);

    summary.textContent = details;
    mailLink.setAttribute("href", href);
    form.hidden = true;
    confirmEl.hidden = false;
    window.location.href = href;
  });

  copyButton.addEventListener("click", function () {
    function markCopied() {
      copyButton.textContent = "Copied";
    }

    function fallbackCopy() {
      try {
        var area = document.createElement("textarea");
        area.value = details;
        area.setAttribute("aria-hidden", "true");
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        markCopied();
      } catch (error) {
        copyButton.textContent = "Copy details";
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(details).then(markCopied).catch(fallbackCopy);
      return;
    }
    fallbackCopy();
  });
})();
