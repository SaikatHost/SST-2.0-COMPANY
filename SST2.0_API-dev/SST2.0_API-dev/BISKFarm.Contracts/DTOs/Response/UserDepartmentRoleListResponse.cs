using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class UserDepartmentRoleListResponse
    {
        public int MappingId { get; set; }
        public int UserId { get; set; }
        public string? UserName { get; set; } = string.Empty;
        public string? FullName { get; set; } = string.Empty;
        public int DeptId { get; set; }
        public string? DeptName { get; set; } = string.Empty;
        public int RoleId { get; set; }
        public string? RoleName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
    }
    public class UserDepartmentRoleGetResponse : UserDepartmentRoleListResponse
    {
        // Add more details if needed
    }
}
