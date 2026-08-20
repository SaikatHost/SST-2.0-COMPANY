using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IMasterRepositories
    {
        Task<IEnumerable<dynamic>> GetHierarchyRepositories(HierarchyRequest request);
        Task<IEnumerable<dynamic>> GetDSOnBoardRequestList(int asmID);
    }
}
