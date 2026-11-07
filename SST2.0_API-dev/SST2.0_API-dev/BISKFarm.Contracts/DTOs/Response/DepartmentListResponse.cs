using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class DepartmentListResponse
    {
        public int DeptId { get; set; }
        public string? DeptName { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public int? ModifiedBy { get; set; }
        public bool IsDeleted { get; set; }
    }
    public class DepartmentGetResponse : DepartmentListResponse
    {
        public int[] PermissionIds { get; set; } = []; // Comma-separated role names
    }
}
