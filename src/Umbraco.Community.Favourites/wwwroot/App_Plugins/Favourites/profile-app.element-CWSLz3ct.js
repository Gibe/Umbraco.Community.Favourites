import "./constants-CR0UO4gL.js";
import { n as e, t } from "./preference-CAgKj1kr.js";
import { t as n } from "./decorate-BJVyhdRd.js";
import { UMB_CURRENT_USER_CONTEXT as r } from "@umbraco-cms/backoffice/current-user";
import { LitElement as i, css as a, customElement as o, html as s, nothing as c, state as l } from "@umbraco-cms/backoffice/external/lit";
import { UmbElementMixin as u } from "@umbraco-cms/backoffice/element-api";
//#region src/profile/profile-app.element.ts
var d = class extends u(i) {
	constructor() {
		super(), this._hasVerb = !1, this._saving = !1, this.consumeContext(r, (e) => {
			this.observe(e?.fallbackPermissions, (e) => {
				this._hasVerb = e?.includes("Favourites.Use") ?? !1;
			});
		}), t(this).then((e) => {
			this._preference = e;
		});
	}
	async #e(t) {
		let n = t.target, r = this._preference?.enabled ?? !0;
		this._saving = !0;
		let i = await e(this, n.checked, this._preference?.key);
		i ? this._preference = i : n.checked = r, this._saving = !1;
	}
	render() {
		return !this._hasVerb || !this._preference ? c : s`
      <uui-box headline="Favourites">
        <uui-toggle
          label="Enable Favourites"
          .checked=${this._preference.enabled}
          ?disabled=${this._saving}
          @change=${this.#e}
        >
          Enable Favourites
        </uui-toggle>
        <p>Show the favourite and pin actions and the Favourites sidebar.</p>
      </uui-box>
    `;
	}
	static {
		this.styles = a`
    p {
      margin: var(--uui-size-space-3) 0 0;
      color: var(--uui-color-text-alt);
    }
  `;
	}
};
n([l()], d.prototype, "_hasVerb", void 0), n([l()], d.prototype, "_preference", void 0), n([l()], d.prototype, "_saving", void 0), d = n([o("favourites-profile-app")], d);
var f = d;
//#endregion
export { f as default };

//# sourceMappingURL=profile-app.element-CWSLz3ct.js.map