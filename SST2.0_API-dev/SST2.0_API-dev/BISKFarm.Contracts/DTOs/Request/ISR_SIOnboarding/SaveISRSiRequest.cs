using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding
{
    public class SaveISRSiRequest
    {
        public int? ISR_SI_ID { get; set; }
        public string? DESIG_CODE { get; set; }

        
        public string? EMP_NAME { get; set; }

        public string? HEAD_QTR { get; set; }

        public string? ACC_NO { get; set; }
        public string? IFSC { get; set; }
        public string? BANK_BRANCH { get; set; }

        public decimal? SALARY { get; set; }
        public string? MOBILE_NO { get; set; }
        public string? WHATSAPP_NO { get; set; }

        public int? ASM_ID { get; set; }

        public string? NAME_AS_PER_PAN { get; set; }
        public string? PAN { get; set; }

        public string? PAN_LINK { get; set; }
        public string? DOC_TYPE { get; set; }
        public string? DOC_LINK { get; set; }
        public string? IMAGE_LINK { get; set; }
        public string? SALARY_DOC_LINK { get; set; }

        public string? CHANNEL { get; set; }
        public string? RDS { get; set; }
        public string? TOWN_NAME { get; set; }
        public string? POP_STRATA { get; set; }

        public bool OWN_BIKE { get; set; }
        public string? BIKE_NUMBER { get; set; }

     

        public int? OLD_ISR_SI_ID { get; set; }

        public int DRAFT_STATUS { get; set; }



        // ---------------------------------
        // Files
        // ---------------------------------

        public IFormFile? PANFile { get; set; }

        public IFormFile? DocumentFile { get; set; }

        public IFormFile? ImageFile { get; set; }

        public IFormFile? SalaryDocumentFile { get; set; }

    }



    public class  RouteRequestReportRequest
    {
    
        public string? IS_ISR_SI { get; set; }

        
        public int? ISR_SI_ID { get; set; }

        public int? ASM_ID { get; set; }

        public int? ROUTE_REQUEST_STATUS { get; set; }


    }

}
