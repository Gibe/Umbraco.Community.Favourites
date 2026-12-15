import { LitElement, html, css, customElement, state, nothing } from "@umbraco-cms/backoffice/external/lit";
import { UmbElementMixin } from "@umbraco-cms/backoffice/element-api";
import { UMB_CURRENT_USER_CONTEXT } from "@umbraco-cms/backoffice/current-user";
import { FAVOURITES_USE_PERMISSION_VERB } from "../permissions/constants.js";
import {
  getFavouritesPreference,
  setFavouritesPreference,
  type FavouritesPreference,
} from "../permissions/preference.js";

@customElement("favourites-profile-app")
export default class FavouritesProfileAppElement extends UmbElementMixin(LitElement) {
  @state()
  private _hasPermission = false;

  @state()
  private _preference?: FavouritesPreference;

  @state()
  private _saving = false;

  constructor() {
    super();

    this.consumeContext(UMB_CURRENT_USER_CONTEXT, (context) => {
      this.observe(context?.fallbackPermissions, (permissions) => {
        this._hasPermission = permissions?.includes(FAVOURITES_USE_PERMISSION_VERB) ?? false;
      });
    });

    getFavouritesPreference(this).then((preference) => {
      this._preference = preference;
    });
  }

  async #onToggle(event: Event) {
    const toggle = event.target as HTMLInputElement;
    const previous = this._preference?.enabled ?? true;
    this._saving = true;

    const updated = await setFavouritesPreference(this, toggle.checked, this._preference?.key);
    if (updated) {
      this._preference = updated;
    } else {
      toggle.checked = previous;
    }

    this._saving = false;
  }

  render() {
    if (!this._hasPermission || !this._preference) {
      return nothing;
    }

    return html`
      <uui-box headline="Favourites">
        <uui-toggle
          label="Enable Favourites"
          .checked=${this._preference.enabled}
          ?disabled=${this._saving}
          @change=${this.#onToggle}
        >
          Enable Favourites
        </uui-toggle>
        <p>Show the favourite and pin actions and the Favourites sidebar.</p>
      </uui-box>
    `;
  }

  static styles = css`
    p {
      margin: var(--uui-size-space-3) 0 0;
      color: var(--uui-color-text-alt);
    }
  `;
}
