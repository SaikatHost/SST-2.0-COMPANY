using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Common;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Interfaces.DataAccess;
using BISKFarm.Domain.Interfaces.Repositories;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class ReportGenerationRepository : IReportGenerationRepository
    {
        private readonly IStoredProcedureExecutor _spExecutor;

        public ReportGenerationRepository(IStoredProcedureExecutor spExecutor)
        {
            _spExecutor = spExecutor;
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="data"></param>
        /// <returns></returns>
        public List<DropDownReturnBase> getAllReportFilterDropdownData(SPFilterEntityModelBase data)
        {
            var proceName = (data.SearchTextParam1=="ITEM_BRAND") ? "app_getItemBrandFilterDropdownData" : StoredProceduresName.app_getReportFilterDropdownData;
            if (data.SearchTextParam1=="ITEM_BRAND")
            {
                var brandObj = new { Brand_Type = data.SearchTextParam2 };
                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<DropDownReturnBase, SPOutputParamsEntity>(
                   proceName, brandObj);

                //var brandObj = new { Brand_Type = data.SearchTextParam2, USP_USER_IDN=data.USP_USER_IDN, USP_USER_GROUP_CODE= data.usp };
                //var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<DropDownReturnBase, SPOutputParamsEntity>(
                //   proceName, brandObj);

                return list;

            }
            else
            {
                var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<DropDownReturnBase, SPOutputParamsEntity>(
                proceName, data);
                return list;
            }
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="data"></param>
        /// <returns></returns>
        public List<UnbilledDumpDataResponseEntity> getAllReportGenerationData(FilterUnbilledOutletsEntityModel data)
        {

            
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<UnbilledDumpDataResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.DUMP_DATA_UNBILLED_OUTLETS, data, false);
            return list;
        }
        public List<SkuDumpDataResponseEntity> getAllSkuReportMasterData(FilterSkuEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SkuDumpDataResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.DUMP_DATA_SKU_WISE_DETAILS, data, false);
            return list;
        }
        public List<FocusSkuOutletDumpDataResponseEntity> getAllReportFocusSkuGenerationData(FilterFocusSkuOutletsEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<FocusSkuOutletDumpDataResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.DUMP_DATA_UNBILLED_UNBILLED_FOCUS_SKU_OUTLETS, data, false);
            return list;
        }
        public List<MasterDumpDataResponseEntity> getAllReportMasterData(FilterMasterDataEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<MasterDumpDataResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.DUMP_GET_ALL_MASTER_DATA, data, false);
            return list;
        }

        public List<SfaUsageDumpDataResponseEntity> getAllSfaUsageReportMasterData(FilterSfaUsageEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<SfaUsageDumpDataResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.DUMP_DATA_SFA_USAGE_REPORT, data, false);
            return list;
        }

        public List<UnbilledDumpDataOutletWiseResponseEntity> getAllReportUnbilledOutletWiseGenerationData(FilterUnbilledOutletsWiseEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<UnbilledDumpDataOutletWiseResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.DUMP_DATA_UNBILLED_OUTLETS, data, false);
            return list;
        }

        public List<RdsOnboardingDataResponseEntity> getAllRdsOnboardingReportMasterData(FilterRdsOnboardingEntityModel data)
        {
            var (list, outputParams) = _spExecutor.ExecuteStoredProcedure<RdsOnboardingDataResponseEntity, SPOutputParamsEntity>(
            StoredProceduresName.BISK_DUMP_RDS_ONBOARDING_REPORT, data, false);
            return list;
        }
    }
}
