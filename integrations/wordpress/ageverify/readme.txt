=== AgeVerify — Privacy-first Age Verification ===
Contributors: moswebgr
Tags: age verification, privacy, identity, social media
Requires at least: 6.2
Requires PHP: 8.0
Stable tag: 0.1.0
License: GPL-2.0-or-later

Adds an AgeVerify popup button to WordPress pages.

== Installation ==
1. Copy the ageverify directory into wp-content/plugins/.
2. Activate "AgeVerify — Privacy-first Age Verification".
3. Open Settings > AgeVerify.
4. Set the HTTPS API URL and public application ID registered for your site's exact origin.
5. Add [age_verify] to a page or post.

Optional shortcode attributes:
[age_verify minimum_age="18" purpose="social-platform-access" jurisdiction="EU" label="Verify my age"]

== Important ==
This is an early integration plugin. It displays the verification UX but does not yet enforce a content access gate. The current API has no EU wallet proof verifier configured. Never grant access based on the browser event; your server must retrieve the authoritative result from the partner API after a real trusted proof has been validated.

== Privacy ==
The plugin does not request or store identity documents or dates of birth.
