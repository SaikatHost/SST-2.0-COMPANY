using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces
{
    public interface IRoleBasedAccessControlService
    {
        string? GetUserRoleIdsInString(int UserId);
        ResponseEntityModel GetUserRoles(SPFilterEntityModelBase data);
        ResponseEntityModel GetFeaturePermission(SPFilterEntityModelBase data);
        ResponseEntityModel DeleteUserRoles(int RoleId, int? DeletedBy);
        ResponseEntityModel SaveUserRole(SaveRoleRequest RoleData);
        ResponseEntityModel DeleteDepartment(int DeptId, int? DeletedBy);
        ResponseEntityModel DeleteUserDepartmentRole(int mappingId, int? DeletedBy);
        ResponseEntityModel SaveDepartment(SaveDepartmentRequest DeptData);
        ResponseEntityModel SaveUserDepartmentRole(SaveUserDepartmentRoleRequest DeptData);
        
        ResponseEntityModel SaveFeaturePermission(SaveFeaturePermissionRequest RoleData);
        ResponseEntityModel DeleteFeaturePermission(int permissionId, int? DeletedBy);
        ResponseEntityModel GetUserRoleById(int RoleId);
        ResponseEntityModel GetDepartments(SPFilterEntityModelBase data);
        ResponseEntityModel GetDepartmentById(int DeptId);
        //ResponseEntityModel GetUserDepartmentRoleList(SPFilterEntityModelBase filter)
        ResponseEntityModel GetUserDepartmentRoleList(DataTableFilterRequest filter);
        ResponseEntityModel GetUserDepartmentRoleById(int MappingId);
        ResponseEntityModel GetDepartmentByUserId(int userId);
        ResponseEntityModel GetDepartmentByUserIdForCard(int userId);
        ResponseEntityModel GetFeaturePermissionById(int id);

        List<FeaturePageDto> getAppUserPageAccess(FilterDeptRoleAccessEntityModel data);
        ResponseEntityModel UpdateFeaturePagesOrder(UpdateMenuOrderRequest request);
        ResponseEntityModel GetCompanyAnnouncements(SPFilterEntityModelBase filter);
        ResponseEntityModel GetCompanyAnnouncementById(int id);
        ResponseEntityModel SaveCompanyAnnouncement(SaveCompanyAnnouncementRequest data);
        ResponseEntityModel DeleteCompanyAnnouncement(int id, int? deletedBy);
        ResponseEntityModel DeleteCompanyAnnouncementImage(int AnnouncementId, int AnnouncementImageId, int? deletedBy);
        ResponseEntityModel GetCompanyAnnouncementsListForDashboard(int pageNumber = 1, int pageSize = 10);

        //SAIKAT MONDAL START
        Task<IEnumerable<dynamic>> GetUserRoleHierarchyIndex(int userId,int deptId);
        //SAIKAT MONDAL END
    }
}
