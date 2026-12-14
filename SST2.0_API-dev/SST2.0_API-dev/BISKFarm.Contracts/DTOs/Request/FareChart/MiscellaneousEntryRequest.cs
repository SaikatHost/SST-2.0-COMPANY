using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.FareChart
{
    public class MiscellaneousEntryRequest
    {
        public string Action { get; set; } = "";     // INSERT / UPDATE / DELETE / SUBMIT
        public int? RsmId { get; set; }
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int MonthNo { get; set; }             // 1..12
        public int YearNo { get; set; }
        public string? AcctType { get; set; }        // not needed for SUBMIT
        public int? AllowAmt { get; set; }
    }
}
