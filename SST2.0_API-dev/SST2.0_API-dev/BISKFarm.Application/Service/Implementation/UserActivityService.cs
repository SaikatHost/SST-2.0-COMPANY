using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Entities.UserAccessControl;
using BISKFarm.Domain.Interfaces.Repositories;

using Microsoft.Extensions.Configuration;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using static System.Runtime.InteropServices.JavaScript.JSType;

namespace BISKFarm.Application.Service.Implementation
{
    public class UserActivityService : IUserActivityService
    {
        private readonly IEmailService _iEmailService;
        private readonly IEmailTeplateRepository _iEmailTemplate;
        private readonly IUserActivityRepository _iUserActivityRepository;
        private readonly ITokenService _iTokenService;
        private readonly IRoleBasedAccessControlRepository _iRoleBasedAccessControlRepository;
        private readonly IConfiguration _configuration;

        /// <summary>
        /// Initializes a new instance of the UserActivityService with all required dependencies.
        /// </summary>
        public UserActivityService(IEmailService iEmailService, IEmailTeplateRepository iEmailTemplate, IUserActivityRepository userActivityRepository, ITokenService tokenService, IRoleBasedAccessControlRepository roleBasedAccessControlRepository, IConfiguration configuration)
        {
            _iEmailService = iEmailService;
            _iEmailTemplate = iEmailTemplate;
            _iUserActivityRepository = userActivityRepository;
            _iTokenService = tokenService;
            _iRoleBasedAccessControlRepository = roleBasedAccessControlRepository;
            _configuration = configuration;
        }

        /// <summary>
        /// Handles the forgot password process: validates user, generates token, sends email, and updates tracker.
        /// </summary>
        /// <param name="data">Forgot password request data.</param>
        /// <returns>Response model indicating success or failure.</returns>
        public ResponseEntityModel ForgotPasswordAction(ForgotPasswordRequest data)
        {
            ResponseEntityModel responseEntityModel = new ResponseEntityModel();
            var UserData = _iUserActivityRepository.getUserDetailsByEmailAddress(data.EmailAddress);
            if (UserData != null)
            {
                string? UserAccessToken = _iTokenService.GenerateToken(new UserTokenBuilderModel()
                {
                    UserId = UserData.UserId,
                    IsAdmin = UserData.IsAdmin,
                    UserName = UserData.EmailAddress,
                    RoleIds = _iRoleBasedAccessControlRepository.GetUserRoleIdsInString(UserData.UserId),
                    TokenExpiryInMin = 15,
                });

                SST2_sysEmailTemplates? request = _iEmailTemplate.GetEmailTemplate("ForgotPasswordEmailTemplate");
                if (request != null)
                {
                    string? appAbsolutePath = _configuration["APPSetting:Client_URL"] ?? string.Empty;
                    string? changePasswordPageLink = appAbsolutePath + "Login/ChangePassword?accesstoken=" + UserAccessToken;
                    var EmailRequest = new EmailRequest()
                    {
                        Body = request?.BodyHtml?.Replace("{UserName}", UserData.FirstName + " " + UserData.LastName).Replace("{changePasswordPageLink}", changePasswordPageLink),
                        Subject = request?.Subject,
                        To = data.EmailAddress
                    };
                    Task.Run(async () =>
                    {
                        await _iEmailService.SendEmailAsync(EmailRequest);
                    });
                    if (_iUserActivityRepository.UpdateUserChangePasswordRequestTracker(UserData.UserId))
                    {
                        responseEntityModel.IsValid = true;
                        responseEntityModel.SuccessMsg = SysMessage.ForgotPasswordEmailSend;
                    }
                }
            }
            else
            {
                responseEntityModel.ErrorMsg = SysMessage.UserNotExistMesssage;
            }
            return responseEntityModel;
        }

        /// <summary>
        /// Retrieves filtered login user data using provided search and filter parameters.
        /// </summary>
        /// <param name="data">Extended filter model for login user search.</param>
        /// <returns>List of filtered users wrapped in response model.</returns>
        public ResponseEntityModel FilterLoginUserData(DataTableFilterRequest data)
        {
            return _iUserActivityRepository.FilterLoginUserData(data);
        }

        /// <summary>
        /// Retrieves user data for the specified user ID.
        /// </summary>
        /// <param name="UserId">The user ID.</param>
        /// <returns>User details wrapped in response model.</returns>
        public ResponseEntityModel GetUserData(int UserId)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var UserData = _iUserActivityRepository.GetUserData(UserId);
            if (UserData != null)
            {
                responseData.LastCallData = UserData;
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.NoRecordFound;
            }
            return responseData;
        }

