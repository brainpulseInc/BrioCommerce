(function () {
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var form = document.querySelector(".invest__form");
  if (!form) return;

  var confirmEl = document.querySelector(".invest__confirm");
  var confirmHeading = confirmEl ? confirmEl.querySelector("h2") : null;
  var confirmCopy = confirmEl ? confirmEl.querySelector(".invest__confirm-copy") : null;
  var summary = document.querySelector(".invest__summary");
  var actions = document.querySelector(".invest__confirm-actions");
  var copyButton = document.querySelector(".invest__copy");
  var submit = form.querySelector(".invest__submit");
  var details = "";
  var defaultLabel = submit ? submit.textContent : "Submit";

  function field(name) {
    var element = form.elements[name];
    return element ? String(element.value || "").trim() : "";
  }

  function setError(id, message) {
    var input = document.getElementById(id);
    var error = document.getElementById(id + "-error");
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
    if (!error) return;
    error.hidden = !message;
    error.textContent = message || "";
  }

  function validate() {
    var name = field("name");
    var email = field("email");
    var preference = field("preference");
    var ok = true;

    if (!name) {
      setError("invest-name", "Enter your name.");
      ok = false;
    } else {
      setError("invest-name", "");
    }

    if (!email) {
      setError("invest-email", "Enter your email address.");
      ok = false;
    } else if (!EMAIL_RE.test(email)) {
      setError("invest-email", "Enter a valid email address.");
      ok = false;
    } else {
      setError("invest-email", "");
    }

    if (!preference) {
      setError("invest-preference", "Select an investment preference.");
      ok = false;
    } else {
      setError("invest-preference", "");
    }

    return ok;
  }

  function buildDetails() {
    return [
      "Name: " + field("name"),
      "Email: " + field("email"),
      "Investment preference: " + (field("preference") || "Not specified"),
      "Minimum investment interest: " + (field("minInvestment") || "Not specified"),
      "Maximum investment interest: " + (field("maxInvestment") || "Not specified"),
      "Investment experience: " + (field("experience") || "Not specified")
    ].join("\n");
  }

  function revealConfirm() {
    if (!confirmEl) return;
    confirmEl.hidden = false;
    confirmEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showSuccess() {
    details = "";
    form.hidden = true;
    if (confirmHeading) confirmHeading.textContent = "Inquiry received";
    if (confirmCopy) {
      confirmCopy.textContent = "Our founding operators will review your note and follow up within 24 hours.";
    }
    if (summary) summary.hidden = true;
    if (actions) actions.hidden = true;
    revealConfirm();
  }

  function showFallback() {
    details = buildDetails();
    form.hidden = false;
    if (confirmHeading) confirmHeading.textContent = "We couldn't send your inquiry";
    if (confirmCopy) {
      confirmCopy.textContent = "Your details are still in the form. Copy them or email questions@briocommerce.com so nothing is lost.";
    }
    if (summary) {
      summary.hidden = false;
      summary.textContent = details;
    }
    if (actions) actions.hidden = false;
    if (copyButton) copyButton.textContent = "Copy details";
    revealConfirm();
  }

  function copyDetails() {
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
  }

  if (copyButton) copyButton.addEventListener("click", copyDetails);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) {
      var invalid = form.querySelector("[aria-invalid='true']");
      if (invalid) invalid.focus();
      return;
    }

    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending…";
    }

    fetch("/api/invest", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: field("name"),
        email: field("email"),
        preference: field("preference"),
        minInvestment: field("minInvestment"),
        maxInvestment: field("maxInvestment"),
        experience: field("experience"),
        website: field("website")
      })
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, status: response.status, data: data };
        }).catch(function () {
          return { ok: false, status: response.status, data: null };
        });
      })
      .then(function (result) {
        if (result.ok && result.data && result.data.ok) {
          form.reset();
          showSuccess();
          return;
        }
        if (result.status === 400 && result.data && result.data.error) {
          if (confirmEl) confirmEl.hidden = true;
          form.hidden = false;
          return;
        }
        showFallback();
      })
      .catch(function () {
        showFallback();
      })
      .finally(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = defaultLabel;
        }
      });
  });
})();
