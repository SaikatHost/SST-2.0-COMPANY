using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class DepartmentCardListResponse
    {
        public int DeptId { get; set; }
        public string? DeptName { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Description { get; set; }
        public int NoOfUsersByDepartment { get; set; }
        public string[] FeaturesByDepartment { get; set; } = [];
    }
}
