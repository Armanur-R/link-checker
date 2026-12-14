// Grab the elements we need from the page
const form = document.getElementById("check-form");
const input = document.getElementById("link-input");
const result = document.getElementById("result");
const warningList = document.getElementById("warnings");
const summary = document.getElementById("summary");

// A short starter list of link shorterners
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly", "buff.ly", "adf.ly", "bit.do", "cutt.ly", "shorte.st", "soo.gd", "s.id", "v.gd"];

// Domains that are often impersonated
const TRUSTED = ["paypal.com", "google.com", "apple.com", "microsoft.com", "amazon.com", "facebook.com", "twitter.com", "linkedin.com", "instagram.com", "github.com", "dropbox.com"];

// Endings where the registered domain needs three parts (short sample)
const TWO_PART_SUFFIXES = ["co.uk", "org.uk", "ac.uk", "gov.uk", "com.au", "co.nz", "co.jp", "com.br", "co.in", "github.io", "pages.dev", "workers.dev"];
// Turn the text into a URL object, or return null if it isn't a link
function parseLink(text) {
    // New URL() needs a scheme shuch as https://
    const withScheme = text.includes("://") ? text : "https://" + text;

    try {
        const url = new URL(withScheme);
        // Requires a dot (or an IPv6 bracket), so "hello" is rejected
        const host = url.hostname;
        return host.includes(".") || host.startsWith("[") ? url : null;
    }   catch (error) {
        return null;
    }
}

// True if the host is a trusted domain or one of its subdomains
function isOfficial(host) {
  return TRUSTED.some(function (domain) {
    return host === domain || host.endsWith("." + domain);
  });
}

// Undo common character swaps, such as 1 for l
function normalize(text) {
  return text
    .replaceAll("0", "o")
    .replaceAll("1", "l")
    .replaceAll("3", "e")
    .replaceAll("5", "s")
    .replaceAll("rn", "m")
    .replaceAll("vv", "w");
}

// Return warnings about domains that imitate other ones
function findImitations(host) {
  const warnings = [];

  // Browsers encode non-English characters as labels starting with xn--
  if (host.split(".").some((label) => label.startsWith("xn--"))) {
    warnings.push("Contains special characters that may imitate English letters.");
  }

  if (isOfficial(host)) {
    return warnings;
  }

  for (const domain of TRUSTED) {
    const brand = domain.split(".")[0]; // "paypal.com" becomes "paypal"

    if (host.includes(brand)) {
      warnings.push("Mentions " + brand + " but isn't " + domain + ".");
    } else if (normalize(host).includes(brand)) {
      warnings.push("Looks like an imitation of " + domain + ".");
    }
  }

  return warnings;
}

// Cut a hostname down to the part its owner registered
function getRegisteredDomain(host) {
  // IP addresses have no registered domain, so leave them whole
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith("[")) {
    return host;
  }

  const parts = host.split(".");
  const lastTwo = parts.slice(-2).join(".");
  const count = TWO_PART_SUFFIXES.includes(lastTwo) ? 3 : 2;

  return parts.slice(-count).join(".");
}

// Return a list of warning messages for a URL object
function findWarnings(url) {
    const warnings = [];
    const host = url.hostname;

    if (url.username !== "") {
        warnings.push("Text before an @ can disguise where the link goes.");
    }

    if (url.protocol === "http:") {
        warnings.push("Not using HTTPS, so the connection isn't encrypted.");
    }

    // Four group of digits (IPv4), or square brackets (IPv6)
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith("[")) {
        warnings.push("Uses an IP address instead of a domain name.");
    }

    if (SHORTENERS.includes(host.replace(/^www\./, ""))) {
        warnings.push("Shortened link, so the real destination is hidden.");
    }

    warnings.push(...findImitations(host));

    return warnings;
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Clear previous results
    warningList.textContent = "";
    summary.textContent = "";
    summary.className = "";
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");

    const url = parseLink(input.value.trim());

    if (url === null) {
      result.textContent = "Enter a web address, for example: https://www.example.com";
      input.setAttribute("aria-invalid", "true"); // Marks the input as wrong
      input.setAttribute("aria-describedby", "result"); // Linkes the message to it
      return;
    }

      const domain = getRegisteredDomain(url.hostname);
  result.textContent = "Registered domain: " + domain;

  if (domain !== url.hostname) {
    result.textContent += " (full address: " + url.hostname + ")";
  }

    const warnings = findWarnings(url);

    if (warnings.length === 0) {
        summary.textContent = "No warning signs found by these checks.";
    } else {
        const word = warnings.length === 1 ? "sign" : "signs";
        summary.textContent = warnings.length + " warning " + word + " found";
        summary.className =  "alert";
    }

    for (const warning of warnings) {
        const item = document.createElement("li");
        item.textContent = warning;
        warningList.appendChild(item);
    }
});