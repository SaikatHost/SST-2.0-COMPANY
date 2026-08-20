using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class SST2_RDS_SuperProfileApprovalConfigurationData
    {
        [Key]
        public int SuperProfileApprovalConfigurationId { get; set; }
        public int RDSSuperProfileId { get; set; }
        public int ApprovalLevelIndex { get; set; }
        public string? ApprovalLevelType { get; set; }
        public int ApprovalRoleId { get; set; }
        public string ApprovalRoleCode { get; set; } = string.Empty;

        public string? ApprovalLevelUserEmployeeId { get; set; }
        public int? ApprovalLevelUserId { get; set; }
        public bool? ApprovalStatus { get; set; }
        public bool? ApprovalStatusBusinessProposal { get; set; }
        public string? ApprovalRemarks { get; set; }
        public string? ApprovalRemarksBusinessProposal { get; set; }
        public DateTime? ApprovalEntryDateTime { get; set; }
        public DateTime? ApprovalEntryDateTimeBusinessProposal { get; set; }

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
