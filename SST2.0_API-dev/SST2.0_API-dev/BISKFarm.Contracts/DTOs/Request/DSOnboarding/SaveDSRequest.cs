using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Request.DSOnboarding
{
    public class SaveDSRequest
    {
         public int? DSId_DRAFT { get; set; }

        public string DSName { get; set; } = string.Empty;

        public int RDSId { get; set; }

        public string? BankAccountNo { get; set; }

        public string? IFSCCode { get; set; }

        public string? BankBranchCode { get; set; }

        public string? MobileNo { get; set; }
        public string? WhatsAppNo { get; set; }

        public int OwnerDS { get; set; }

        public string? NameAsPerPAN { get; set; }

        public string? PAN { get; set; }

        public string? DocType { get; set; }

        public string? Channel { get; set; }

        public string? RDS { get; set; }

        public string? TownName { get; set; }

        public string? TownClass { get; set; }

        public string? PopStrata { get; set; }
        

        public decimal? DSSalary { get; set; }

        public decimal? SubsidyAmount { get; set; }

        // Replacement DS
        public int? OldDSCode { get; set; }
        
        public bool IsReplaceDS { get; set; }

        // Files
        public IFormFile? PANFile { get; set; }

        public IFormFile? BankDocument { get; set; }

        public IFormFile? DSPhoto { get; set; }
        public int? DraftStatus { get; set; }
        public string? Type { get; set; }


    }
}
