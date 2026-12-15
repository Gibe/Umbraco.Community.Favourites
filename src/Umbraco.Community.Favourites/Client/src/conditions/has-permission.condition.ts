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
  #host: UmbControllerHost;
  #hasPermission = false;
  #loadStarted = false;
  // Undefined until the preference has loaded, so opted-out users never see a flash of enabled actions
  // that would fire requests the server rejects with 403
  #optedIn: boolean | undefined;

  #onPreferenceChanged = (event: Event) => {
    this.#optedIn = (event as CustomEvent<FavouritesPreference>).detail.enabled;
    this.#update();
  };

  constructor(
    host: UmbControllerHost,
    args: UmbConditionControllerArguments<HasPermissionConditionConfig>,
  ) {
    super(host, args);
    this.#host = host;

    this.consumeContext(UMB_CURRENT_USER_CONTEXT, (context) => {
      // Umbraco 19: a condition stays undefined until it resolves, so deny explicitly when there is no context
      if (!context) {
        this.#hasPermission = false;
        this.#update();
        return;
      }

      this.observe(context.fallbackPermissions, (permissions) => {
        this.#hasPermission = permissions?.includes(FAVOURITES_USE_PERMISSION_VERB) ?? false;
        this.#update();
        this.#loadPreference();
      });
    });

    window.addEventListener(FAVOURITES_PREFERENCE_CHANGED_EVENT, this.#onPreferenceChanged);
  }

  // Only worth asking once we know the user's group grants Favourites at all
  #loadPreference() {
    if (!this.#hasPermission || this.#loadStarted) {
      return;
    }

    this.#loadStarted = true;

    getFavouritesPreference(this.#host).then((preference) => {
      // A change event that arrived while the lookup was in flight is newer than this result, so keep it.
      // A failed lookup leaves the condition unpermitted rather than guessing.
      if (this.#optedIn === undefined && preference) {
        this.#optedIn = preference.enabled;
        this.#update();
      }
    });
  }

  #update() {
    this.permitted = this.#hasPermission && this.#optedIn === true;
  }

  override destroy() {
    window.removeEventListener(FAVOURITES_PREFERENCE_CHANGED_EVENT, this.#onPreferenceChanged);
    super.destroy();
  }
}
