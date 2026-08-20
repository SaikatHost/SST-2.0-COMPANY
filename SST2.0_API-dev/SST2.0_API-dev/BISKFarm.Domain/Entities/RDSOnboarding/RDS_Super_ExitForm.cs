using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class RDS_Super_ExitForm
    {
        [Key]
        public int rdsSuperProfileId { get; set; }
        public int? rds_ID { get; set; }
        public string? rdsname { get; set; }
        public string? contactPersonName { get; set; }
        public string? contactNo { get; set; }
        public string? town { get; set; }
        public string? monthYearWithBiskfarm { get; set; }
        public DateTime? rdsAppointmentDate { get; set; }
        public DateTime? rdsLastInvoiceDate { get; set; }
        public decimal? YTDBusinessLY { get; set; }
        public decimal? YTDBusniessCY { get; set; }
        public decimal? growthOverLY { get; set; }
        public int? noOfRoutes { get; set; }
        public int? noOfDS { get; set; }
        public int? totalOutletsCoverage { get; set; }
        public decimal? totalAvgMonthlyBusinessYTD { get; set; }
        public decimal? rdsInventoryAsOnDate { get; set; }
        public decimal? rdsDamageValue { get; set; }
        public decimal? avgBusinessOfTown { get; set; }
        public int? natureOfReplacement { get; set; }
        public string? reasonOfReplacement { get; set; }
        public int? NOCReceived { get; set; }
        public decimal? currentSubsidy { get; set; }
    }

}
