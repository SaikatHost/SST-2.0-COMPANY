using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Domain.Interfaces.Repositories;


namespace BISKFarm.Application.Service.Implementation
{
    public class MasterService : IMasterService
    {
        private readonly IMasterRepositories _masterRepositories;

        public MasterService(IMasterRepositories masterRepositories)
        {
            _masterRepositories = masterRepositories;
        }
        public async Task<IEnumerable<dynamic>> GetHierarchyList(HierarchyRequest request)
        {
            return await _masterRepositories.GetHierarchyRepositories(request);
        }
        public async Task<IEnumerable<dynamic>> GetDSOnBoardRequestList(int asmID)
        {
            return await _masterRepositories.GetDSOnBoardRequestList(asmID);
        }
    }
}
