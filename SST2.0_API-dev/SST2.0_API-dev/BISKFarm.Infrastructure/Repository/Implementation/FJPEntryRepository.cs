using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.Fjp;
using BISKFarm.Contracts.DTOs.Response.FJPEntry;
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
using System.Text.Json;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{

    public class FJPEntryRepository : IFJPEntryRepository
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _iEmailService;
        private readonly ICommonRepository _commonRepository;

        public FJPEntryRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration, IEmailService iEmailService, ICommonRepository commonRepository)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration = configuration;
            _iEmailService = iEmailService;
            _commonRepository = commonRepository;
        }
        public async Task<FJPEntryResponse> GetFJPMonthPlans(int MonthNo, int YearNo, int? bmID, int? asmID, int? soID, int? isrID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@bm_id", bmID, DbType.Int32);
            parameters.Add("@asm_id", asmID, DbType.Int32);
            parameters.Add("@so_id", soID, DbType.Int32);
            parameters.Add("@isr_id", isrID, DbType.Int32);
            parameters.Add("@MonthNo", MonthNo, DbType.Int32);
            parameters.Add("@YearNo", YearNo, DbType.Int32);

            using var multi = await connection.QueryMultipleAsync(
                StoredProceduresName.SST2_FJP_BM_ASM_SO_ISR_GetMonthPlans,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var response = new FJPEntryResponse
            {
                BikeAllowance = await multi.ReadFirstOrDefaultAsync()
            };
            response.Period = await multi.ReadFirstOrDefaultAsync();   // RAISERROR (no FJP period) is thrown here
            response.Plans = await multi.ReadAsync();

            return response;
        }

        public async Task<dynamic> GetHeadQtr(string State, int? BM_ID, int? ASM_ID, int? SO_ID, int MonthNo, int YearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@State", State);
            parameters.Add("@BM_ID", BM_ID);      // null = not selected
            parameters.Add("@ASM_ID", ASM_ID);
            parameters.Add("@SO_ID", SO_ID);
            parameters.Add("@MonthNo", MonthNo);
            parameters.Add("@YearNo", YearNo);

            using var multi = await connection.QueryMultipleAsync(
                StoredProceduresName.SST2_FJP_GetHeadQtr,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var header = await multi.ReadFirstOrDefaultAsync();   // Head_Qtr, FC_ID, ... SubmitCount
            var towns = await multi.ReadAsync();                 // RDS_NAME, RDS_TOWN

            return new { header, towns };
        }


        public async Task<dynamic?> GetDaTa(DaTaRequest req)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@FromTown", req.FromTown);
            parameters.Add("@ToTown", req.ToTown);
            parameters.Add("@NightTown", req.NightTown);
            parameters.Add("@RDS_ID", req.RDS_ID);
            //parameters.Add("@IsLeave", req.IsLeave);
            parameters.Add("@HomeTownName", req.HomeTownName);
            parameters.Add("@SO_Relocation", req.SO_Relocation);
            parameters.Add("@SO_ID", req.SO_ID);
            parameters.Add("@ASM_ID", req.ASM_ID);
            parameters.Add("@BM_ID", req.BM_ID);
            parameters.Add("@ISR_ID", req.ISR_ID);

            var result = await connection.QueryFirstOrDefaultAsync(
                StoredProceduresName.SST2_FJP_GetDaTa,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<IEnumerable<dynamic>> GetRdsSuperBySOAsync(int? soId = null , bool superOnly = false)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@SO_ID", soId);
            parameters.Add("@SUPER_ONLY", superOnly);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GET_RDS_SUPER_BY_SO,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> GetRdsSubTownByRDSAsync(int rdsId)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@SUPER_ID", rdsId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GetRdsSubTownBySUPER,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<IEnumerable<dynamic>> GetActiveRouteByRDSAsync(int rdsId)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", rdsId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GetActiveRouteByRDS,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }


        public async Task<dynamic?> GetLastFjpContactByRDSAsync(int rdsId, int? asmId = null, int? soId = null)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RDS_ID", rdsId);
            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@SO_ID", soId);

            var result = await connection.QueryFirstOrDefaultAsync(
                StoredProceduresName.SST2_GetLastFjpContactByRDS,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        public async Task<IEnumerable<dynamic>> GetLeaveTypeListAsync(int userId, int? asmId = null, int? soId = null)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@USER_ID", userId);
            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@SO_ID", soId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GetLeaveTypeList,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }

        // ---------- Repository implementation ----------
        public async Task<SpResult> SaveFjpAsync(SaveFjpRequest request)
        {
            using var connection = new SqlConnection(_connectionString);

            var parameters = new DynamicParameters();
            parameters.Add("@BM_ID", request.BmId);
            parameters.Add("@ASM_ID", request.AsmId);
            parameters.Add("@SO_ID", request.SoId);
            parameters.Add("@ISR_ID", request.IsrId);
            parameters.Add("@MONTH_NO", request.MonthNo);
            parameters.Add("@YEAR_NO", request.YearNo);
            parameters.Add("@HOME_TOWN_NAME", request.HomeTownName);
            parameters.Add("@HOME_TOWN", request.HomeTown);
            parameters.Add("@EXCLUDE_ROUTES", request.ExcludeRoutes);

            parameters.Add(
                "@FjpJson",
                JsonSerializer.Serialize(request.Rows),
                DbType.String);

            return await connection.QueryFirstAsync<SpResult>(
                StoredProceduresName.SST2_SaveFjp,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<SpResult> DeleteFjpDayPlanAsync(int? bmId, int? asmId, int? soId, int? isrId,
                                                  DateTime fjpDate, int monthNo, int yearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@BM_ID", bmId);
            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@SO_ID", soId);
            parameters.Add("@ISR_ID", isrId);
            parameters.Add("@FJP_DATE", fjpDate.Date, DbType.Date);
            parameters.Add("@MONTH_NO", monthNo);
            parameters.Add("@YEAR_NO", yearNo);

            return await connection.QueryFirstAsync<SpResult>(
                StoredProceduresName.SST2_DELETE_FJP_DAY_PLAN,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }
    
       
    
    }
}
