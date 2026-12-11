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

        if (user is null || !user.Groups.Any(g => g.Permissions?.Contains(Constants.PermissionVerb) == true))
        {
            return;
        }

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
