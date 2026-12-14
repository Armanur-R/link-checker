// Grab the elements we need from the page
const form = document.getElementById("check-form");
const input = document.getElementById("link-input");
const result = document.getElementById("result");
const warningList = document.getElementById("warnings");

// A short starter list of link shorterners
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly", "buff.ly", "adf.ly", "bit.do", "cutt.ly", "shorte.st", "soo.gd", "s.id", "v.gd"];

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

    return warnings;
}

form.addEventListener("submit", function (event) {
    event.preventDefault();
    warningList.textContent = ""; // Clears the previous warnings

    const url = parseLink(input.value.trim());

    if (url === null) {
        result.textContent = "That doesn't look like a link...";
        return;
    }

    result.textContent = "The real domain: " + url.hostname;

    for (const warning of findWarnings(url)) {
        const item = document.createElement("li");
        item.textContent = warning;
        warningList.appendChild(item);
    }
});