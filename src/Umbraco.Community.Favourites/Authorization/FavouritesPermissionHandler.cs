using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.DependencyInjection;
using Umbraco.Cms.Infrastructure.Persistence.Querying;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;

namespace Favourites.Authorization;

public class FavouritesPermissionRequirement : IAuthorizationRequirement
{
}

public class FavouritesPermissionHandler : AuthorizationHandler<FavouritesPermissionRequirement>
{
    private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
    private readonly IServiceScopeFactory _scopeFactory;

    // Handlers must stay singletons: ASP.NET injects every handler into IAuthorizationService, so a scoped one
    // makes that scoped too and Umbraco's own singleton authorizers then fail to start. IUserDataService is
    // scoped, so it is resolved from a short-lived scope per check instead of being injected.
    public FavouritesPermissionHandler(
        IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
        IServiceScopeFactory scopeFactory)
    {
        _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        _scopeFactory = scopeFactory;
    }

    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, FavouritesPermissionRequirement requirement)
    {
        var user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;

        // The group permission is the admin gate: a user in several groups is allowed if any one of them grants it
        if (user is null || !user.Groups.Any(g => g.Permissions?.Contains(Constants.PermissionVerb) == true))
        {
            return;
        }

        // The user can then opt out themselves. No entry means they haven't, so Favourites stays on
        if (await HasOptedOutAsync(user.Key))
        {
            return;
        }

        context.Succeed(requirement);
    }

    private async Task<bool> HasOptedOutAsync(Guid userKey)
    {
        using var scope = _scopeFactory.CreateScope();
        var userDataService = scope.ServiceProvider.GetRequiredService<IUserDataService>();

        var result = await userDataService.GetAsync(0, 1, new UserDataFilter
        {
            Groups = [Constants.UserDataGroup],
            Identifiers = [Constants.UserDataEnabledIdentifier],
            UserKeys = [userKey],
        });

        var entry = result.Items.FirstOrDefault();
        return string.Equals(entry?.Value, "false", StringComparison.OrdinalIgnoreCase);
    }
}
