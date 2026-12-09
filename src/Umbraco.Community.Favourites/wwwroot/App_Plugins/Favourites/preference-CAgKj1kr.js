import { n as e, r as t, t as n } from "./constants-CR0UO4gL.js";
import { UserDataService as r } from "@umbraco-cms/backoffice/external/backend-api";
import { tryExecute as i } from "@umbraco-cms/backoffice/resources";
//#region src/permissions/preference.ts
async function a(n) {
	let { data: a, error: o } = await i(n, r.getUserData({ query: {
		groups: [t],
		identifiers: [e],
		take: 1
	} }));
	if (o || !a) return;
	let s = a.items?.[0];
	return {
		enabled: s?.value?.toLowerCase() !== "false",
		key: s?.key
	};
}
async function o(a, o, s) {
	let c = s ?? crypto.randomUUID(), l = {
		key: c,
		group: t,
		identifier: e,
		value: o ? "true" : "false"
	}, { error: u } = s ? await i(a, r.putUserData({ body: l })) : await i(a, r.postUserData({ body: l }));
	if (u) return;
	let d = {
		enabled: o,
		key: c
	};
	return window.dispatchEvent(new CustomEvent(n, { detail: d })), d;
}
//#endregion
export { o as n, a as t };

//# sourceMappingURL=preference-CAgKj1kr.js.map