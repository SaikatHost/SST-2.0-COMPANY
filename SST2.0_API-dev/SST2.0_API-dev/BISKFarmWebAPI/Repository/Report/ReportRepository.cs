using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response.Common;
using Dapper;
using Microsoft.Data.SqlClient;
using System.Data;

namespace BISKFarm.WebApi.Repository.Report
{
    public class ReportRepository
    {
        private readonly IConfiguration _configuration;

        public ReportRepository(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public dynamic getAllSkuReportMasterData(FilterSkuEntityModel skuEntityModel)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_DATA_SKU_WISE_DETAILS,
                skuEntityModel,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();
        }
        public dynamic getAllSkuReportMT(FilterSkuEntityModel skuEntityModel)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_DATA_SKU_WISE_DETAILS_MT_TEST,
                skuEntityModel,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();
        }


        public dynamic getAllReportMasterData(FilterMasterDataEntityModel data)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

                var result = connection.Query(
                    StoredProceduresName.DUMP_GET_ALL_MASTER_DATA,
                    data,
                    commandType: CommandType.StoredProcedure,
                    commandTimeout: 0
                );

            return result.ToList();
           
        }
        public dynamic getAllReportGenerationData(FilterUnbilledOutletsEntityModel data)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_DATA_UNBILLED_OUTLETS,
                data,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();

        }
        public dynamic getAllReportFocusSkuGenerationData(FilterFocusSkuOutletsEntityModel data)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_DATA_UNBILLED_UNBILLED_FOCUS_SKU_OUTLETS,
                data,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();

        }
        public dynamic getAllSfaUsageReportMasterData(FilterSfaUsageEntityModel data)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_DATA_SFA_USAGE_REPORT,
                data,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();

        }
        public dynamic getAllReportUnbilledOutletWiseGenerationData(FilterUnbilledOutletsWiseEntityModel data)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_DATA_UNBILLED_OUTLETS,
                data,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();

        }
        public dynamic getAllRdsOnboardingReportMasterData(FilterRdsOnboardingEntityModel data)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.BISK_DUMP_RDS_ONBOARDING_REPORT,
                data,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();

        }
        public dynamic getClosingStockSalseReport(ClosingStockSalesFilterModel skuEntityModel)
        {
            using var connection = new SqlConnection(
                _configuration.GetConnectionString("DefaultConnection"));

            var result = connection.Query(
                StoredProceduresName.DUMP_GET_CLOSING_STOCK_DETAILS,
                skuEntityModel,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 0
            );

            return result.ToList();
        }



    }
}
