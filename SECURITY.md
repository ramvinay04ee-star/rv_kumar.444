# Security notes

This is a static birthday website intended for GitHub Pages.

## Included protections
- A restrictive Content Security Policy limits scripts, styles, fonts, connections, frames, and plugins to the sources the site uses.
- The service worker only handles same-origin requests and the two Google Fonts hosts used by the page.
- The service worker cache version is bumped so returning browsers refresh the updated files.
- `.nojekyll` ensures GitHub Pages publishes files and folders without Jekyll processing.

## GitHub account and repository hardening
1. Enable two-factor authentication (2FA) on the GitHub account.
2. Keep the repository private if the GitHub plan and Pages setup support the desired visibility; note that a public Pages site is still publicly viewable.
3. Enable branch protection / rulesets for the publishing branch where available. Require review for changes if others have write access.
4. Review repository collaborators and remove anyone who does not need write access.
5. Never commit passwords, access tokens, private keys, or personal account credentials.
6. Keep HTTPS enabled in Settings → Pages. GitHub Pages controls HTTPS and response headers; this static site cannot set server response headers itself.

## Important limitations
GitHub Pages is static hosting. It does not provide server-side authentication, rate limiting, a firewall/WAF configuration, or configurable response headers for this project. The CSP in `index.html` is a browser-side defense-in-depth policy; it is not a substitute for secure GitHub account access or server response headers. Inline scripts/styles are currently allowed to preserve the existing design and behavior, which makes this policy less strict than a nonce/hash-based CSP.
