import { n as e, r as t, t as n } from "./constants-CR0UO4gL.js";
import { UserDataService as r } from "@umbraco-cms/backoffice/external/backend-api";
import { tryExecute as i } from "@umbraco-cms/backoffice/resources";
//#region src/permissions/preference.ts
async function a(n) {
	let { data: a } = await i(n, r.getUserData({ query: {
		groups: [t],
		identifiers: [e],
		take: 1
	} })), o = a?.items?.[0];
	return {
		enabled: o?.value?.toLowerCase() !== "false",
		key: o?.key
	};
}
async function o(o, s, c) {
	let l = {
		group: t,
		identifier: e,
		value: s ? "true" : "false"
	}, { error: u } = c ? await i(o, r.putUserData({ body: {
		...l,
		key: c
	} })) : await i(o, r.postUserData({ body: l }));
	if (u) return;
	let d = await a(o);
	return window.dispatchEvent(new CustomEvent(n, { detail: d })), d;
}
//#endregion
export { o as n, a as t };

//# sourceMappingURL=preference-6Z1OtKK6.js.map