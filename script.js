// Grab the elements we need from the page
const form = document.getElementById("check-form");
const input = document.getElementById("link-input");
const result = document.getElementById("result");

// Turn the text into a URL object, or return null if it isn't a link
function parseLink(text) {
    // New URL() needs a scheme shuch as https://
    const withScheme = text.includes(".") ? text : "https://" + text;

    try {
        const url = new URL(withScheme);
        //Requires a dot, so a single world like "hello" is rejected
        return url.hostname.includes(".") ? url : null;
    }   catch (error) {
        return null;
    }
}

form.addEventListener("submit", function (event) {
    event.preventDefault(); //Stops the page from reloading

    const url = parseLink(input.value.trim());

    if (url == null) {
        result.textContent = "That doesn't look like a link...";
        return;
    }


// textContent treats the value as plain text, never as HTML
result.textContent = "Real domain: " + url.hostname;
});
