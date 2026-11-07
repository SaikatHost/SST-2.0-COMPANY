using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class UserRequest
    {
        public int UserId { get; set; }

        public string? FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string? LastName { get; set; } = string.Empty;
        public string? EmailAddress { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; } = string.Empty;

        public string? LoginPassword { get; set; } = string.Empty;
        public bool IsAdmin { get; set; } = false;
        public string? UspUserId { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public int? ModifiedBy { get; set; }
    }
    public class SaveUserRequest
    {
        public UserRequest userRequest { get; set; } = new UserRequest();

        //public List<int> RoleIds { get; set; } = new List<int>();
        public List<int> DeptIds { get; set; } = new List<int>();

        //public bool IsRoleModified { get; set; } = false;
        public bool IsDeptModified { get; set; } = false;

    }
    public class RolesRequest
    {
        public int RoleId { get; set; }
        public string? RoleName { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public int? ModifiedBy { get; set; }
    }
    public class SaveRoleRequest
    {
        public RolesRequest roleRequest { get; set; } = new RolesRequest();

        public List<int> FeatureIds { get; set; } = new List<int>();

        public bool IsFeatureModified { get; set; } = false;

    }


    public class DepartmentRequest
    {
        public int DeptId { get; set; }
        public string? DeptName { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public int? ModifiedBy { get; set; }
    }
    public class SaveDepartmentRequest
    {
        public DepartmentRequest deptRequest { get; set; } = new DepartmentRequest();

        //public List<int> RoleIds { get; set; } = new List<int>();
        //public bool IsRolesModified { get; set; } = false;
        public List<int> FeatureIds { get; set; } = new List<int>();
        public bool IsFeatureModified { get; set; } = false;

    }

    public class SaveUserDepartmentRoleRequest
    {
        public int MappingId { get; set; }
        public int UserId { get; set; }
        public int DeptId { get; set; }
        public List<int>? UserIds { get; set; }
        public List<int>? DeptIds { get; set; }
        public int RoleId { get; set; }

        //public DateTime AssignedOn { get; set; } = DateTime.Now;
        //public int? AssignedBy { get; set; }
        public bool IsActive { get; set; } = true;
        //public bool IsDeleted { get; set; } = false;
        //public DateTime? DeletedOn { get; set; }
        //public int? DeletedBy { get; set; }

        //public DateTime? ModifiedOn { get; set; }
        public int? ModifiedBy { get; set; }
        //public DateTime CreatedOn { get; set; } = DateTime.Now;
        //public int? CreatedBy { get; set; }
    }


    public class SaveFeaturePermissionRequest
    {
        public int Id { get; set; }

        public string? PermissionKey { get; set; } = string.Empty;

        public string? UniqueAccessCode { get; set; }  // Now nullable

        public string? PermissionParentKey { get; set; }

        public string? DisplayName { get; set; } = string.Empty;

        public string? Module { get; set; } = string.Empty;

        public string? PageUrl { get; set; }

        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
        public string? IconsPath { get; set; }
        public int? ModifiedBy { get; set; }
    }
}
