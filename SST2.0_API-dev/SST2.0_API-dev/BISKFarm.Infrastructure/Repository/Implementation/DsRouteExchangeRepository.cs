using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class DsRouteExchangeRepository: IDsRouteExchangeRepository
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IConfiguration _configuration;

        public DsRouteExchangeRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration = configuration;
        }
    }
}
