# Umbraco.Community.Favourites

[![Downloads](https://img.shields.io/nuget/dt/Umbraco.Community.Favourites?color=cc9900)](https://www.nuget.org/packages/Umbraco.Community.Favourites/)
[![NuGet](https://img.shields.io/nuget/vpre/Umbraco.Community.Favourites?color=0273B3)](https://www.nuget.org/packages/Umbraco.Community.Favourites)
[![GitHub license](https://img.shields.io/github/license/Gibe/Umbraco.Community.Favourites?color=8AB803)](../LICENSE)

Umbraco.Community.Favourites is a backoffice extension for Umbraco CMS that lets editors pin and quickly navigate to their most-used content items. Favourites are stored per-user in the database and accessible via a dedicated sidebar panel in the Content section.

## Features

- **Favourite from the workspace** — a pin button appears in the document workspace toolbar for any non-trashed content item, toggling the item in and out of your favourites
- **Entity actions** — right-click any non-trashed content item to Favourite or Unfavourite it directly from the tree or list view
- **Favourites tree** — a sidebar tree in the Content section lists all your pinned items with one-click navigation
- **Sorting** — Sort your favourites by simply dragging to rearrange them in the sidebar
- **Conditions** — three built-in extension conditions for use when building your own Umbraco extensions:
  - `Favourites.Condition.HasFavourites` — true when the current user has at least one favourite
  - `Favourites.Condition.IsFavourited` — true when the current entity is in the user's favourites
  - `Favourites.Condition.IsNotFavourited` — true when the current entity is not in the user's favourites

## Requirements

This release of the package is for Umbraco 17:

- Umbraco CMS v17.x
- .NET 10+

For Umbraco 18 or 19, install the matching version of the package instead. See [Versioning](#versioning).

## Versioning

There is a separate release of the package for each supported version of Umbraco. The package's major version number matches the major version of Umbraco it is built for:

| Package version | Umbraco version |
| --------------- | --------------- |
| 17.x            | 17.x            |
| 18.x            | 18.x            |
| 19.x            | 19.x            |

Each release only supports its matching Umbraco version, so install the package version that matches your site. When you upgrade Umbraco to a new major version, upgrade the package to the matching major version too.

## Installation

Add the package to an existing Umbraco website from NuGet:

```
dotnet add package Umbraco.Community.Favourites --version 17.*
```

No further configuration is required. The package registers itself via an Umbraco composer and runs its database migrations automatically on startup.

## Documentation

Once installed, you'll see a favourites header appear in the Content tree above the regular content nodes. Simply add any node to your favourites by either clicking the pin on the node workspace (next to the Save and Publish button), or from the new Favourites option in the context menu accessed by clicking the ellipsis that appears when hovering over any node in the Content tree. You will see a confirmation alert that your favourite has been added and it will be immediately reflected in your favourites tree above the content nodes.

You can rearrange your favourites freely by simply dragging to reorder them in your favourites tree. The sort order will be saved immediately. You can unfavourite items either by clicking the remove button next to a pinned favourite, using the context menu against any node in the content tree or via the button on the workspace area.

The package supports both published and unpublished content items, and favourites are saved on a per-user basis to a custom database table. If a content item is trashed, it is automatically removed from the favourites list.

### Permissions

Access to favourites is controlled by a single **Favourites** permission, found under **Users > User Groups > Default Permissions**. Users only see and can use favourites if at least one of their groups has it ticked. The API enforces the same permission, so it can't be bypassed by calling it directly.

It is on by default: the package grants it to all existing user groups when installed or upgraded, and to any user group you create afterwards. Untick it for any group that shouldn't have favourites. Favourites already saved by a user are kept, so re-granting the permission restores them.

## Package Roadmap

- Support for Media and other entity types
- Reflection of the users' favourites within their user sidebar area
- Localisation

## Contributing

Contributions to this package are most welcome! Please read the [Contributing Guidelines](CONTRIBUTING.md).

The solution includes a test site (`Umbraco.Community.Favourites.TestSite`) to make local development easier. It is configured for unattended install — check `appsettings.json` for login details. It uses SQLite by default; to use SQL Server locally without committing a connection string, see the [Contributing Guidelines](CONTRIBUTING.md) for how to use user secrets.

## Acknowledgments

Built by [Gibe Digital](https://gibe.digital/).

Copyright © 2026 Gibe Digital Ltd.

Licensed under the MIT License.


