using BISKFarm.Application.Service.Interfaces.Subsidy;
using BISKFarm.Contracts.DTOs.Request.Subsidy;
using BISKFarm.Contracts.DTOs.Response.Subsidy;
using BISKFarm.Domain.Interfaces.Repositories.Subsidey;
using System;
using System.Collections.Generic;

namespace BISKFarm.Application.Service.Implementation.Subsidy
{
    public class SubsidyService : ISubsidyService
    {
        private readonly ISubsidyRepository _iSubsidyRepository;

        public SubsidyService(ISubsidyRepository iSubsidyRepository)
        {
            _iSubsidyRepository = iSubsidyRepository;
        }

        public List<SubsidyResponseModel> GetSubsidies(SubsidyRequest model)
        {
            return _iSubsidyRepository.GetSubsidies(model);
        }

        

        public string? SaveData(SubsidyResponseModel business)
        {
            return _iSubsidyRepository.SaveData(business);
        }

        public List<RtmResponse> GetRtmData(RtmRequest request)
        {
            return _iSubsidyRepository.GetRtmData(request);
        }

        public string? ProcessApproveReject(ApproveRejectRequest request)
        {
            try
            {
                string? dbResult = _iSubsidyRepository.ApproveRejectData(request);

                return dbResult;
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }


        public List<RdsDropdownResponse> GetRdsDropdownList(string? soId, int rdsId)
        {
            return _iSubsidyRepository.GetRdsDropdownList(soId, rdsId);
        }

        public List<RdsDetailsDto> GetRdsDetails(string? soId, int rdsId)
        {
            return _iSubsidyRepository.GetRdsDetails(soId, rdsId);
        }

    }
}