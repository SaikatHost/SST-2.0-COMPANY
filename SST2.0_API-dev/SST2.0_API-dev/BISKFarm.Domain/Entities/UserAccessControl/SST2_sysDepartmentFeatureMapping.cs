using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.UserAccessControl
{
    public class SST2_sysDepartmentFeatureMapping
    {
        [Key]
        public int MappingId { get; set; }
        public int DeptId { get; set; }
        public int FeatureId { get; set; }
        public DateTime GrantedOn { get; set; } = DateTime.Now;
        public int? GrantedBy { get; set; }
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public DateTime? DeletedOn { get; set; }
        public int? DeletedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime CreatedOn { get; set; } = DateTime.Now;
        public int? CreatedBy { get; set; }
    }
}
