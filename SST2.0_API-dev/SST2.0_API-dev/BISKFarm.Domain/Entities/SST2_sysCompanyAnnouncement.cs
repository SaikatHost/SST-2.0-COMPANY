using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace BISKFarm.Domain.Entities
{
    public class SST2_sysCompanyAnnouncement
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int CompanyAnnouncementId { get; set; }

        [StringLength(256)]
        public string? Title { get; set; }

        public string? Description { get; set; }

        public DateTime? PublishedDateTime { get; set; }

        [Required]
        public bool IsActive { get; set; } = true;

        [Required]
        public bool IsDeleted { get; set; } = false;

        public DateTime? DeletedOn { get; set; }

        public int? DeletedBy { get; set; }

        public DateTime? ModifiedOn { get; set; }

        public int? ModifiedBy { get; set; }

        [Required]
        public DateTime CreatedOn { get; set; } = DateTime.Now;

        public int? CreatedBy { get; set; }
    }
}
