(function () {
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var form = document.getElementById("contact-form");
  var firstField = document.getElementById("contact-name");

  function focusContactField() {
    if (!firstField) return;
    window.setTimeout(function () {
      firstField.focus({ preventScroll: true });
    }, 80);
  }

  function scrollToContact(event) {
    var section = document.getElementById("contact");
    if (!section) return;
    if (event) event.preventDefault();
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#contact");
    }
    focusContactField();
  }

  document.querySelectorAll('a[href="#contact"], a[data-focus-contact]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var href = link.getAttribute("href") || "";
      if (href !== "#contact" && href !== "/#contact") return;
      if (!document.getElementById("contact")) return;
      scrollToContact(event);
    });
  });

  if (window.location.hash === "#contact") {
    focusContactField();
  }

  if (!form) return;

  var submit = form.querySelector(".contact-form__submit");
  var status = document.getElementById("contact-status");
  var statusCopy = document.getElementById("contact-status-copy");
  var fallback = document.getElementById("contact-fallback");
  var summary = document.getElementById("contact-summary");
  var copyButton = document.getElementById("contact-copy");
  var details = "";
  var defaultLabel = submit ? submit.textContent : "Start a confidential conversation";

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
    var appUrl = field("appUrl");
    var ok = true;

    if (!name) {
      setError("contact-name", "Enter your name.");
      ok = false;
    } else {
      setError("contact-name", "");
    }

    if (!email) {
      setError("contact-email", "Enter your work email.");
      ok = false;
    } else if (!EMAIL_RE.test(email)) {
      setError("contact-email", "Enter a valid work email.");
      ok = false;
    } else {
      setError("contact-email", "");
    }

    if (!appUrl) {
      setError("contact-app", "Enter your Shopify app name or URL.");
      ok = false;
    } else {
      setError("contact-app", "");
    }

    return ok;
  }

  function buildDetails() {
    return [
      "Name: " + field("name"),
      "Email: " + field("email"),
      "Shopify app: " + field("appUrl"),
      "Message: " + (field("message") || "Not specified")
    ].join("\n");
  }

  function showStatus(message, showFallback) {
    status.hidden = false;
    statusCopy.textContent = message;
    fallback.hidden = !showFallback;
    if (showFallback) {
      details = buildDetails();
      summary.textContent = details;
    }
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

    submit.disabled = true;
    submit.textContent = "Sending…";
    status.hidden = true;
    fallback.hidden = true;
    if (copyButton) copyButton.textContent = "Copy details";

    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: field("name"),
        email: field("email"),
        appUrl: field("appUrl"),
        message: field("message"),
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
          showStatus("Inquiry received. Our founding operators will review your note and reply within 24 hours.", false);
          return;
        }
        if (result.status === 400 && result.data && result.data.error) {
          showStatus(result.data.error, false);
          return;
        }
        showStatus("We couldn't send your inquiry just now. Copy your details or email us and we'll pick it up from there.", true);
      })
      .catch(function () {
        showStatus("We couldn't send your inquiry just now. Copy your details or email us and we'll pick it up from there.", true);
      })
      .finally(function () {
        submit.disabled = false;
        submit.textContent = defaultLabel;
      });
  });
})();
