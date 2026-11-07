using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces
{
    public interface IUserActivityService
    {
        ResponseEntityModel ForgotPasswordAction(ForgotPasswordRequest data);
        ResponseEntityModel GetLoginUserDetails(LoginRequest data);
        ResponseEntityModel UpdateUserPassword(int UserId, string? Password);
        ResponseEntityModel FilterLoginUserData(DataTableFilterRequest data);
        ResponseEntityModel DeleteLoginUser(int UserId, int? DeletedBy);
        ResponseEntityModel SaveLoginUser(SaveUserRequest UserData);
        ResponseEntityModel GetUserData(int UserId);
        ResponseEntityModel UpdateUserContactDetails(UpdateContactDetailsRequest request);
        bool IsContactDetailsPending(int userId);

    }
}
