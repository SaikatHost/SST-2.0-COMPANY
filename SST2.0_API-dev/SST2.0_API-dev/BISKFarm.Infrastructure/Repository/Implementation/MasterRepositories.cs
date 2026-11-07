using BISKFarm.Contracts.Constants;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class MasterRepositories : IMasterRepositories
    //IMasterRepositories 
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;

        public MasterRepositories(IStoredProcedureExecutor spExecutor, IConfiguration configuration)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }
        public async Task<IEnumerable<dynamic>> GetHierarchyRepositories(
                 HierarchyRequest request)
        {
            //var (list, outputParams) =
            //    _spExecutor.ExecuteStoredProcedure<dynamic, HierarchyRequest>(
            //        StoredProceduresName.SP_GetHierarchyList,
            //        request,
            //        false);

            //return await Task.FromResult(list);

            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@Action", request.Action);
            parameters.Add("@ParentId", request.ParentId);
            parameters.Add("@State", request.State);
            parameters.Add("@USP_USER_IDN", request.USP_USER_IDN);
            parameters.Add("@USP_USER_GROUP_CODE", request.USP_USER_GROUP_CODE);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GetHierarchyList,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<IEnumerable<dynamic>> GetDSOnBoardRequestList(int asmID)
        {
            //var (list, outputParams) =
            //    _spExecutor.ExecuteStoredProcedure<dynamic, HierarchyRequest>(
            //        StoredProceduresName.SP_GetHierarchyList,
            //        request,
            //        false);

            //return await Task.FromResult(list);

            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();

            //parameters.Add("@RDS_ID", rdsID);

            //var result = await connection.QueryAsync(
            //    StoredProceduresName.SP_Get_DS_OnBoard_List,
            //    parameters,
            //    commandType: CommandType.StoredProcedure
            //);
            parameters.Add("@ASM_ID", asmID);

            var result = await connection.QueryAsync(
                StoredProceduresName.SP_Get_DS_OnBoard_List_By_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }

    }
}
