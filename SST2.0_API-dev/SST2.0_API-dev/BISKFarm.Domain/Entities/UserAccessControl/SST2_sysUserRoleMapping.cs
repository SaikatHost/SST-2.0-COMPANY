using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.UserAccessControl
{
    public class SST2_sysUserRoleMapping
    {
        [Key]
        public int MappingId { get; set; } // Surrogate Primary Key

        public int UserId { get; set; }    // FK to SysUsers
        public int RoleId { get; set; }    // FK to SST2_sysUserRoles

        public DateTime AssignedOn { get; set; } = DateTime.Now;
        public int? AssignedBy { get; set; }
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public DateTime? DeletedOn { get; set; }
        public int? DeletedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime CreatedOn { get; set; } = DateTime.Now;
        public int? CreatedBy { get; set; }

        // Navigation Properties
        /*
        public SST2_sysLoginUsers? SST2_sysLoginUsers { get; set; }
        public SST2_sysUserRoles? SST2_sysUserRoles { get; set; }
        */
    }
}
