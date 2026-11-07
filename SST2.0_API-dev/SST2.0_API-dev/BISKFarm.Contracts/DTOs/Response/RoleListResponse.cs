using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class RoleListResponse
    {
        public int RoleId { get; set; }
        public string? RoleName { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public int? ModifiedBy { get; set; }
        public bool IsDeleted { get; set; }
    }
    public class RoleGetResponse : RoleListResponse
    {
        public int[] PermissionIds { get; set; } = []; // Comma-separated role names
    }
    public class PemissionListResponse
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
        public bool IsDeleted { get; set; } = false;
        public DateTime? DeletedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public string? IconsPath { get; set; } = string.Empty;
    }
}
