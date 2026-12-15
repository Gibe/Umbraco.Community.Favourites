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

export default class HasPermissionCondition
  extends UmbConditionBase<HasPermissionConditionConfig>
  implements UmbExtensionCondition
{
  #host: UmbControllerHost;
  #hasPermission = false;
  #loadStarted = false;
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
      this.observe(context?.fallbackPermissions, (permissions) => {
        this.#hasPermission = permissions?.includes(FAVOURITES_USE_PERMISSION_VERB) ?? false;
        this.#update();
        this.#loadPreference();
      });
    });

    window.addEventListener(FAVOURITES_PREFERENCE_CHANGED_EVENT, this.#onPreferenceChanged);
  }

  #loadPreference() {
    if (!this.#hasPermission || this.#loadStarted) {
      return;
    }

    this.#loadStarted = true;

    getFavouritesPreference(this.#host).then((preference) => {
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
