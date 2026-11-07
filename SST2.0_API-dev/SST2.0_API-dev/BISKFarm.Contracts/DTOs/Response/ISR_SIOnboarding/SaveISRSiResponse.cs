using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response.ISR_SIOnboarding
{
    //public class SaveISRSiResponse
    //{
    //    public int Result { get; set; }
    //    public string? Message { get; set; }
    //    public int? ID { get; set; }
    //    public string? DESIG_CODE { get; set; }
    //    public int? ErrorNumber { get; set; }
    //}
    public class ShortRouteDto
    {
        public int? ISR_SI_ID { get; set; }
        public string? ISR_SI_NAME { get; set; }
        public int? SO_ID { get; set; }
        public string? SO_NAME { get; set; }
        public int? ASM_ID { get; set; }
        public string? ASM_NAME { get; set; }
        public int? ROUTE_COUNT { get; set; }
        public int? REQUIRED_COUNT { get; set; }
        public string? ROUTE_NAME { get; set; }
    }

    //public class SaveISRSiResponse
    //{
    //    public int Result { get; set; }
    //    public string? Message { get; set; }
    //    public int? ID { get; set; }
    //    public string? DESIG_CODE { get; set; }
    //    public int? ErrorNumber { get; set; }
    //}
    // Raw row from the SP (Result + Message + route columns)
    public class SaveISRSiRow : ShortRouteDto
    {
        public int Result { get; set; }
        public string? Message { get; set; }
    }

    public class SaveISRSiResponse
    {
        public int Result { get; set; }
        public string? Message { get; set; }
        public int? ID { get; set; }
        public string? DESIG_CODE { get; set; }
        public int? ErrorNumber { get; set; }
        public List<ShortRouteDto> Routes { get; set; } = new();
    }
}
