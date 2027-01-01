=== AgeVerify — Privacy-first Age Verification ===
Contributors: moswebgr
Tags: age verification, privacy, identity, social media
Requires at least: 6.2
Requires PHP: 8.0
Stable tag: 0.1.0

Adds an AgeVerify popup button to WordPress pages.

== Installation ==
1. Copy the ageverify directory into wp-content/plugins/.
2. Activate "AgeVerify — Privacy-first Age Verification".
3. Open Settings > AgeVerify.
4. Set the HTTPS API URL and public application ID registered for your site's exact origin.
5. Add `define('AGEVERIFY_API_KEY', 'your-private-api-key');` to wp-config.php. Keep this secret out of the browser and source control.
6. Add [age_verify] to show the button, or wrap protected content in [age_verify_gate]...[/age_verify_gate].

The WordPress server confirms the result against the authenticated AgeVerify partner API. When the threshold is met, it sets a signed, HttpOnly cookie valid for one hour. The gate shortcode checks that cookie in PHP. Exclude pages containing gated content from full-page caching, otherwise a cache could serve protected content to another visitor.

Optional shortcode attributes:
[age_verify minimum_age="18" purpose="social-platform-access" jurisdiction="EU" label="Verify my age"]

== Important ==
This is an early integration plugin with a server-side shortcode gate. The current API has no EU wallet proof verifier configured, so a real age check cannot yet be completed. Never grant access based on a browser event; the WordPress server must retrieve the authoritative result after a genuine trusted proof has been validated.

== Privacy ==
The plugin does not request or store identity documents or dates of birth.
