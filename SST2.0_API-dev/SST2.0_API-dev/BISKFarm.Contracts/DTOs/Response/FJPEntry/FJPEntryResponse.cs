using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.FJPEntry
{
    public class FJPEntryResponse
    {
        public dynamic? BikeAllowance { get; set; }          // DesigCode, HeadQtr, BikeApprove
        public dynamic? Period { get; set; }                 // PeriodFrom, PeriodTo
        public IEnumerable<dynamic> Plans { get; set; } = Enumerable.Empty<dynamic>();
    }
}
