import { t as e } from "./constants-CR0UO4gL.js";
import { t } from "./preference-BZAa12lq.js";
import { UmbConditionBase as n } from "@umbraco-cms/backoffice/extension-registry";
import { UMB_CURRENT_USER_CONTEXT as r } from "@umbraco-cms/backoffice/current-user";
//#region src/conditions/has-permission.condition.ts
var i = class extends n {
	#e;
	#t = !1;
	#n = !1;
	#r;
	#i = (e) => {
		this.#r = e.detail.enabled, this.#o();
	};
	constructor(t, n) {
		super(t, n), this.#e = t, this.consumeContext(r, (e) => {
			this.observe(e?.fallbackPermissions, (e) => {
				this.#t = e?.includes("Favourites.Use") ?? !1, this.#o(), this.#a();
			});
		}), window.addEventListener(e, this.#i);
	}
	#a() {
		!this.#t || this.#n || (this.#n = !0, t(this.#e).then((e) => {
			this.#r === void 0 && e && (this.#r = e.enabled, this.#o());
		}));
	}
	#o() {
		this.permitted = this.#t && this.#r === !0;
	}
	destroy() {
		window.removeEventListener(e, this.#i), super.destroy();
	}
};
//#endregion
export { i as default };

//# sourceMappingURL=has-permission.condition-DnlC9j40.js.map