/**
 * AgeVerify browser SDK.
 * Browser events are UX signals only; the platform backend must retrieve the
 * authoritative outcome from /v1/partner/... using its private API key.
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

    function request(path, body, sessionToken) {
      var headers = { "Accept": "application/json", "X-AgeVerify-App": options.appId };
      if (body) headers["Content-Type"] = "application/json";
      if (sessionToken) headers.Authorization = "Bearer " + sessionToken;
      var url = new URL(path, apiBase.origin + apiBase.pathname.replace(/\/$/, "") + "/");
      url.searchParams.set("app_id", options.appId);
      return fetch(url, {
        method: body ? "POST" : "GET",
        headers: headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "strict-origin-when-cross-origin"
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

      // Open synchronously during the user's click so popup blockers do not
      // reject the window after the asynchronous session-creation request.
      var popup = global.open("about:blank", "ageverify-pending", "popup,width=520,height=720,resizable=yes,scrollbars=yes");
      if (!popup) return Promise.reject(new Error("Popup blocked. Please allow popups and try again."));

      return request("v1/sessions", {
        purpose: config.purpose || "access",
        minimum_age: threshold,
        jurisdiction: config.jurisdiction || null
      }).then(function (session) {
        if (!session.session_id || !session.session_token || !session.authorization_url || !session.status_url) {
          throw new Error("Invalid session response from AgeVerify server");
        }

        var authUrl = new URL(session.authorization_url);
        if ((authUrl.protocol !== "https:" && authUrl.hostname !== "localhost") ||
            allowedAuthOrigins.indexOf(authUrl.origin) === -1) {
          throw new Error("Authorization URL origin is not allow-listed");
        }

        popup.name = "ageverify-" + session.session_id;
        popup.location.href = authUrl.href;

        return new Promise(function (resolve, reject) {
          var finished = false;
          var started = Date.now();
          var timeoutMs = Number(options.timeoutMs || 180000);
          var pollMs = Number(options.pollIntervalMs || 1500);
          var timer;
          var deadline;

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
            request(session.status_url, null, session.session_token).then(function (result) {
              if (result.status === "verified") {
                if (result.age_threshold_met !== true) {
                  fail(new Error("The required age threshold was not met"));
                  return;
                }
                finished = true;
                cleanup();
                resolve({
                  verified: true,
                  minimumAge: threshold,
                  verificationId: session.session_id
                });
              } else if (result.status === "denied" || result.status === "expired" || result.status === "failed") {
                fail(new Error("Age verification " + result.status));
              }
            }).catch(fail);
          }

          timer = global.setInterval(poll, pollMs);
          deadline = global.setTimeout(function () {
            fail(new Error("Age verification timed out"));
          }, timeoutMs);
          poll();
        });
      }).catch(function (error) {
        if (popup && !popup.closed) popup.close();
        throw error;
      });
    }

    return { verify: verify };
  }

  global.AgeVerify = { create: createAgeVerify };
})(window);
