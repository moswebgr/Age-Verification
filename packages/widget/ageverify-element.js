/**
 * Framework-neutral custom element for the AgeVerify browser SDK.
 *
 * Load ageverify.js before this file. This element only starts the UX flow;
 * the relying platform MUST enforce the result on its authenticated backend.
 *
 * Example:
 * <age-verify-button api-base-url="https://verify.example"
 *   app-id="public-app-id" minimum-age="18">
 *   Verify age
 * </age-verify-button>
 */
(function (global) {
  "use strict";

  if (!global.customElements || !global.HTMLElement) return;
  if (global.customElements.get("age-verify-button")) return;

  class AgeVerifyButton extends global.HTMLElement {
    connectedCallback() {
      if (this._button) return;
      this._button = global.document.createElement("button");
      this._button.type = "button";
      this._button.textContent = this.textContent.trim() || "Verify age";
      this._button.setAttribute("aria-describedby", "age-verify-status");
      this._status = global.document.createElement("span");
      this._status.id = "age-verify-status";
      this._status.setAttribute("role", "status");
      this._status.setAttribute("aria-live", "polite");
      this.append(this._button, this._status);
      this._button.addEventListener("click", () => this.verify());
    }

    async verify() {
      if (!global.AgeVerify) {
        this._status.textContent = "Age verification is not configured.";
        this.dispatchEvent(new CustomEvent("ageverify:error", {
          bubbles: true, detail: { code: "sdk_not_loaded" }
        }));
        return;
      }

      this._button.disabled = true;
      this._status.textContent = "Opening secure age verification…";
      try {
        const client = global.AgeVerify.create({
          apiBaseUrl: this.getAttribute("api-base-url"),
          appId: this.getAttribute("app-id"),
          allowedAuthOrigins: (this.getAttribute("allowed-auth-origins") || "")
            .split(",").map(value => value.trim()).filter(Boolean)
        });
        const result = await client.verify({
          minimumAge: Number(this.getAttribute("minimum-age") || 18),
          jurisdiction: this.getAttribute("jurisdiction") || "EU",
          purpose: this.getAttribute("purpose") || "access"
        });
        this._status.textContent = "Verification flow completed. Your service must confirm the result server-side.";
        this.dispatchEvent(new CustomEvent("ageverify:complete", {
          bubbles: true, detail: { verificationId: result.verificationId || null }
        }));
      } catch (error) {
        this._status.textContent = "Verification could not be completed. Please try again.";
        this.dispatchEvent(new CustomEvent("ageverify:error", {
          bubbles: true, detail: { message: error.message }
        }));
      } finally {
        this._button.disabled = false;
      }
    }
  }

  global.customElements.define("age-verify-button", AgeVerifyButton);
})(window);
