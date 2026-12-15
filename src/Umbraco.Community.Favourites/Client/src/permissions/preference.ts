import { UserDataService } from "@umbraco-cms/backoffice/external/backend-api";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import {
  FAVOURITES_PREFERENCE_CHANGED_EVENT,
  FAVOURITES_USER_DATA_ENABLED_IDENTIFIER,
  FAVOURITES_USER_DATA_GROUP,
} from "./constants.js";

export interface FavouritesPreference {
  enabled: boolean;
  key?: string;
}

let cachedPreference: Promise<FavouritesPreference | undefined> | undefined;

export function getFavouritesPreference(host: UmbControllerHost): Promise<FavouritesPreference | undefined> {
  cachedPreference ??= readFavouritesPreference(host).then((preference) => {
    if (!preference) {
      // Don't cache failures so the next caller retries
      cachedPreference = undefined;
    }
    return preference;
  });

  return cachedPreference;
}

async function readFavouritesPreference(host: UmbControllerHost): Promise<FavouritesPreference | undefined> {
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
  cachedPreference = Promise.resolve(preference);

  window.dispatchEvent(new CustomEvent(FAVOURITES_PREFERENCE_CHANGED_EVENT, { detail: preference }));

  if (enabled) {
    window.dispatchEvent(new CustomEvent("favourites-updated"));
  }

  return preference;
}
