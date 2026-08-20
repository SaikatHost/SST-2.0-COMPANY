using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.Common;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Domain.Interfaces.Repositories;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Implementation
{
    public class ReportGenerationServices : IReportGenerationServices
    {
        private readonly IReportGenerationRepository _reportGenerationRepository;
        /// <summary>
        /// 
        /// </summary>
        /// <param name="reportGenerationRepository"></param>
        public ReportGenerationServices(IReportGenerationRepository reportGenerationRepository)
        {
            _reportGenerationRepository = reportGenerationRepository;
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="data"></param>
        /// <returns></returns>
        public List<DropDownReturnBase> getAllReportFilterDropdownData(SPFilterEntityModelBase data)
        {
            return _reportGenerationRepository.getAllReportFilterDropdownData(data);
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="data"></param>
        /// <returns></returns>
        public List<UnbilledDumpDataResponseEntity> getAllReportGenerationData(FilterUnbilledOutletsEntityModel data)
        {
            return _reportGenerationRepository.getAllReportGenerationData(data);
        }
        public List<FocusSkuOutletDumpDataResponseEntity> getAllReportFocusSkuGenerationData(FilterFocusSkuOutletsEntityModel data)
        {
            return _reportGenerationRepository.getAllReportFocusSkuGenerationData(data);
        }
        public List<MasterDumpDataResponseEntity> getAllReportMasterData(FilterMasterDataEntityModel data)
        {
            return _reportGenerationRepository.getAllReportMasterData(data);
        }
        public List<SkuDumpDataResponseEntity> getAllSkuReportMasterData(FilterSkuEntityModel data)
        {
            return _reportGenerationRepository.getAllSkuReportMasterData(data);
        }
        public List<SfaUsageDumpDataResponseEntity> getAllSfaUsageReportMasterData(FilterSfaUsageEntityModel data)
        {
            return _reportGenerationRepository.getAllSfaUsageReportMasterData(data);
        }

        public List<UnbilledDumpDataOutletWiseResponseEntity> getAllReportUnbilledOutletWiseGenerationData(FilterUnbilledOutletsWiseEntityModel data)
        {
            return _reportGenerationRepository.getAllReportUnbilledOutletWiseGenerationData(data);
        }

        public List<RdsOnboardingDataResponseEntity> getAllRdsOnboardingReportMasterData(FilterRdsOnboardingEntityModel data)
        {
            return _reportGenerationRepository.getAllRdsOnboardingReportMasterData(data);
        }
    }
}
