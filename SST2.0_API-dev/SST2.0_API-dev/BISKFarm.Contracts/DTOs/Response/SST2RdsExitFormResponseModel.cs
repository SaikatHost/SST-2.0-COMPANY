using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class SST2RdsExitFormResponseModel
    {
        public int rdsSuperProfileId { get; set; }
        public int RDS_ID { get; set; }
        public string? RDS_NAME { get; set; }
        public string? RDS_CONT_PERSON { get; set; }
        public string? RDS_CONT_NO { get; set; }
        public string? CITY_NAME { get; set; }
        public string? MONTH_YEAR { get; set; }
        public DateTime? APPOINTMENT_DATE { get; set; }
        public DateTime? LAST_INV_DATE { get; set; }
        public decimal YTDBUSINESSLY { get; set; }
        public decimal YTDBUSNIESSCY { get; set; }
        public decimal GOLY { get; set; }
        public int NO_OF_ROUTE { get; set; }
        public int NO_OF_DS { get; set; }
        public int NO_OF_OUTLET { get; set; }
        public decimal totalAvgMonthlyBusinessYTD { get; set; }
        public decimal rdsInventoryAsOnDate { get; set; }
        public decimal rdsDamageValue { get; set; }
        public decimal avgBusinessOfTown { get; set; }
        public string? natureOfReplacement { get; set; }
        public string? reasonOfReplacement { get; set; }
        public string? NOCReceived { get; set; }
        public decimal currentSubsidy { get; set; }
    }
}
