using BISKFarm.Application.Service.Implementation;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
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
    public class AdminController : BaseController
    {

        private readonly IConfiguration _configuration;
        private readonly IUserActivityService _userActivityService;
        private readonly IRoleBasedAccessControlService _iRoleBasedAccessControlService;
        public AdminController(IConfiguration configuration, IUserActivityService userActivityService, IRoleBasedAccessControlService roleBasedAccessControlService)
        {
            _configuration = configuration;
            _userActivityService = userActivityService;
            _iRoleBasedAccessControlService = roleBasedAccessControlService;
        }

        /// <summary>
        /// Filters login user data based on the provided filter model.
        /// </summary>
        [HttpPost]
        [Route("FilterLoginUserData")]
        [Authorize]
        public IActionResult FilterLoginUserData([FromBody] DataTableFilterRequest FilterData)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _userActivityService.FilterLoginUserData(FilterData);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves user data for the specified UserId.
        /// </summary>
        [HttpPost]
        [Route("GetUserData")]
        [Authorize]
        public IActionResult GetUserData([FromQuery] int UserId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _userActivityService.GetUserData(UserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes a login user using UserId and current logged-in user id.
        /// </summary>
        [HttpPatch]
        [Authorize]
        [Route("DeleteLoginUser")]
        public IActionResult DeleteLoginUser([FromQuery] int UserId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _userActivityService.DeleteLoginUser(UserId, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves login user details, updating ModifiedBy with logged-in user.
        /// </summary>
        [HttpPost]
        [Route("SaveLoginUser")]
        [Authorize]
        public IActionResult SaveLoginUser([FromBody] SaveUserRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                if (LoggedInUserId != null)
                {
                    Data.userRequest.ModifiedBy = LoggedInUserId;
                }
                result = _userActivityService.SaveLoginUser(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves user roles based on the specified filter.
        /// </summary>
        [HttpPost]
        [Route("GetUserRoles")]
        [Authorize]
        public IActionResult GetUserRoles([FromBody] SPFilterEntityModelBase FilterData)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetUserRoles(FilterData);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves role data by role ID.
        /// </summary>
        [HttpPost]
        [Route("GetUserRoleById")]
        [Authorize]
        public IActionResult GetUserRoleById([FromQuery] int RoleId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetUserRoleById(RoleId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes a user role based on RoleId and logged-in user id.
        /// </summary>
        [HttpPatch]
        [Route("DeleteUserRoles")]
        [Authorize]
        public IActionResult DeleteUserRoles([FromQuery] int RoleId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _iRoleBasedAccessControlService.DeleteUserRoles(RoleId, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves or updates a user role.
        /// </summary>
        [HttpPost]
        [Route("SaveUserRole")]
        [Authorize]
        public IActionResult SaveUserRole([FromBody] SaveRoleRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                if (LoggedInUserId != null)
                {
                    Data.roleRequest.ModifiedBy = LoggedInUserId;
                }
                result = _iRoleBasedAccessControlService.SaveUserRole(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes a department by department id.
        /// </summary>
        [HttpPatch]
        [Route("DeleteDepartment")]
        [Authorize]
        public IActionResult DeleteDepartment([FromQuery] int DeptId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _iRoleBasedAccessControlService.DeleteDepartment(DeptId, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves or updates a department.
        /// </summary>
        [HttpPost]
        [Route("SaveDepartment")]
        [Authorize]
        public IActionResult SaveDepartment([FromBody] SaveDepartmentRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                if (LoggedInUserId != null)
                {
                    Data.deptRequest.ModifiedBy = LoggedInUserId;
                }
                result = _iRoleBasedAccessControlService.SaveDepartment(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes a User-Department-Role mapping.
        /// </summary>
        [HttpPatch]
        [Route("DeleteUserDepartmentRole")]
        [Authorize]
        public IActionResult DeleteUserDepartmentRole([FromQuery] int MappingId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _iRoleBasedAccessControlService.DeleteUserDepartmentRole(MappingId, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves a User-Department-Role mapping.
        /// </summary>
        [HttpPost]
        [Route("SaveUserDepartmentRole")]
        [Authorize]
        public IActionResult SaveUserDepartmentRole([FromBody] SaveUserDepartmentRoleRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                if (LoggedInUserId != null)
                {
                    Data.ModifiedBy = LoggedInUserId;
                }
                result = _iRoleBasedAccessControlService.SaveUserDepartmentRole(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves feature permissions based on the provided filter.
        /// </summary>
        [HttpPost]
        [Route("GetFeaturePermissions")]
        [Authorize]
        public IActionResult GetFeaturePermissions([FromBody] SPFilterEntityModelBase FilterData)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetFeaturePermission(FilterData);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes a feature permission record.
        /// </summary>
        [HttpPatch]
        [Route("DeleteFeaturePermission")]
        [Authorize]
        public IActionResult DeleteFeaturePermission([FromQuery] int permissionId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _iRoleBasedAccessControlService.DeleteFeaturePermission(permissionId, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves or updates a feature permission.
        /// </summary>
        [HttpPost]
        [Route("SaveFeaturePermission")]
        [Authorize]
        public IActionResult SaveFeaturePermission([FromBody] SaveFeaturePermissionRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                if (LoggedInUserId != null)
                {
                    Data.ModifiedBy = LoggedInUserId;
                }
                result = _iRoleBasedAccessControlService.SaveFeaturePermission(Data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Gets all departments based on filter criteria.
        /// </summary>
        [HttpPost]
        [Route("GetDepartments")]
        [Authorize]
        public IActionResult GetDepartments([FromBody] SPFilterEntityModelBase FilterData)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetDepartments(FilterData);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves a department by its ID.
        /// </summary>
        [HttpPost]
        [Route("GetDepartmentById")]
        [Authorize]
        public IActionResult GetDepartmentById([FromQuery] int DeptId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetDepartmentById(DeptId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves the User-Department-Role list based on filter criteria.
        /// </summary>
        [HttpPost]
        [Route("GetUserDepartmentRoleList")]
        [Authorize]
        public IActionResult GetUserDepartmentRoleList([FromBody] DataTableFilterRequest FilterData)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetUserDepartmentRoleList(FilterData);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves a User-Department-Role mapping by its ID.
        /// </summary>
        [HttpPost]
        [Route("GetUserDepartmentRoleById")]
        [Authorize]
        public IActionResult GetUserDepartmentRoleById([FromQuery] int MappingId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetUserDepartmentRoleById(MappingId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves department details associated with a given UserId.
        /// </summary>
        [HttpPost]
        [Route("GetDepartmentByUserId")]
        [Authorize]
        public IActionResult GetDepartmentByUserId([FromQuery] int UserId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetDepartmentByUserId(UserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves feature permissions details by permission ID.
        /// </summary>
        [HttpPost]
        [Route("GetFeaturePermissionsById")]
        [Authorize]
        public IActionResult GetFeaturePermissionsById([FromQuery] int Id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetFeaturePermissionById(Id);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves department details for a user specifically for dashboard card display.
        /// </summary>
        [HttpPost]
        [Route("GetDepartmentByUserIdForCard")]
        [Authorize]
        public IActionResult GetDepartmentByUserIdForCard([FromQuery] int UserId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetDepartmentByUserIdForCard(UserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        //Saikat Mondal Start
        [HttpGet("get-user-role-hierarchy-index")]
        //[Authorize]
        public async Task<IActionResult> GetUserRoleHierarchyIndex([FromQuery] int userId, [FromQuery] int deptId)
        {
            var result = await _iRoleBasedAccessControlService.GetUserRoleHierarchyIndex(userId, deptId);
            return Ok(result);
        }
        //Saikat Mondal End


        /// <summary>
        /// Retrieves application page access list based on user department and role.
        /// </summary>
        [HttpPost]
        [Route("getAppUserPageAccess")]
        [Authorize]
        public IActionResult getAppUserPageAccess([FromBody] FilterDeptRoleAccessEntityModel data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<FeaturePageDto> dataList = _iRoleBasedAccessControlService.getAppUserPageAccess(data);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }


        [HttpPost]
        [Route("updateMenuOrder")]
        [Authorize]
        public IActionResult UpdateMenuOrder([FromBody] UpdateMenuOrderRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.UpdateFeaturePagesOrder(request);

                if (!result.IsValid && result.ErrorMsg != null && result.ErrorMsg.StartsWith("Unauthorized"))
                {
                    return StatusCode(403, result);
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
        /// Retrieves company announcement list.
        /// </summary>
        [HttpPost]
        [Route("GetCompanyAnnouncementList")]
        [Authorize]
        public IActionResult GetCompanyAnnouncementList([FromBody] SPFilterEntityModelBase filter)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetCompanyAnnouncements(filter);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves a company announcement by its ID.
        /// </summary>
        [HttpPost]
        [Route("GetCompanyAnnouncementById")]
        [Authorize]
        public IActionResult GetCompanyAnnouncementById([FromQuery] int id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                result = _iRoleBasedAccessControlService.GetCompanyAnnouncementById(id);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Saves a company announcement with form data.
        /// </summary>
        [HttpPost]
        [Route("SaveCompanyAnnouncement")]
        [Authorize]
        public IActionResult SaveCompanyAnnouncement([FromForm] SaveCompanyAnnouncementRequest data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                if (LoggedInUserId != null)
                {
                    data.ModifiedBy = LoggedInUserId;
                }
                result = _iRoleBasedAccessControlService.SaveCompanyAnnouncement(data);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes a company announcement.
        /// </summary>
        [HttpPatch]
        [Route("DeleteCompanyAnnouncement")]
        [Authorize]
        public IActionResult DeleteCompanyAnnouncement([FromQuery] int id)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _iRoleBasedAccessControlService.DeleteCompanyAnnouncement(id, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Deletes an image related to a company announcement.
        /// </summary>
        [HttpPatch]
        [Route("DeleteCompanyAnnouncementImage")]
        [Authorize]
        public IActionResult DeleteCompanyAnnouncementImage([FromQuery] int AnnouncementId, [FromQuery] int AnnouncementImageId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                var LoggedInUserId = GetClaimValue<int>("UserId");
                result = _iRoleBasedAccessControlService.DeleteCompanyAnnouncementImage(AnnouncementId, AnnouncementImageId, LoggedInUserId);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        /// <summary>
        /// Retrieves a paginated list of company announcements for dashboard display.
        /// </summary>
        [HttpPost]
        [Route("GetCompanyAnnouncementListForDashboard")]
        [Authorize]
        public IActionResult GetCompanyAnnouncementListForDashboard([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {

                result = _iRoleBasedAccessControlService.GetCompanyAnnouncementsListForDashboard(pageNumber, pageSize);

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
