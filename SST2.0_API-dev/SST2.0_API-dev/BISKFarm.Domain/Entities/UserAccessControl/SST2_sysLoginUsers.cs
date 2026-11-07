using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.UserAccessControl
{
    public class SST2_sysLoginUsers
    {
        [Key]
        public int UserId { get; set; }

        public string? FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string? LastName { get; set; } = string.Empty;

        public string? UserName { get; set; } = string.Empty;
        public string? EmailAddress { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; } = string.Empty;

        public string? LoginPassword { get; set; } = string.Empty;
        public bool IsAdmin { get; set; } = false;
        public DateTime PasswordExpiryOn { get; set; } = DateTime.Now.AddDays(90);

        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public DateTime? DeletedOn { get; set; }
        public int? DeletedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime CreatedOn { get; set; } = DateTime.Now;
        public int? CreatedBy { get; set; }
        public string? UspUserId { get; set; }
        public bool? IsChangePasswordRequest { get; set; } = false;
        public DateTime? LastLoginDateTime { get; set; }
        public string? USP_GROUP_CODE { get; set; }
        public Int64? UspUserIdN { get; set; }
        public bool? IS_CRA { get; set; }
    }
}
