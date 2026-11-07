using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities.UserAccessControl;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IUserActivityRepository
    {
        LoginResponseModel? getLoginUserDetails(LoginRequest data);
        bool IsUserExistByEmail(string? email);
        SST2_sysLoginUsers? getUserDetailsByEmailAddress(string? email);
        bool UpdateUserPassword(int UserId, string? Password);
        bool UpdateUserChangePasswordRequestTracker(int UserId);
        ResponseEntityModel FilterLoginUserData(DataTableFilterRequest data);
        UserGetResponse GetUserData(int UserId);
        bool DeleteLoginUser(int UserId, int? DeletedBy);
        (bool, int) SaveLoginUser(SST2_sysLoginUsers UserData);
        bool UpdateUserContactDetails(UpdateContactDetailsRequest request);
        bool IsContactDetailsPending(int userId);
    }
}
