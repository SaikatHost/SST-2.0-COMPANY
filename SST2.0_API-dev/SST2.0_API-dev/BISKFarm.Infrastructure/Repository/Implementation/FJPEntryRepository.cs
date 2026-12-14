using BISKFarm.Application.Service.Interfaces.Core;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request.FareChart;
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
        public async Task<FJPEntryResponse> GetFJPMonthPlans(int MonthNo, int YearNo,int? rsm_id, int? bmID, int? asmID, int? soID, int? isrID)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@bm_id", bmID, DbType.Int32);
            parameters.Add("@asm_id", asmID, DbType.Int32);
            parameters.Add("@so_id", soID, DbType.Int32);
            parameters.Add("@isr_id", isrID, DbType.Int32);
            parameters.Add("@rsm_id", rsm_id, DbType.Int32);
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

        public async Task<dynamic> GetHeadQtr(string? State, int? BM_ID,int? RSM_ID, int? ASM_ID, int? SO_ID, int MonthNo, int YearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@State", State);
            parameters.Add("@RSM_ID", RSM_ID);      // null = not selected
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
            parameters.Add("@RSM_ID", req.RSM_ID);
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
            parameters.Add("@RSM_ID", request.RsmId);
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

        public async Task<SpResult> DeleteFjpDayPlanAsync(int? rsmId,int? bmId, int? asmId, int? soId, int? isrId,
                                                  DateTime fjpDate, int monthNo, int yearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RSM_ID", rsmId);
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


        public async Task<dynamic?> GetAsmMarketWorkByDateAsync(int asmId, DateTime fjpDate, int monthNo, int yearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@FJP_DATE", fjpDate.Date, DbType.Date);
            parameters.Add("@MONTH_NO", monthNo);
            parameters.Add("@YEAR_NO", yearNo);

            return await connection.QueryFirstOrDefaultAsync(
                StoredProceduresName.SST2_GET_ASM_MARKET_WORK_BY_DATE,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<dynamic?> GetBmMarketWorkByDateAsync(int bmId, DateTime fjpDate, int monthNo, int yearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@BM_ID", bmId);
            parameters.Add("@FJP_DATE", fjpDate.Date, DbType.Date);
            parameters.Add("@MONTH_NO", monthNo);
            parameters.Add("@YEAR_NO", yearNo);

            return await connection.QueryFirstOrDefaultAsync(
                StoredProceduresName.SST2_GET_BM_MARKET_WORK_BY_DATE,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<SubmitFjpResult> SubmitFjpAsync(SubmitFjpRequest request)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RSM_ID", request.RsmId);
            parameters.Add("@BM_ID", request.BmId);
            parameters.Add("@ASM_ID", request.AsmId);
            parameters.Add("@SO_ID", request.SoId);
            parameters.Add("@ISR_ID", request.IsrId);
            parameters.Add("@MONTH_NO", request.MonthNo);
            parameters.Add("@YEAR_NO", request.YearNo);

            return await connection.QueryFirstAsync<SubmitFjpResult>(
                StoredProceduresName.SST2_SubmitFjp,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        // Implementation
        public async Task<SpResult> UnlockFjpAsync(UnlockFjpRequest request)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RSM_ID", request.RsmId);
            parameters.Add("@BM_ID", request.BmId);
            parameters.Add("@ASM_ID", request.AsmId);
            parameters.Add("@SO_ID", request.SoId);
            parameters.Add("@ISR_ID", request.IsrId);
            parameters.Add("@MONTH_NO", request.MonthNo);
            parameters.Add("@YEAR_NO", request.YearNo);

            return await connection.QueryFirstAsync<SpResult>(
                StoredProceduresName.SST2_UNLOCK_FJP,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<object> GetMiscExpenseAsync(int? rsmId, int? bmId, int? asmId, int? soId, int monthNo, int yearNo)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@RSM_ID", rsmId);
            parameters.Add("@BM_ID", bmId);
            parameters.Add("@ASM_ID", asmId);
            parameters.Add("@SO_ID", soId);
            parameters.Add("@MONTH_NO", monthNo);
            parameters.Add("@YEAR_NO", yearNo);

            using var multi = await connection.QueryMultipleAsync(
                StoredProceduresName.SST2_GetMiscExpense,
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var isSubmit = await multi.ReadFirstAsync<bool>();
            var rows = await multi.ReadAsync();

            return new { isSubmit, rows };
        }


        public async Task<IEnumerable<string>> GetMiscellaneousExpensesTypeAsync(string GroupCode)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@EMP_TYPE", string.IsNullOrWhiteSpace(GroupCode) ? null : GroupCode.Trim());

            return await connection.QueryAsync<string>(
                StoredProceduresName.SST2_GetExpenseTypes,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<SpResult> SaveMiscExpenseAsync(MiscellaneousEntryRequest request)
        {
            using var connection = new SqlConnection(_connectionString);
            var parameters = new DynamicParameters();
            parameters.Add("@ACTION", request.Action);
            parameters.Add("@RSM_ID", request.RsmId);
            parameters.Add("@BM_ID", request.BmId);
            parameters.Add("@ASM_ID", request.AsmId);
            parameters.Add("@SO_ID", request.SoId);
            parameters.Add("@MONTH_NO", request.MonthNo);
            parameters.Add("@YEAR_NO", request.YearNo);
            parameters.Add("@ACCT_TYPE", request.AcctType);
            parameters.Add("@ALLOW_AMT", request.AllowAmt);
            return await connection.QueryFirstAsync<SpResult>(
                StoredProceduresName.SST2_SaveMiscExpense,
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<TerReportResponse> GetTerReportAsync(TerReportRequest request)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@RSM_ID", request.RsmId, DbType.Int32);
            parameters.Add("@BM_ID", request.BmId, DbType.Int32);
            parameters.Add("@ASM_ID", request.AsmId, DbType.Int32);
            parameters.Add("@SO_ID", request.SoId, DbType.Int32);
            parameters.Add("@Month", request.Month, DbType.Int32);
            parameters.Add("@Year", request.Year, DbType.Int32);
            parameters.Add("@IsPassed", request.IsPassed, DbType.Boolean);

            await using var connection = new SqlConnection(_connectionString);

            using var multi = await connection.QueryMultipleAsync(
                "dbo.SST2_GET_TER_REPORT",
                parameters,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 180);

            var response = new TerReportResponse
            {
                Header = await multi.ReadFirstOrDefaultAsync<TerReportHeader>() ?? new TerReportHeader(),
                Days = (await multi.ReadAsync<TerReportDay>()).ToList(),
                Misc = await multi.ReadFirstOrDefaultAsync<TerReportMisc>() ?? new TerReportMisc()
            };

            response.Summary = BuildSummary(response, request.IsPassed);
            return response;
        }
        private static TerReportSummary BuildSummary(TerReportResponse report, bool isPassed)
        {
            var days = report.Days;
            var misc = report.Misc;

            bool IsOs(TerReportDay d) =>
                string.Equals(d.IsOutstation?.Trim(), "Y", StringComparison.OrdinalIgnoreCase);

            var summary = new TerReportSummary
            {
                OutstationDays = days.Count(IsOs),
                HqWorkingDays = days.Count(d => !IsOs(d)),
                LeaveDays = days.Count(d => !string.IsNullOrWhiteSpace(d.LeaveType)), // TODO: confirm with Crystal formula

                TotalOneWayDistance = days.Sum(d => d.OneWayDistance),
                TotalDistance = days.Sum(d => d.TotalDistance ?? 0),

                TotalAuto = days.Sum(d => d.FareAuto),
                TotalBus = days.Sum(d => d.FareBus),
                TotalTaxi = days.Sum(d => d.FareTaxi),
                TotalTrain = days.Sum(d => d.FareTrain),
                TotalAir = days.Sum(d => d.FareAir),

                TotalFare = isPassed ? days.Sum(d => d.ActualFare) : days.Sum(d => d.TotalFare),
                TotalDa = isPassed ? days.Sum(d => d.ActualDa) : days.Sum(d => d.DaAmount),
                TelephoneMisc = isPassed ? days.Sum(d => d.ActualTelephone) : report.Header.MonthlyMiscAllowance,

                RelocationAllowance = isPassed ? misc.ActRelocationAllowance : misc.RelocationAllowance,
                PrintingAllowance = isPassed ? misc.ActPrintingAllowance : misc.PrintingAllowance,
                ConveyanceAllowance = isPassed ? misc.ActConveyanceAllowance : misc.ConveyanceAllowance,
                IncentiveAllowance = isPassed ? misc.ActIncentiveAllowance : misc.IncentiveAllowance,
                MeetingCharges = isPassed ? misc.ActMeetingCharges : misc.MeetingCharges,
                SpecialAllowance = isPassed ? misc.ActSpecialAllowance : misc.SpecialAllowance
            };

            summary.FareCostPerKm = summary.TotalDistance > 0
                ? Math.Round(summary.TotalFare / summary.TotalDistance, 2)
                : 0;

            summary.TotalAmountClaimed =
                  summary.TotalFare
                + summary.TotalDa
                + summary.TelephoneMisc
                + summary.RelocationAllowance
                + summary.PrintingAllowance
                + summary.ConveyanceAllowance
                + summary.IncentiveAllowance
                + summary.MeetingCharges
                + summary.SpecialAllowance;

            return summary;
        }


    }


}


    

