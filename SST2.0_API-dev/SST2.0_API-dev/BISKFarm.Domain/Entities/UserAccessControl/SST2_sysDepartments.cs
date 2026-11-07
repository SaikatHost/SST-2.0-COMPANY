using System.ComponentModel.DataAnnotations;

namespace BISKFarm.Domain.Entities.UserAccessControl
{
    public class SST2_sysDepartments
    {
        [Key]
        public int DeptId { get; set; }

        [Required]
        public string? DeptName { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Description { get; set; }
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
