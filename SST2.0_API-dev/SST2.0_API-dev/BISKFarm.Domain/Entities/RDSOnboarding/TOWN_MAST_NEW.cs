using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Entities.RDSOnboarding
{
    public class TOWN_MAST_NEW
    {
        
        public string Region { get; set; }
        public string BiskFarmRegion { get; set; }
        public string BiskFarmPriorityState { get; set; }
        public string Stat_Name { get; set; }
        public int State_Code { get; set; }
        public string District_Name { get; set; }
        public int District_code { get; set; }
        public string Subdistrict_Name { get; set; }
        public int Subdistrict_Code { get; set; }
        public string Name { get; set; }
        public string Town_Name { get; set; }
        public long Code { get; set; }
        public int? POP { get; set; }
        public string Pop_Bracket { get; set; }
        public string Town_Status { get; set; }
        public string Channel { get; set; }
        public string City_Class { get; set; }
    }
}
