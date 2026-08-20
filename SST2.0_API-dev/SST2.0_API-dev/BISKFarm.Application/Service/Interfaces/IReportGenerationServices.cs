using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response.Common;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces
{
    public interface IReportGenerationServices
    {
        List<DropDownReturnBase> getAllReportFilterDropdownData(SPFilterEntityModelBase data);
        List<UnbilledDumpDataResponseEntity> getAllReportGenerationData(FilterUnbilledOutletsEntityModel data);
        List<UnbilledDumpDataOutletWiseResponseEntity> getAllReportUnbilledOutletWiseGenerationData(FilterUnbilledOutletsWiseEntityModel data);
        List<FocusSkuOutletDumpDataResponseEntity> getAllReportFocusSkuGenerationData(FilterFocusSkuOutletsEntityModel data);
        List<MasterDumpDataResponseEntity> getAllReportMasterData(FilterMasterDataEntityModel data);
        //List<SkuDumpDataResponseEntity> getAllSkuReportMasterData(FilterSkuEntityModel data);
        List<SkuDumpDataResponseEntity> getAllSkuReportMasterData(FilterSkuEntityModel data);
        List<SfaUsageDumpDataResponseEntity> getAllSfaUsageReportMasterData(FilterSfaUsageEntityModel data);
        List<RdsOnboardingDataResponseEntity> getAllRdsOnboardingReportMasterData(FilterRdsOnboardingEntityModel data);


    }
}