        /// <summary>
        /// Deletes a login user by ID and records the user who performed the deletion.
        /// </summary>
        /// <param name="UserId">ID of the user to delete.</param>
        /// <param name="DeletedBy">ID of the user performing the deletion.</param>
        /// <returns>Response indicating deletion result.</returns>
        public ResponseEntityModel DeleteLoginUser(int UserId, int? DeletedBy)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsDeleted = _iUserActivityRepository.DeleteLoginUser(UserId, DeletedBy);
            if (IsDeleted)
            {
                responseData.SuccessMsg = SysMessage.UserDeletedMessage;
            }
            responseData.IsValid = IsDeleted;
            return responseData;
        }

        /// <summary>
        /// Saves or updates login user details and updates related department assignments if modified.
        /// </summary>
        /// <param name="Data">User save request model.</param>
        /// <returns>Response containing save status.</returns>
        public ResponseEntityModel SaveLoginUser(SaveUserRequest Data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            SST2_sysLoginUsers SST2_sysLoginUsers = new SST2_sysLoginUsers()
            {
                UserId = Data.userRequest.UserId,
                UspUserId = Data.userRequest.UspUserId,
                FirstName = Data.userRequest.FirstName,
                LastName = Data.userRequest.LastName,
                UserName = Data.userRequest.EmailAddress,
                EmailAddress = Data.userRequest.EmailAddress,
                IsAdmin = Data.userRequest.IsAdmin,
                IsActive = Data.userRequest.IsActive,
                LoginPassword = Data.userRequest.LoginPassword,
                PhoneNumber = Data.userRequest.PhoneNumber,
                MiddleName = Data.userRequest.MiddleName,
                ModifiedBy = Data.userRequest.ModifiedBy
            };

            var (IsSaved, UserId) = _iUserActivityRepository.SaveLoginUser(SST2_sysLoginUsers);

            if (IsSaved)
            {
               
                if (Data.IsDeptModified)
                {
                    _iRoleBasedAccessControlRepository.UpdateUserDepartment(UserId, Data.DeptIds, SST2_sysLoginUsers.ModifiedBy ?? 0);
                }
                responseData.SuccessMsg = SysMessage.UserSavedMessage;
            }
            else if (UserId == -1)
            {
                responseData.ErrorMsg = $"Employee ID '{Data.userRequest.UspUserId}' already exists!";
            }
            else if (UserId == -2)
            {
                responseData.ErrorMsg = $"Email Address '{Data.userRequest.EmailAddress}' already exists!";
            }

            responseData.IsValid = IsSaved;
            return responseData;
        }

        /// <summary>
        /// Validates login credentials and returns user details if valid.
        /// </summary>
        /// <param name="data">Login request model.</param>
        /// <returns>Response containing login result and user details.</returns>
        public ResponseEntityModel GetLoginUserDetails(LoginRequest data)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            var currentDateTime = DateTime.Now;
            LoginResponseModel? userData = _iUserActivityRepository.getLoginUserDetails(data);
            responseData.LastCallData = userData;
            if (userData != null)
            {
                /*
                if (userData.PasswordExpiryOn > currentDateTime)
                {
                    responseData.IsValid = true;
                }
                else
                {
                    responseData.LastCallThirdData = true;
                    responseData.ErrorMsg = SysMessage.PasswordExpiryMessage;
                    responseData.IsValid = false;
                }
                */
                responseData.IsValid = true;
            }
            else
            {
                responseData.IsValid = false;
                responseData.ErrorMsg = SysMessage.LoginError;
            }

            return responseData;
        }

        /// <summary>
        /// Updates a user's password.
        /// </summary>
        /// <param name="UserId">The user ID.</param>
        /// <param name="Password">The new password.</param>
        /// <returns>Response indicating whether the update succeeded.</returns>
        public ResponseEntityModel UpdateUserPassword(int UserId, string? Password)
        {
            ResponseEntityModel responseData = new ResponseEntityModel();
            bool IsUpdated = _iUserActivityRepository.UpdateUserPassword(UserId, Password);
            if (IsUpdated)
            {
                responseData.SuccessMsg = SysMessage.PasswordUpdateSuccess;
            }
            else
            {
                responseData.ErrorMsg = SysMessage.PasswordUpdateError;
            }
            responseData.IsValid = IsUpdated;
            return responseData;
        }

        public ResponseEntityModel UpdateUserContactDetails(UpdateContactDetailsRequest request)
        {
            ResponseEntityModel response = new ResponseEntityModel();
            try
            {
                if (request == null || string.IsNullOrWhiteSpace(request.UspUserId))
                {
                    response.IsValid = false;
                    response.ErrorMsg = "Invalid User ID.";
                    return response;
                }

                bool isUpdated = _iUserActivityRepository.UpdateUserContactDetails(request);

                if (isUpdated)
                {
                    response.IsValid = true;
                    response.SuccessMsg = "Contact details updated successfully.";
                }
                else
                {
                    response.IsValid = false;
                    response.ErrorMsg = "Failed to update contact details in database.";
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                response.IsValid = false;
                response.ErrorMsg = "Error: " + ex.Message;
            }

            return response;
        }

        public bool IsContactDetailsPending(int userId)
        {
            return _iUserActivityRepository.IsContactDetailsPending(userId);
        }
    }
}
