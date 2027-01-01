/**
 * Age Verification popup SDK (early integration client).
 *
 * The widget does not identify users or validate credentials itself.
 * It delegates the proof flow to the configured Age Verification server.
 * Never treat browser-side state as proof of age.
 */
(function (global) {
  "use strict";

  function createAgeVerify(options) {
    if (!options || !options.apiBaseUrl || !options.appId) {
      throw new Error("AgeVerify requires apiBaseUrl and appId");
    }

    var apiBase = new URL(options.apiBaseUrl);
    if (apiBase.protocol !== "https:" && apiBase.hostname !== "localhost") {
      throw new Error("AgeVerify API must use HTTPS");
    }

    var allowedAuthOrigins = (options.allowedAuthOrigins || [])
      .map(function (origin) { return new URL(origin).origin; });

    function request(path, body) {
      return fetch(new URL(path, apiBase.origin + apiBase.pathname.replace(/\/$/, "") + "/"), {
        method: body ? "POST" : "GET",
        headers: Object.assign(
          { "Accept": "application/json", "X-AgeVerify-App": options.appId },
          body ? { "Content-Type": "application/json" } : {}
        ),
        body: body ? JSON.stringify(body) : undefined,
        credentials: "omit",
        cache: "no-store"
      }).then(function (response) {
        if (!response.ok) throw new Error("Age verification request failed (" + response.status + ")");
        return response.json();
      });
    }

    function verify(config) {
      config = config || {};
      var threshold = Number(config.minimumAge || 18);
      if (!Number.isInteger(threshold) || threshold < 1 || threshold > 120) {
        return Promise.reject(new Error("minimumAge must be an integer from 1 to 120"));
      }

      return request("v1/sessions", {
        purpose: config.purpose || "access",
        minimum_age: threshold,
        jurisdiction: config.jurisdiction || null,
        return_url: global.location.origin + global.location.pathname
      }).then(function (session) {
        if (!session.session_id || !session.authorization_url || !session.status_url) {
          throw new Error("Invalid session response from AgeVerify server");
        }

        var authUrl = new URL(session.authorization_url);
        if (authUrl.protocol !== "https:" || allowedAuthOrigins.indexOf(authUrl.origin) === -1) {
          throw new Error("Authorization URL origin is not allow-listed");
        }

        var popup = global.open(
          authUrl.href,
          "ageverify-" + session.session_id,
          "popup,width=520,height=720,resizable=yes,scrollbars=yes"
        );

        if (!popup) throw new Error("Popup blocked. Please allow popups and try again.");

        return new Promise(function (resolve, reject) {
          var finished = false;
          var started = Date.now();
          var timeoutMs = Number(options.timeoutMs || 180000);
          var pollMs = Number(options.pollIntervalMs || 1500);

          function cleanup() {
            if (timer) global.clearInterval(timer);
            if (deadline) global.clearTimeout(deadline);
            if (popup && !popup.closed) popup.close();
          }

          function fail(error) {
            if (finished) return;
            finished = true;
            cleanup();
            reject(error);
          }

          function poll() {
            if (finished) return;
            if (popup.closed && Date.now() - started > 3000) {
              fail(new Error("Verification window was closed"));
              return;
            }
            request(session.status_url, null).then(function (result) {
              if (result.status === "verified") {
                finished = true;
                cleanup();
                resolve({
                  verified: true,
                  minimumAge: threshold,
                  verificationId: result.verification_id || null
                });
              } else if (result.status === "denied" || result.status === "expired" || result.status === "failed") {
                fail(new Error("Age verification " + result.status));
              }
            }).catch(fail);
          }

          var timer = global.setInterval(poll, pollMs);
          var deadline = global.setTimeout(function () {
            fail(new Error("Age verification timed out"));
          }, timeoutMs);
          poll();
        });
      });
    }

    return { verify: verify };
  }

  global.AgeVerify = { create: createAgeVerify };
})(window);
