using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Contracts.DTOs.Response
{
    public class RdsOrderViewResponse
    {
        public IEnumerable<dynamic> Items { get; set; } = Enumerable.Empty<dynamic>();
        public dynamic? Header { get; set; }
    }
}
