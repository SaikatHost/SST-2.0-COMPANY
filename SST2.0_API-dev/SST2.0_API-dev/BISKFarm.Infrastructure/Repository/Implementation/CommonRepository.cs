using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Infrastructure.DataAccess;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class CommonRepository : ICommonRepository
    {
        private readonly AppDbContext _context;

        public CommonRepository(AppDbContext context)
        {
            _context = context;
        }
        public void addSysLog(SST2_sysLog logData)
        {
            _context.SST2_SysLog.Add(logData);
            _context.SaveChanges();
        }
    }
}
