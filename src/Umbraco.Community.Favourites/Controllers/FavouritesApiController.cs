using Asp.Versioning;
using Favourites.Repositories;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Actions;
using Umbraco.Cms.Core.Cache;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Entities;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Extensions;

namespace Favourites.Controllers;

[ApiVersion("1.0")]
[ApiExplorerSettings(GroupName = "Favourites")]
public class FavouritesApiController : FavouritesApiControllerBase
{
    private readonly IFavouritesRepository _favouritesRepository;
    private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
    private readonly IEntityService _entityService;
    private readonly IUserService _userService;
    private readonly AppCaches _appCaches;

    public FavouritesApiController(
        IFavouritesRepository favouritesRepository,
        IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
        IEntityService entityService,
        IUserService userService,
        AppCaches appCaches)
    {
        _favouritesRepository = favouritesRepository;
        _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        _entityService = entityService;
        _userService = userService;
        _appCaches = appCaches;
    }

    private IUser GetCurrentUser()
        => _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser
           ?? throw new UnauthorizedAccessException("User not authenticated");

    private Guid GetCurrentUserKey() => GetCurrentUser().Key;

    [HttpGet("favourites")]
    [ProducesResponseType<IEnumerable<FavouriteResponse>>(StatusCodes.Status200OK)]
    public IActionResult GetFavourites()
    {
        var user = GetCurrentUser();
        var favourites = _favouritesRepository.GetFavourites(user.Key).ToList();

        if (favourites.Count == 0)
        {
            return Ok(Array.Empty<FavouriteResponse>());
        }

        var entities = _entityService
            .GetAll(UmbracoObjectTypes.Document, favourites.Select(f => f.NodeKey).ToArray())
            .OfType<IDocumentEntitySlim>()
            .Where(e => e.Trashed is false)
            .ToDictionary(e => e.Key);

        var pathIds = entities.Values.ToDictionary(e => e.Key, e => GetPathIds(e.Path));
        var browsableIds = GetBrowsableIds(user, pathIds.Values);

        var accessible = favourites
            .Select(f => entities.GetValueOrDefault(f.NodeKey))
            .OfType<IDocumentEntitySlim>()
            .Where(e => browsableIds.Contains(e.Id))
            .ToList();

        var ancestorIds = accessible
            .SelectMany(e => pathIds[e.Key])
            .Where(browsableIds.Contains)
            .Distinct()
            .ToArray();

        var names = ancestorIds.Length == 0
            ? new Dictionary<int, string?>()
            : _entityService
                .GetAll(UmbracoObjectTypes.Document, ancestorIds)
                .ToDictionary(e => e.Id, e => e.Name);

        var results = accessible.Select(entity => new FavouriteResponse
        {
            NodeKey = entity.Key,
            NodeName = entity.Name ?? "Untitled",
            Published = entity.Published,
            Icon = entity.ContentTypeIcon ?? "icon-document",
            FullPath = string.Join(" / ", pathIds[entity.Key]
                .Where(browsableIds.Contains)
                .Select(id => names.GetValueOrDefault(id) ?? "Untitled")),
        }).ToList();

        return Ok(results);
    }

    private HashSet<int> GetBrowsableIds(IUser user, IEnumerable<int[]> paths)
    {
        var browsable = new HashSet<int>();
        var pathsById = new Dictionary<int, int[]>();

        foreach (var path in paths)
        {
            for (var i = 0; i < path.Length; i++)
            {
                pathsById.TryAdd(path[i], path[..(i + 1)]);
            }
        }

        if (pathsById.Count == 0)
        {
            return browsable;
        }

        var startNodeIds = user.CalculateContentStartNodeIds(_entityService, _appCaches);

        var permissionsByGroup = _userService
            .GetPermissions(user, pathsById.Keys.ToArray())
            .GroupBy(p => p.UserGroupId)
            .Select(g => g.GroupBy(p => p.EntityId).ToDictionary(x => x.Key, x => x.ToArray()))
            .ToList();

        foreach (var (id, path) in pathsById)
        {
            var pathString = $"{Umbraco.Cms.Core.Constants.System.Root},{string.Join(",", path)}";
            if (!ContentPermissions.HasPathAccess(pathString, startNodeIds, Umbraco.Cms.Core.Constants.System.RecycleBinContent))
            {
                continue;
            }

            if (permissionsByGroup.Any(group => GetPermissionsForPath(group, path)?.Contains(ActionBrowse.ActionLetter) == true))
            {
                browsable.Add(id);
            }
        }

        return browsable;
    }

    private static ISet<string>? GetPermissionsForPath(Dictionary<int, EntityPermission[]> groupPermissions, int[] path)
    {
        for (var i = path.Length - 1; i >= 0; i--)
        {
            if (groupPermissions.TryGetValue(path[i], out var entries)
                && entries.FirstOrDefault(e => e.IsDefaultPermissions is false) is { } explicitPermission)
            {
                return explicitPermission.AssignedPermissions;
            }
        }

        return groupPermissions.TryGetValue(path[^1], out var defaults) ? defaults[0].AssignedPermissions : null;
    }

    private static int[] GetPathIds(string path)
        => path
            .Split(',', StringSplitOptions.RemoveEmptyEntries)
            .Select(int.Parse)
            .Where(id => id > 0)
            .ToArray();

    [HttpPost("favourites")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult AddFavourite([FromBody] AddFavouriteRequest request)
    {
        var userKey = GetCurrentUserKey();
        _favouritesRepository.AddFavourite(userKey, request.NodeKey);
        return Ok();
    }

    [HttpDelete("favourites/{nodeKey:guid}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult RemoveFavourite(Guid nodeKey)
    {
        var userKey = GetCurrentUserKey();
        _favouritesRepository.RemoveFavourite(userKey, nodeKey);
        return Ok();
    }

    [HttpPut("favourites/sort")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult SortFavourites([FromBody] SortFavouritesRequest request)
    {
        var userKey = GetCurrentUserKey();
        _favouritesRepository.UpdateSortOrder(userKey, request.NodeKeys);
        return Ok();
    }
}

public class AddFavouriteRequest
{
    public Guid NodeKey { get; set; }
}

public class FavouriteResponse
{
    public Guid NodeKey { get; set; }
    public string NodeName { get; set; } = string.Empty;
    public bool Published { get; set; }
    public string Icon { get; set; } = "icon-document";
    public string FullPath { get; set; } = string.Empty;
}

public class SortFavouritesRequest
{
    public List<Guid> NodeKeys { get; set; } = [];
}
