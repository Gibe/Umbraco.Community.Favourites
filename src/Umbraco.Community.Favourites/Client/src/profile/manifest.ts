export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "userProfileApp",
    alias: "Favourites.UserProfileApp.Toggle",
    name: "Favourites User Profile App",
    element: () => import("./profile-app.element.js"),
    // The built-in Theme app is 200 - a higher weight places this above it, a lower one below it
    weight: 100,
    meta: {
      label: "Favourites",
      pathname: "favourites",
    },
  },
];
