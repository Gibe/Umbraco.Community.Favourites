import { UmbConditionBase } from "@umbraco-cms/backoffice/extension-registry";
import { UMB_CURRENT_USER_CONTEXT } from "@umbraco-cms/backoffice/current-user";
import type {
  UmbConditionConfigBase,
  UmbConditionControllerArguments,
  UmbExtensionCondition,
} from "@umbraco-cms/backoffice/extension-api";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import { HAS_PERMISSION_CONDITION_ALIAS } from "./constants.js";
import {
  FAVOURITES_PREFERENCE_CHANGED_EVENT,
  FAVOURITES_USE_PERMISSION_VERB,
} from "../permissions/constants.js";
import { getFavouritesPreference, type FavouritesPreference } from "../permissions/preference.js";

export type HasPermissionConditionConfig = UmbConditionConfigBase<typeof HAS_PERMISSION_CONDITION_ALIAS>;

// UX only - the API enforces the same rules server side.
// Permitted when a user group grants the verb (admin gate) and the user hasn't opted out in their profile.
export default class HasPermissionCondition
  extends UmbConditionBase<HasPermissionConditionConfig>
  implements UmbExtensionCondition
{
  #hasVerb = false;
  #optedIn = true;

  #onPreferenceChanged = (event: Event) => {
    this.#optedIn = (event as CustomEvent<FavouritesPreference>).detail.enabled;
    this.#update();
  };

  constructor(
    host: UmbControllerHost,
    args: UmbConditionControllerArguments<HasPermissionConditionConfig>,
  ) {
    super(host, args);

    this.consumeContext(UMB_CURRENT_USER_CONTEXT, (context) => {
      this.observe(context?.fallbackPermissions, (permissions) => {
        this.#hasVerb = permissions?.includes(FAVOURITES_USE_PERMISSION_VERB) ?? false;
        this.#update();
      });
    });

    getFavouritesPreference(host).then((preference) => {
      this.#optedIn = preference.enabled;
      this.#update();
    });

    window.addEventListener(FAVOURITES_PREFERENCE_CHANGED_EVENT, this.#onPreferenceChanged);
  }

  #update() {
    this.permitted = this.#hasVerb && this.#optedIn;
  }

  override destroy() {
    window.removeEventListener(FAVOURITES_PREFERENCE_CHANGED_EVENT, this.#onPreferenceChanged);
    super.destroy();
  }
}
