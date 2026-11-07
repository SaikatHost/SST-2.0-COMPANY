using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Common
{
    public class EmailRequest
    {
        public string? To { get; set; } = string.Empty;
        public List<string>? Cc { get; set; }
        public List<string>? Bcc { get; set; }

        public string? Subject { get; set; } = string.Empty;
        public string? Body { get; set; } = string.Empty;
        public bool IsHtml { get; set; } = true;
    }
    public class NotificationDataResponse
    {
        public string? ToEmail1 { get; set; } = string.Empty;
        public string? ToEmail1UserName { get; set; } = string.Empty;
        public bool? IsbEmail1Send { get; set; } = false;
        public string? HTMLContent1 { get; set; } = string.Empty;

        public string? ToEmail2 { get; set; } = string.Empty;
        public string? ToEmail2UserName { get; set; } = string.Empty;
        public bool? IsbEmail2Send { get; set; } = false;
        public string? HTMLContent2 { get; set; } = string.Empty;

        public string? ToEmail3 { get; set; } = string.Empty;
        public string? ToEmail3UserName { get; set; } = string.Empty;
        public bool? IsbEmail3Send { get; set; } = false;
        public string? HTMLContent3 { get; set; } = string.Empty;
    }
}
