import { UserDataService } from "@umbraco-cms/backoffice/external/backend-api";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import {
  FAVOURITES_PREFERENCE_CHANGED_EVENT,
  FAVOURITES_USER_DATA_ENABLED_IDENTIFIER,
  FAVOURITES_USER_DATA_GROUP,
} from "./constants.js";

export interface FavouritesPreference {
  // Missing entry means the user never opted out, so Favourites stays on
  enabled: boolean;
  // Key of the existing user data entry, if there is one (needed to update it)
  key?: string;
}

// Resolves to undefined when the lookup fails, so callers can tell "couldn't read it" apart from
// "read it and there is no entry" (which means the user hasn't opted out)
export async function getFavouritesPreference(host: UmbControllerHost): Promise<FavouritesPreference | undefined> {
  const { data, error } = await tryExecute(
    host,
    UserDataService.getUserData({
      query: {
        groups: [FAVOURITES_USER_DATA_GROUP],
        identifiers: [FAVOURITES_USER_DATA_ENABLED_IDENTIFIER],
        take: 1,
      },
    }),
  );

  if (error || !data) {
    return undefined;
  }

  const entry = data.items?.[0];
  return {
    enabled: entry?.value?.toLowerCase() !== "false",
    key: entry?.key,
  };
}

export async function setFavouritesPreference(
  host: UmbControllerHost,
  enabled: boolean,
  key?: string,
): Promise<FavouritesPreference | undefined> {
  // We choose the key when creating, so we always know it without having to read the entry back
  const entryKey = key ?? crypto.randomUUID();
  const body = {
    key: entryKey,
    group: FAVOURITES_USER_DATA_GROUP,
    identifier: FAVOURITES_USER_DATA_ENABLED_IDENTIFIER,
    value: enabled ? "true" : "false",
  };

  const { error } = key
    ? await tryExecute(host, UserDataService.putUserData({ body }))
    : await tryExecute(host, UserDataService.postUserData({ body }));

  if (error) {
    return undefined;
  }

  const preference: FavouritesPreference = { enabled, key: entryKey };
  window.dispatchEvent(new CustomEvent(FAVOURITES_PREFERENCE_CHANGED_EVENT, { detail: preference }));
  return preference;
}
