# WordPress integration (starter)

This directory contains the initial native WordPress plugin integration.

## Intended administrator experience

- Configure the Age Verification API base URL and public application ID.
- Set the default minimum age and purpose.
- Add the verification button with the `[age_verify]` shortcode or a block.
- Select a supported page/route placement and localised button text.
- Keep private server credentials in WordPress server-side settings only.

## Current status

The initial plugin is in `ageverify/`. It provides a shortcode button, a WordPress REST proxy that retrieves the authoritative result with the server-side API key, and an `[age_verify_gate]` shortcode that checks a signed HttpOnly cookie in PHP. The EU wallet proof verifier is not implemented yet, so the end-to-end flow cannot approve a real user. Do not protect content based only on the browser popup event.

## Implementation requirements

- Use the WordPress Settings API for configuration and capability checks.
- Enqueue the SDK with `wp_enqueue_script`; do not inline secrets.
- Use the WordPress REST API to retrieve the authoritative partner result; define `AGEVERIFY_API_KEY` in `wp-config.php` so the private key never reaches the browser.
- Use nonces for WordPress administrative actions and strict validation/sanitisation.
- Provide shortcode and Gutenberg block interfaces.
- Make the UI keyboard accessible and translatable.
- Exclude gated pages from full-page caches and test the cookie gate on the actual hosting/cache stack.
- Add automated tests across supported WordPress/PHP versions before release.

See the [WordPress REST API handbook](https://developer.wordpress.org/rest-api/) and [plugin REST API handbook](https://developer.wordpress.org/plugins/rest-api/).
