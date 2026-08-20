using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.UserAccessControl
{
    public class SST2_sysRDSApprovalConfigurationDetails
    {
        [Key]
        public int ApprovalConfigurationDetailsId { get; set; }
        public int ApprovalLevelIndex { get; set; }
        public string? ApprovalLevelType { get; set; }
        public int ApprovalRoleId { get; set; }
        public string ApprovalRoleCode { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? DeletedOn { get; set; }
        public int? DeletedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime CreatedOn { get; set; }
        public int? CreatedBy { get; set; }
    }
}
