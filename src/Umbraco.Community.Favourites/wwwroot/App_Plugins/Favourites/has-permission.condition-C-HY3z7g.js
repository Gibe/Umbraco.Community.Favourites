import { t as e } from "./constants-CR0UO4gL.js";
import { t } from "./preference-CAgKj1kr.js";
import { UmbConditionBase as n } from "@umbraco-cms/backoffice/extension-registry";
import { UMB_CURRENT_USER_CONTEXT as r } from "@umbraco-cms/backoffice/current-user";
//#region src/conditions/has-permission.condition.ts
var i = class extends n {
	#e = !1;
	#t;
	#n = (e) => {
		this.#t = e.detail.enabled, this.#r();
	};
	constructor(n, i) {
		super(n, i), this.consumeContext(r, (e) => {
			this.observe(e?.fallbackPermissions, (e) => {
				this.#e = e?.includes("Favourites.Use") ?? !1, this.#r();
			});
		}), window.addEventListener(e, this.#n), t(n).then((e) => {
			this.#t === void 0 && e && (this.#t = e.enabled, this.#r());
		});
	}
	#r() {
		this.permitted = this.#e && this.#t === !0;
	}
	destroy() {
		window.removeEventListener(e, this.#n), super.destroy();
	}
};
//#endregion
export { i as default };

//# sourceMappingURL=has-permission.condition-C-HY3z7g.js.map