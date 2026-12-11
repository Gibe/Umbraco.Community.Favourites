using Asp.Versioning;
using Favourites.Repositories;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Actions;
using Umbraco.Cms.Core.Cache;
using Umbraco.Extensions;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Entities;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.AuthorizationStatus;

namespace Favourites.Controllers;

[ApiVersion("1.0")]
[ApiExplorerSettings(GroupName = "Favourites")]
public class FavouritesApiController : FavouritesApiControllerBase
{
    private readonly IFavouritesRepository _favouritesRepository;
    private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
    private readonly IEntityService _entityService;
    private readonly IContentPermissionService _contentPermissionService;
    private readonly AppCaches _appCaches;

    public FavouritesApiController(
        IFavouritesRepository favouritesRepository,
        IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
        IEntityService entityService,
        IContentPermissionService contentPermissionService,
        AppCaches appCaches)
    {
        _favouritesRepository = favouritesRepository;
        _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        _entityService = entityService;
        _contentPermissionService = contentPermissionService;
        _appCaches = appCaches;
    }

    private IUser GetCurrentUser()
        => _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser
           ?? throw new UnauthorizedAccessException("User not authenticated");

    private Guid GetCurrentUserKey() => GetCurrentUser().Key;

    [HttpGet("favourites")]
    [ProducesResponseType<IEnumerable<FavouriteResponse>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetFavourites()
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

        var accessible = new List<IDocumentEntitySlim>();

        foreach (var favourite in favourites)
        {
            if (!entities.TryGetValue(favourite.NodeKey, out var entity))
            {
                continue;
            }

            var status = await _contentPermissionService.AuthorizeAccessAsync(user, entity.Key, ActionBrowse.ActionLetter);
            if (status != ContentAuthorizationStatus.Success)
            {
                continue;
            }

            accessible.Add(entity);
        }

        var startNodeIds = user.CalculateContentStartNodeIds(_entityService, _appCaches) ?? [];
        var visiblePathIds = accessible.ToDictionary(e => e.Key, e => GetVisiblePathIds(e.Path, startNodeIds));

        var ancestorIds = visiblePathIds.Values.SelectMany(ids => ids).Distinct().ToArray();
        var names = ancestorIds.Length == 0
            ? new Dictionary<int, string?>()
            : _entityService.GetAll(UmbracoObjectTypes.Document, ancestorIds).ToDictionary(e => e.Id, e => e.Name);

        var results = accessible.Select(entity => new FavouriteResponse
        {
            NodeKey = entity.Key,
            NodeName = entity.Name ?? "Untitled",
            Published = entity.Published,
            Icon = entity.ContentTypeIcon ?? "icon-document",
            FullPath = string.Join(" / ", visiblePathIds[entity.Key]
                .Select(id => names.GetValueOrDefault(id) ?? "Untitled")),
        }).ToList();

        return Ok(results);
    }

    private static int[] GetVisiblePathIds(string path, int[] startNodeIds)
    {
        var pathIds = path
            .Split(',', StringSplitOptions.RemoveEmptyEntries)
            .Select(int.Parse)
            .Where(id => id > 0)
            .ToArray();

        if (startNodeIds.Contains(Umbraco.Cms.Core.Constants.System.Root))
        {
            return pathIds;
        }

        var startIndex = Array.FindIndex(pathIds, startNodeIds.Contains);
        return startIndex < 0 ? pathIds[^1..] : pathIds[startIndex..];
    }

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
