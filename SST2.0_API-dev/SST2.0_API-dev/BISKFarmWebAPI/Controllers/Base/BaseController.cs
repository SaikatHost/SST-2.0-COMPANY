using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers.Base
{
    public class BaseController : ControllerBase
    {
        protected T? GetClaimValue<T>(string? key) where T : struct
        {
            var value = User?.FindFirst(key)?.Value;

            try
            {
                return (T)(Convert.ChangeType(value, typeof(T)) ?? new T());
            }
            catch
            {
                return null;
            }
        }
    }
}
