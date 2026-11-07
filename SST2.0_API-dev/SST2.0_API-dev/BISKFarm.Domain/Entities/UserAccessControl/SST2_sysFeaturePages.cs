using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.UserAccessControl
{
    public class SST2_sysFeaturePages
    {
        [Key]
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
        public int? DeletedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime CreatedOn { get; set; } = DateTime.Now;
        public int? CreatedBy { get; set; }
        public string? IconsPath { get; set; } = string.Empty;
        public int? DisplayOrder { get; set; }
    }
}
