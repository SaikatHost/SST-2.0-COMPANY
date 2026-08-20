using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Text.Json.Serialization;


namespace BISKFarm.Contracts.DTOs.Response
{
    public class LoginResponseModel
    {
        public int UserId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string EmailAddress { get; set; } = string.Empty;
        public bool IsAdmin { get; set; } = false;
        public DateTime PasswordExpiryOn { get; set; } = DateTime.Now.AddDays(90);
        public bool IsActive { get; set; } = true;
        public string? UspUserId { get; set; }
        [JsonPropertyName("approverLevel")]
        public int? APPROVER_LEVEL { get; set; }

        public string? ZoneState { get; set; }
        public string? Region { get; set; }

    }
    public class UserTokenBuilderModel
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public bool IsAdmin { get; set; } = false;
        public string RoleIds {  get; set; } = string.Empty;
        public int? TokenExpiryInMin { get; set; }
        public int? TokenBuildType { get; set; }
    }
}
