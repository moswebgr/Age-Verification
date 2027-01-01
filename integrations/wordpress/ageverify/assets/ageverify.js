(function () {
  "use strict";
  document.addEventListener("click", async function (event) {
    const button = event.target.closest(".ageverify-start");
    if (!button) return;
    const root = button.closest(".ageverify-wordpress");
    const status = root && root.querySelector(".ageverify-status");
    const config = window.AgeVerifyWordPressConfig;
    if (!config || !window.AgeVerify || !status) return;
    button.disabled = true;
    status.textContent = "Opening secure age verification…";
    try {
      const client = window.AgeVerify.create(config);
      const result = await client.verify({
        minimumAge: Number(button.dataset.minimumAge || 18),
        purpose: button.dataset.purpose || "access",
        jurisdiction: button.dataset.jurisdiction || "EU"
      });
      const response = await fetch(config.resultEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ session_id: result.verificationId })
      });
      const authoritative = await response.json();
      if (!response.ok || authoritative.status !== "verified") {
        throw new Error("The server could not confirm the verification result.");
      }
      if (!authoritative.age_threshold_met) {
        status.textContent = "The required age threshold was not met.";
        root.dispatchEvent(new CustomEvent("ageverify:denied", {
          bubbles: true, detail: { minimumAge: authoritative.minimum_age }
        }));
        return;
      }
      status.textContent = "Age verified by the server. Protected WordPress content can now be displayed.";
      root.dispatchEvent(new CustomEvent("ageverify:verified", {
        bubbles: true, detail: { minimumAge: authoritative.minimum_age }
      }));
      // Reload so the PHP shortcode gate can read the newly issued HttpOnly cookie.
      window.setTimeout(function () { window.location.reload(); }, 500);
    } catch (error) {
      status.textContent = "Age verification is unavailable. Please try again later.";
      root.dispatchEvent(new CustomEvent("ageverify:error", {
        bubbles: true, detail: { message: error.message }
      }));
    } finally {
      button.disabled = false;
    }
  });
})();
