using Favourites.Repositories;
using Umbraco.Cms.Core.Events;
using Umbraco.Cms.Core.Notifications;

namespace Favourites.NotificationHandlers;

public class UserDeletedNotificationHandler : INotificationHandler<UserDeletedNotification>
{
    private readonly IFavouritesRepository _favouritesRepository;

    public UserDeletedNotificationHandler(IFavouritesRepository favouritesRepository)
    {
        _favouritesRepository = favouritesRepository;
    }

    public void Handle(UserDeletedNotification notification)
    {
        foreach (var user in notification.DeletedEntities)
        {
            _favouritesRepository.RemoveFavouritesByUserKey(user.Key);
        }
    }
}
