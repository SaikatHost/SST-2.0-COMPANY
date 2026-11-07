using System;
using System.Collections.Generic;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class CompanyAnnouncementResponse
    {
        public int CompanyAnnouncementId { get; set; }
        public string? Title { get; set; }
        public string? Description { get; set; }
        public DateTime? PublishedDateTime { get; set; }
        public bool IsActive { get; set; }
        public List<CompanyAnnouncementImageResponse> Images { get; set; } = new();
    }

    public class CompanyAnnouncementImageResponse
    {
        public int AnnouncementImageId { get; set; }
        public string? ImageFilePath { get; set; } = string.Empty;
        public bool IsActive { get; set; }
    }
}
