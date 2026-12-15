// Must match Favourites.Constants.PermissionVerb on the server
export const FAVOURITES_USE_PERMISSION_VERB = "Favourites.Use";

// Per-user opt-out, stored in Umbraco user data. Must match Favourites.Constants.UserData* on the server
export const FAVOURITES_USER_DATA_GROUP = "Favourites";
export const FAVOURITES_USER_DATA_ENABLED_IDENTIFIER = "Favourites.Enabled";

// Fired on window whenever the user flips their preference, so open conditions can update without a reload
export const FAVOURITES_PREFERENCE_CHANGED_EVENT = "favourites-preference-changed";
