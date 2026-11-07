using BISKFarm.Application.Service.Implementation.Score;
using BISKFarm.Application.Service.Interfaces.Score;
using BISKFarm.Application.Service.Interfaces.Subsidy;
using BISKFarm.Contracts.DTOs.Request.Subsidy;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Score;
using BISKFarm.Contracts.DTOs.Response.Subsidy;
using BISKFarm.WebApi.Controllers.Base;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;

namespace BISKFarm.WebApi.Controllers
{

    [Route("api/[controller]")]
    [ApiController]
    public class SubsidyManagementController : BaseController
    {
        private readonly ISubsidyService _iSubsidyService;

        public SubsidyManagementController(ISubsidyService iSubsidyService)
        {
            _iSubsidyService = iSubsidyService;
        }
        [HttpPost]
        [Route("getSubsidies")]
        [Authorize]
        public IActionResult GetSubsidies([FromBody] SubsidyRequest model)
        {

            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<SubsidyResponseModel> dataList = _iSubsidyService.GetSubsidies(model);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }


        [HttpPost]
        [Route("SaveData")]
        [Authorize]

        public IActionResult SaveData([FromBody] SubsidyResponseModel model)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {

                string? rel = _iSubsidyService.SaveData(model);


                result.LastCallData = rel;
                result.IsValid = (rel?.ToUpper() == "SUCESS");
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }

        [HttpPost]
        [Route("UpdateData")]
        [Authorize]
        public IActionResult UpdateData([FromBody] SubsidyResponseModel model)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string? rel = _iSubsidyService.SaveData(model);

                result.LastCallData = rel;
                result.IsValid = (rel?.ToUpper() == "SUCESS");
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }


        [HttpPost]
        [Route("getRTMData")]
        [Authorize]
        public IActionResult GetRtmData([FromBody] RtmRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                if (request.SO_ID == null || request.SO_ID == 0)
                {
                    request.SO_ID = Convert.ToInt32(request.USP_USER_IDN);
                }

                List<RtmResponse> dataList = _iSubsidyService.GetRtmData(request);
                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        [HttpPost]
        [Route("getSubsidyById")]
        public IActionResult GetSubsidyById([FromBody] SubsidyRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<SubsidyResponseModel> dataList = _iSubsidyService.GetSubsidies(request);
                var record = dataList?.FirstOrDefault(p => p.rdsBusinessProposalId == request.ID);

                if (record != null)
                {
                    result.LastCallData = record;
                    result.IsValid = true;
                }
                else
                {
                    result.IsValid = false;
                    result.ErrorMsg = "Record not found";
                }
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        [HttpPost]
        [Route("ApproveRejectData")]
        [Authorize]
        public IActionResult ApproveRejectData([FromBody] ApproveRejectRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string? responseMessage = _iSubsidyService.ProcessApproveReject(request);

                result.LastCallData = responseMessage;
                result.IsValid = !string.IsNullOrWhiteSpace(responseMessage) &&
                         (responseMessage.Contains("SUCCESS", StringComparison.OrdinalIgnoreCase) ||
                          responseMessage.Contains("OK", StringComparison.OrdinalIgnoreCase));
                if (!result.IsValid)
                {
                    result.ErrorMsg = responseMessage;
                }
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }


        [HttpPost]
        [Route("getRdsDropdownList")]
        [Authorize]
        public IActionResult GetRdsDropdownList([FromBody] SubsidyRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string? soId = request.SO_ID ?? request.USER_CODE ?? "";
                int rdsId = request.RDS_ID;

                List<RdsDropdownResponse> dataList = _iSubsidyService.GetRdsDropdownList(soId, rdsId);

                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }



        [HttpPost]
        [Route("getRdsDetails")]
        [Authorize]
        public IActionResult GetRdsDetails([FromBody] SubsidyRequest request)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                string? soId = request.SO_ID ?? request.USER_CODE ?? "";
                int rdsId = request.RDS_ID;

                List<RdsDetailsDto> dataList = _iSubsidyService.GetRdsDetails(soId, rdsId);

                result.LastCallData = dataList;
                result.IsValid = true;
            }
            catch (Exception ex)
            {
                result.IsValid = false;
                result.ErrorMsg = ex.Message;
            }
            return Ok(result);
        }

    }
}
