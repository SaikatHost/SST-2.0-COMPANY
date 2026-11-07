using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class UserListResponse
    {
        public int UserId { get; set; } 

        public string? FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string? LastName { get; set; } = string.Empty;

        public string? UserName { get; set; } = string.Empty;
        public string? EmailAddress { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }

        public bool IsAdmin { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? LastLoginDateTime { get; set; }
        public string? UspUserId { get; set; }
        public string? Roles { get; set; } = string.Empty; // Comma-separated role names
    }
    public class UserGetResponse : UserListResponse
    {
        public int[] RoleIds { get; set; } = []; // Comma-separated role names
        public int[] DeptIds { get; set; } = []; // Comma-separated role names
    }
}
