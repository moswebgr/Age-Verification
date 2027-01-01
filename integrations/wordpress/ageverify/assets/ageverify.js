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
      status.textContent = "Proof flow completed. The website backend must confirm the authoritative result.";
      root.dispatchEvent(new CustomEvent("ageverify:complete", {
        bubbles: true, detail: { verificationId: result.verificationId || null }
      }));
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
