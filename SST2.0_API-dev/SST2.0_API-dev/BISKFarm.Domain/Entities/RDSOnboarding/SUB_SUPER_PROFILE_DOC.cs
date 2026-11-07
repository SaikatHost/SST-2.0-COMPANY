using System.ComponentModel.DataAnnotations.Schema;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    [Table("SUB_SUPER_PROFILE_DOC")]
    public class SUB_SUPER_PROFILE_DOC
    {
        public int subProfileId { get; set; }
        public string? IMAGETYPE { get; set; } = string.Empty;
        public string? IMAGEPATH { get; set; } = string.Empty;
    }
}