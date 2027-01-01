# WordPress integration (starter)

This directory documents the planned native WordPress plugin integration.

## Intended administrator experience

- Configure the Age Verification API base URL and public application ID.
- Set the default minimum age and purpose.
- Add the verification button with the `[age_verify]` shortcode or a block.
- Select a supported page/route placement and localised button text.
- Keep private server credentials in WordPress server-side settings only.

## Current status

This is an integration specification, not a published or production-ready WordPress plugin. The core API/backend and authenticated server-to-server result retrieval are not implemented yet. Do not protect content based only on the browser popup's completion event.

## Implementation requirements

- Use the WordPress Settings API for configuration and capability checks.
- Enqueue the SDK with `wp_enqueue_script`; do not inline secrets.
- Use the WordPress REST API for server-side transaction creation/result retrieval.
- Use nonces for WordPress administrative actions and strict validation/sanitisation.
- Provide shortcode and Gutenberg block interfaces.
- Make the UI keyboard accessible and translatable.
- Add automated tests across supported WordPress/PHP versions before release.

See the [WordPress REST API handbook](https://developer.wordpress.org/rest-api/) and [plugin REST API handbook](https://developer.wordpress.org/plugins/rest-api/).
