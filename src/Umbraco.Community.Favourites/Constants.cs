namespace Favourites
{
    public class Constants
    {
        public const string ApiName = "favourites";

        // Must match FAVOURITES_USE_PERMISSION_VERB in Client/src/permissions/constants.ts
        public const string PermissionVerb = "Favourites.Use";

        public const string PolicyName = "FavouritesUse";

        // Per-user opt-out, stored in Umbraco user data. Must match the constants in Client/src/permissions/constants.ts
        public const string UserDataGroup = "Favourites";
        public const string UserDataEnabledIdentifier = "Favourites.Enabled";
    }
}
