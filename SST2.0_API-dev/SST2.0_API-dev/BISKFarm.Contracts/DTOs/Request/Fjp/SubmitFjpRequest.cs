using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Fjp
{
    public class SubmitFjpRequest
    {
        public int? RsmId { get; set; }
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int? IsrId { get; set; }
        public int MonthNo { get; set; }   // 1..12
        public int YearNo { get; set; }
    }
    public class SubmitFjpResult
    {
        public bool Success { get; set; }
        public string Message { get; set; } = "";
        public string? Warning { get; set; }
        public int NotVisitedCount { get; set; }
    }

    public class UnlockFjpRequest
    {
        public int? RsmId { get; set; }
        public int? BmId { get; set; }
        public int? AsmId { get; set; }
        public int? SoId { get; set; }
        public int? IsrId { get; set; }
        public int MonthNo { get; set; }   // 1..12
        public int YearNo { get; set; }
    }

}
