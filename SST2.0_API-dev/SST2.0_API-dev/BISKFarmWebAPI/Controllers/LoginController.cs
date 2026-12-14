using BISKFarm.Application.Service.Implementation;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Infrastructure.Service;
using BISKFarm.WebApi.Controllers.Base;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.VisualBasic;

using System.Collections.Generic;

using static System.Runtime.InteropServices.JavaScript.JSType;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LoginController : BaseController
    {
        private readonly IConfiguration _configuration;
        private readonly ITokenService _iTokenService;
        private readonly IUserActivityService _userActivityService;
        private readonly IRoleBasedAccessControlService _iRoleBasedAccessControlService;

        /// <summary>
        /// Initializes a new instance of the <see cref="LoginController"/> class.
        /// </summary>
        public LoginController(IConfiguration configuration, ITokenService iTokenService, IUserActivityService userActivityService, IRoleBasedAccessControlService roleBasedAccessControlService)
        {
            _configuration = configuration;
            _iTokenService = iTokenService;
            _userActivityService = userActivityService;
            _iRoleBasedAccessControlService = roleBasedAccessControlService;
        }

        /// <summary>
        /// Handles user login action and generates authentication token.
        /// </summary>
        /// <param name="data">Login request data containing username and password.</param>
        /// <returns>Returns login result along with token if credentials are valid.</returns>

        [HttpPost]
        [Route("LoginAction")]
        public IActionResult LoginAction([FromBody] LoginRequest data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _userActivityService.GetLoginUserDetails(data);
                LoginResponseModel? userData = (LoginResponseModel?)result.LastCallData;

                if (result.IsValid && userData != null)
                {
                    bool isProfileIncomplete = _userActivityService.IsContactDetailsPending(userData.UserId);

                    string? token = _iTokenService.GenerateToken(new UserTokenBuilderModel()
                    {
                        UserId = userData.UserId,
                        IsAdmin = userData.IsAdmin,
                        UserName = userData.EmailAddress,
                        RoleIds = _iRoleBasedAccessControlService.GetUserRoleIdsInString(userData.UserId),
                        USP_GROUP_CODE = userData.USP_GROUP_CODE,
                        UspUserId = userData.UspUserId
                    });

                    result.LastCallSecondData = token;
                    result.LastCallThirdData = isProfileIncomplete;
                    result.SuccessMsg = SysMessage.LoginSuccess;

                    return Ok(result);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }

            return Unauthorized(result);
        }


        [HttpPost]
        [Route("UpdateContactDetails")]
        [Authorize]
        public IActionResult UpdateContactDetails([FromBody] UpdateContactDetailsRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _userActivityService.UpdateUserContactDetails(request);
                return Ok(result);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                result.IsValid = false;
                result.ErrorMsg = "Failed to update contact details.";
                return StatusCode(500, result);
            }
        }

        /// <summary>
        /// Initiates the forgot password process for a user.
        /// </summary>
        /// <param name="data">Forgot password request data.</param>
        /// <returns>Returns result of the forgot password operation.</returns>
        [HttpPost]
        [Route("ForgotPasswordAction")]
        public IActionResult ForgotPasswordAction([FromBody] ForgotPasswordRequest data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _userActivityService.ForgotPasswordAction(data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Allows authenticated users to change their password.
        /// </summary>
        /// <param name="data">Object containing new password.</param>
        /// <returns>Returns result of the password change operation.</returns>
        [HttpPatch]
        [Route("ChangePasswordExternal")]
        [Authorize]
        public IActionResult ChangePasswordExternal([FromBody] LoginRequest data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                int? userId = GetClaimValue<int>("UserId");
                if (userId.HasValue && !string.IsNullOrEmpty(data.Password))
                {
                    result = _userActivityService.UpdateUserPassword(userId ?? 0, data.Password ?? string.Empty);
                }
                else
                {
                    result.ErrorMsg = SysMessage.RequestNotValid;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Returns encrypted value for the given plain text.
        /// </summary>
        /// <param name="text">Plain text to encrypt.</param>
        /// <returns>Returns encrypted text.</returns>
        [HttpGet]
        [Route("GetEncryptedValue")]
        public IActionResult GetEncryptedValue([FromQuery] string? text)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result.LastCallData = EncryptionService.Encrypt(text);
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Returns decrypted value for the given encrypted text.
        /// </summary>
        /// <param name="text">Encrypted text to decrypt.</param>
        /// <returns>Returns decrypted plain text.</returns>
        [HttpGet]
        [Route("GetDecryptedValue")]
        public IActionResult GetDecryptedValue([FromQuery] string? text)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result.LastCallData = EncryptionService.Decrypt(text);
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }
    }
}
