using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.Fjp
{
    public class DaTaRequest
    {
        public string? FromTown { get; set; }
        public string? ToTown { get; set; }
        public string? NightTown { get; set; }
        public int? RDS_ID { get; set; }   // market work only
        public bool IsLeave { get; set; }
        public string? HomeTownName { get; set; }
        public string SO_Relocation { get; set; } = "N";
        public int? SO_ID { get; set; }
        public int? ASM_ID { get; set; }
        public int? BM_ID { get; set; }
        public int? RSM_ID { get; set; }
        public int? ISR_ID { get; set; }
    }
}
