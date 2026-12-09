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

export async function getFavouritesPreference(host: UmbControllerHost): Promise<FavouritesPreference> {
  const { data } = await tryExecute(
    host,
    UserDataService.getUserData({
      query: {
        groups: [FAVOURITES_USER_DATA_GROUP],
        identifiers: [FAVOURITES_USER_DATA_ENABLED_IDENTIFIER],
        take: 1,
      },
    }),
  );

  const entry = data?.items?.[0];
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
  const value = enabled ? "true" : "false";
  const body = {
    group: FAVOURITES_USER_DATA_GROUP,
    identifier: FAVOURITES_USER_DATA_ENABLED_IDENTIFIER,
    value,
  };

  const { error } = key
    ? await tryExecute(host, UserDataService.putUserData({ body: { ...body, key } }))
    : await tryExecute(host, UserDataService.postUserData({ body }));

  if (error) {
    return undefined;
  }

  // Re-read so we pick up the key of a newly created entry
  const preference = await getFavouritesPreference(host);
  window.dispatchEvent(new CustomEvent(FAVOURITES_PREFERENCE_CHANGED_EVENT, { detail: preference }));
  return preference;
}
