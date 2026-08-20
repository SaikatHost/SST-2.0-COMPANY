using Microsoft.AspNetCore.Http;

using System;
using System.Collections.Generic;

namespace BISKFarm.Contracts.DTOs.Request
{
    public class SaveCompanyAnnouncementRequest
    {
        public int? CompanyAnnouncementId { get; set; } // null for new, value for update
        public string? Title { get; set; }
        public string? Description { get; set; }
        public DateTime? PublishedDateTime { get; set; }
        public bool IsActive { get; set; } = true;
     
        // Uploaded images (from FormData)
        public List<IFormFile>? Images { get; set; }
        public int? ModifiedBy { get; set; }
    }

   
}
