# Link Checker

A browser-based tool that helps you spot suspicious links before you click them.

**Live demo:** https://linkcheck.nurrr.co.uk

## The problem
Phishing links are built to look familiar. A trusted name in a URL doesn't mean
that company owns the site. I wanted a simple tool that shows where a link
really goes and explains the warning signs in plain English.

## What it checks
- **Registered domain:** shows the part of the address someone had to register
- **Text before an `@`:** `https://paypal.com@evil.example` goes to `evil.example`
- **Plain HTTP:** the connection isn't encrypted
- **IP addresses:** used in place of a domain name
- **Link shorteners:** the real destination is hidden
- **Encoded characters:** `xn--` domains can imitate English letters
- **Brand impersonation:** brand names in unofficial domains, and swaps such as
  `0` for `o` or `rn` for `m`

## Security and privacy decisions
- Links are checked in your browser. The tool doesn't send or store what you paste.
- The pasted link is never opened or made clickable.
- Results are added with `textContent`, not `innerHTML`, so pasted text can't
  run as code on the page.

## A bug I fixed
Clicking "Check link" reloaded the page and cleared the box. The browser console
showed an `Invalid regular expression` error: my IP address pattern was missing
a `(`. That one error stopped the whole script from loading, so the form fell
back to its default behaviour.

## Limitations
- No warnings doesn't mean a link is safe.
- The lists of brands, shorteners and domain endings are short samples.
- Some genuine domains are flagged, such as `pineapple.com` for containing "apple".
- Shortened links aren't followed to their destination.
- A link typed without `http://` or `https://` is treated as HTTPS.

## What I'd add next
- Use the [Public Suffix List](https://publicsuffix.org/) for domain endings
- Better lookalike detection

## Built with
HTML, CSS and JavaScript, hosted on Cloudflare Workers.

## Run it yourself
Download the files and open `index.html` in your browser.