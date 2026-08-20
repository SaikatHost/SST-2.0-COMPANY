using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class RDS_SuperProfile_CurrentBusinessDetails
    {
        [Key]
        public int rdsBusinessDetailsId { get; set; }

        public int rdsSuperProfileId { get; set; }

        public DateTime? dateOfAppointment { get; set; }
        public decimal? currentAvgMonthlyBusiness { get; set; }
        public string? paymentTerm { get; set; }
        public string? nofRoutes { get; set; }
        public string? nofOutlets { get; set; }
        public string? distributorForCompany { get; set; }
    }
}
