using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.FareChart;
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
    public class FareChartMasterRepository : IFareChartMasterRepository
    {
        private readonly string _connectionString;
        private readonly IStoredProcedureExecutor _spExecutor;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _iEmailService;
        private readonly ICommonRepository _commonRepository;

        public FareChartMasterRepository(IStoredProcedureExecutor spExecutor, IConfiguration configuration, IEmailService iEmailService, ICommonRepository commonRepository)
        {
            _spExecutor = spExecutor;
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            _configuration = configuration;
            _iEmailService = iEmailService;
            _commonRepository = commonRepository;
        }
        public async Task<IEnumerable<dynamic>> GetRDSTownListBmAsmSo(int bmId, int? asmId = null, int? soId = null)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@BM_ID", bmId);
            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@SO_ID", soId);

            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_GET_RDS_TOWN_LIST_BY_BM,
                parameters,
                commandType: CommandType.StoredProcedure
            );



            return result;
        }

        public async Task<(dynamic? Flags, IEnumerable<dynamic> FareChart)> GetFareChart(
                    int userId,
                    string groupCode,
                    int? bmId,
                    int? asmId,
                    int? soId,
                    int ?isrId
                    )
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@USP_USER_IDN", userId);
            parameters.Add("@USP_GROUP_CODE", groupCode);
            parameters.Add("@bm_id", bmId);
            parameters.Add("@asm_id", asmId);
            parameters.Add("@so_id", soId);
            parameters.Add("@isr_id", isrId);

            using var multi = await connection.QueryMultipleAsync(
                StoredProceduresName.ST2_GET_FareChart,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var flags = await multi.ReadFirstOrDefaultAsync();   // result set 1
            var fareChart = await multi.ReadAsync();             // result set 2

            return (flags, fareChart);
        }

        public async Task<dynamic?> SaveFareChart(FareChartSaveRequest request)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@ACTION", request.Action?.ToUpper());
            parameters.Add("@USP_USER_IDN", request.UserId);
            parameters.Add("@USP_GROUP_CODE", request.GroupCode);
            parameters.Add("@bm_id", request.BmId);
            parameters.Add("@asm_id", request.AsmId);
            parameters.Add("@so_id", request.SoId);
            parameters.Add("@isr_id", request.IsrId);
            parameters.Add("@FC_ID", request.FcId);
            parameters.Add("@BIKE_ALLOW_APPLY", request.BikeAllowApply == 1);
            parameters.Add("@FARE_JSON", JsonSerializer.Serialize(request.FareChart ?? new()));

            return await connection.QueryFirstOrDefaultAsync(
                StoredProceduresName.ST2_SAVE_FareChart,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<IEnumerable<dynamic>> ApproveAsync(FareChartApproveRequest req)
        {
            
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@FC_ID", req.FcId);             ;
            parameters.Add("@bm_id", req.BmId );
            parameters.Add("@asm_id", req.AsmId);
            parameters.Add("@so_id", req.SoId);
            parameters.Add("@isr_id ", req.IsrId);

            var result = await connection.QueryAsync(
                StoredProceduresName.ST2_FareChart_BMApprove,
                parameters,
                commandType: CommandType.StoredProcedure
            );


            return result;
        }

        public async Task<IEnumerable<dynamic>> UnlockAsync(FareChartApproveRequest req)
        {

            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@FC_ID", req.FcId); ;
            parameters.Add("@bm_id", req.BmId);
            parameters.Add("@asm_id", req.AsmId);
            parameters.Add("@so_id", req.SoId);
            parameters.Add("@isr_id", req.IsrId);

            var result = await connection.QueryAsync(
                StoredProceduresName.ST2_FareChart_BMAUnlock,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result;
        }
        public async Task<IEnumerable<dynamic>> BikeApproveUnapprove(FareChartApproveRequest req)
        {

            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@FC_ID", req.FcId); 
            parameters.Add("@Bike_Approve", req.BikeApprove);
            parameters.Add("@bm_id", req.BmId);
            parameters.Add("@asm_id", req.AsmId);
            parameters.Add("@so_id", req.SoId);
            parameters.Add("@isr_id", req.IsrId);

            var result = await connection.QueryAsync(
                StoredProceduresName.ST2_FareChart_BMBikeApprove,
                parameters,
                commandType: CommandType.StoredProcedure
            );


            return result;
        }
        public async Task<IEnumerable<dynamic>> GetActiveIsrSiByAsmAsy(int asmId, string action)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();

            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@ACTION", action);


            var result = await connection.QueryAsync(
                StoredProceduresName.SST2_SP_GET_ACTIVE_ISR_SI_BY_ASM,
                parameters,
                commandType: CommandType.StoredProcedure
            );
            return result;
        }

    }
}
