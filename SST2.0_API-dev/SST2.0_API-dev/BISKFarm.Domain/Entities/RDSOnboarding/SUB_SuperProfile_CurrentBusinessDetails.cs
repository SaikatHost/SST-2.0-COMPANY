using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    [Table("SUB_SuperProfile_CurrentBusinessDetails")]
    public class SUB_SuperProfile_CurrentBusinessDetails
    {
        [Key]
        public int rdsBusinessDetailsId { get; set; }

        //public int? rdsSuperProfileId { get; set; }
        public int? subProfileId { get; set; } 
        public DateTime? dateOfAppointment { get; set; }
        public decimal? currentAvgMonthlyBusiness { get; set; }
        public string? paymentTerm { get; set; }
        public string? nofRoutes { get; set; }
        public string? nofOutlets { get; set; }
        public string? distributorForCompany { get; set; }
    }
}