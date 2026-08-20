using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BISKFarm.Application.Service.Interfaces;

namespace BISKFarm.Application.Service.Interfaces
{
    public interface IMasterService
    {
        Task<IEnumerable<dynamic>> GetHierarchyList(HierarchyRequest request);
        Task<IEnumerable<dynamic>> GetDSOnBoardRequestList(int asmID);
    }
}
