import { n as e, r as t, t as n } from "./constants-CR0UO4gL.js";
import { UserDataService as r } from "@umbraco-cms/backoffice/external/backend-api";
import { tryExecute as i } from "@umbraco-cms/backoffice/resources";
//#region src/permissions/preference.ts
var a;
function o(e) {
	return a ??= s(e).then((e) => (e || (a = void 0), e)), a;
}
async function s(n) {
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
async function c(o, s, c) {
	let l = c ?? crypto.randomUUID(), u = {
		key: l,
		group: t,
		identifier: e,
		value: s ? "true" : "false"
	}, { error: d } = c ? await i(o, r.putUserData({ body: u })) : await i(o, r.postUserData({ body: u }));
	if (d) return;
	let f = {
		enabled: s,
		key: l
	};
	return a = Promise.resolve(f), window.dispatchEvent(new CustomEvent(n, { detail: f })), s && window.dispatchEvent(new CustomEvent("favourites-updated")), f;
}
//#endregion
export { c as n, o as t };

//# sourceMappingURL=preference-BZAa12lq.js.map