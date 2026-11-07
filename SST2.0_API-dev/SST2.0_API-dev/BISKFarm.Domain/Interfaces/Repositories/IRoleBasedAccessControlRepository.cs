using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Entities.UserAccessControl;
using BISKFarm.Contracts.DTOs.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IRoleBasedAccessControlRepository
    {
        string? GetUserRoleIdsInString(int UserId);
        void UpdateUserRoles(int userId, List<int> selectedRoleIds, int actionUserId);
        void UpdateUserDepartment(int userId, List<int> selectedDeptIds, int actionUserId);
        void UpdateRoleFeatutres(int roleId, List<int> selectedPermissionIds, int actionUserId);
        void UpdateDepartmentRole(int deptId, List<int> selectedRoleIds, int actionUserId);
        void UpdateDepartmentFeatutres(int deptId, List<int> selectedFeaturesIds, int actionUserId);
        bool DeleteUserRoles(int RoleId, int? DeletedBy);
        (bool, int,bool) SaveUserRole(SST2_sysUserRoles Data);
        bool DeleteDepartment(int DeptId, int? DeletedBy);
        bool DeleteUserDepartmentRole(int mappingId, int? DeletedBy);
        (bool, int) SaveDepartment(SST2_sysDepartments Data);
        (bool, int) SaveUserDepartmentRole(SST2_sysUserDepartmentRoleMapping Data);
        List<RoleListResponse> GetUserRoles(SPFilterEntityModelBase data);
        List<PemissionListResponse> GetFeaturePermission(SPFilterEntityModelBase data);
        PemissionListResponse GetFeaturePermissionById(int id);
        (bool, int) SaveFeaturePermission(SST2_sysFeaturePages permissionData);
        bool DeleteFeaturePermission(int permissionId, int? DeletedBy);
        RoleGetResponse GetUserRoleById(int RoleId);
        List<DepartmentListResponse> GetDepartments(SPFilterEntityModelBase data);
        DepartmentGetResponse GetDepartmentById(int DeptId);
        ResponseEntityModel GetUserDepartmentRoleList(DataTableFilterRequest filter);
        List<UserDepartmentRoleListResponse> GetUserDepartmentRoleById(int MappingId);
        List<DepartmentGetResponse> GetDepartmentByUserId(int userId);
        List<DepartmentCardListResponse> GetDepartmentByUserIdForCard(int userId);
        List<FeaturePageDto> getAppUserPageAccess(FilterDeptRoleAccessEntityModel data);
        bool UpdateFeaturePagesOrder(List<MenuOrderItemDto> items);
        List<SST2_sysCompanyAnnouncement> GetCompanyAnnouncements(string? search = null, bool? isActive = null,
        string? fromPublishedDate = null,
        string? toPublishedDate = null);
        SST2_sysCompanyAnnouncement? GetCompanyAnnouncementById(int id);
        bool DeleteCompanyAnnouncement(int id, int? deletedBy);
        (bool, int) SaveCompanyAnnouncement(SST2_sysCompanyAnnouncement announcement, List<SST2_sysCompanyAnnouncementImages> images);
        List<SST2_sysCompanyAnnouncementImages> GetAnnouncementImages(int companyAnnouncementId);
        bool DeleteAnnouncementImage(int AnnouncementId, int AnnouncementImageId, int? deletedBy);

        List<SST2_sysCompanyAnnouncement> GetCompanyAnnouncementsListForDashboard( out int totalCount,int pageNumber = 1, int pageSize = 10);
        //SAIKAT START
        Task<IEnumerable<dynamic>> GetUserRoleHierarchyIndex(int userId,int deptId);

        //SAIKAT END

    }
}
