using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Contracts.DTOs.Request.Subsidy;
using BISKFarm.Domain.Interfaces.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers.DSOnboarding
{
    [Route("api/[controller]")]
    [ApiController]
    public class DSOnboardingController : ControllerBase
    {
        private readonly IDSOnboardingRepository _service;
        private readonly IFileStorageService _fileStorageService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<DSOnboardingController> _logger;
        public DSOnboardingController(IDSOnboardingRepository service, IFileStorageService fileStorageService, IConfiguration configuration, ILogger<DSOnboardingController> logger)
        {
            _service = service;
            _fileStorageService = fileStorageService;
            _configuration = configuration;
            _logger = logger;
        }

        [HttpGet("get-existing-dS-List")]
        //[Authorize]
        public async Task<IActionResult> GetExistingDSList([FromQuery] int DS_ID)
        {
            var result = await _service.GetExistingDSList(DS_ID);
            return Ok(result);
        }
        [HttpGet("get-town-List-by-rds")]
        [Authorize]
        public async Task<IActionResult> GetTownListByRDS([FromQuery] string zoneState,[FromQuery] int rdsID)
        {
            var result = await _service.GetTownListByRDS(zoneState,rdsID);
            return Ok(result);
        }

        [HttpPost("save-information-ds")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> SaveDS(
        [FromForm] SaveDSRequest request)
        {
            try
            {
                // -----------------------------
                // Validation
                // -----------------------------

                if (request.RDSId <= 0)
                    return BadRequest(new
                    {
                        success = false,
                        message = "RDS is required."
                    });

                if (string.IsNullOrWhiteSpace(request.DSName))
                    return BadRequest(new
                    {
                        success = false,
                        message = "DS Name is required."
                    });

                if (string.IsNullOrWhiteSpace(request.MobileNo))
                    return BadRequest(new
                    {
                        success = false,
                        message = "Mobile number is required."
                    });

                if (request.DSSalary <= 0)
                    return BadRequest(new
                    {
                        success = false,
                        message = "DS Salary is required."
                    });

                if (request.IsReplaceDS &&
                    request.OldDSCode <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Old DS must be selected."
                    });
                }


                // -----------------------------
                // Get storage paths
                // -----------------------------

                string panPath = 
                    _configuration["DocumentStorage:DSPANPath"]!;

                string bankPath = 
                   _configuration["DocumentStorage:DSBankDocumentPath"]!;

                string photoPath = 
                    _configuration["DocumentStorage:DSPhotoPath"]!;


                // -----------------------------
                // Save files
                // -----------------------------

                string? panFileName =
                    await _fileStorageService.SaveFileAsync(
                        request.PANFile,
                        panPath);

                string? bankFileName =
                    await _fileStorageService.SaveFileAsync(
                        request.BankDocument,
                        bankPath);

                string? dsPhotoFileName =
                    await _fileStorageService.SaveFileAsync(
                        request.DSPhoto,
                        photoPath);


                var result = await _service.SaveDSAsync(
                    request,
                    panFileName ?? "",
                    bankFileName ?? "",
                    dsPhotoFileName ?? "");


                if (!result.Success)
                {
                    return BadRequest(result);
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        success = false,
                        message = ex.Message
                    });
            }
        }


        [HttpGet("get-ds-unapprove-by-id")]
        [Authorize]
        public async Task<IActionResult> GetDSUnapproveInfoById([FromQuery]int  ?RDS_ID, [FromQuery]int DS_ID, [FromQuery]string ACTION)
        {
            var result = await _service.GetDSUnapproveInfoById(RDS_ID, DS_ID,ACTION);
            return Ok(result);
        }
       

        [HttpPost("insert-update-route-dS")]
        public async Task<IActionResult> InsertUpdateRouteDS(
           [FromBody] RouteUpdateRequest request)
          {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "Invalid request."
                    });
                }

                if (request.RdsId <= 0)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "RDS ID is required."
                    });
                }

                if (request.SoId <= 0)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "SO ID is required."
                    });
                }

                if (request.Routes == null || request.Routes.Count == 0)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "Route data is required."
                    });
                }

                var result = await _service.Insert_Update_Route_DS(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        Success = false,
                        Message = ex.Message
                    });
            }
        }
        //New
        [HttpPost("insert-update-route-one-dS")]
        public async Task<IActionResult> InsertUpdateRouteOneDS(
           [FromBody] RouteUpdateRequest request)
        {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "Invalid request."
                    });
                }

                if (request.RdsId <= 0)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "RDS ID is required."
                    });
                }

                if (request.SoId <= 0)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "SO ID is required."
                    });
                }

                if (request.Routes == null || request.Routes.Count == 0)
                {
                    return BadRequest(new
                    {
                        Success = false,
                        Message = "Route data is required."
                    });
                }

                var result = await _service.Insert_Update_Route_One_DS(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        Success = false,
                        Message = ex.Message
                    });
            }
        }



        [HttpGet("check-ds-permission-list")]
        public async Task<IActionResult> CheckSubmitPermission(
                [FromQuery] int rdsId,
                [FromQuery] int dsId)
        {
            try
            {
                if (rdsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "RDS ID is required."
                    });
                }

                if (dsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DS ID is required."
                    });
                }

                var result = await _service
                    .CheckDSPermisonList(rdsId, dsId);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        success = false,
                        message = ex.Message
                    });
            }
        }

        //GetDSRouteVisitPlanUnapprove
        [HttpGet("get-ds-route-visit-plan-unapprove")]
        public async Task<IActionResult> GetDSRouteVisitPlan(
               [FromQuery] int rdsId,
               [FromQuery] int dsId)
        {
            try
            {
                if (rdsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "RDS ID is required."
                    });
                }

                if (dsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DS ID is required."
                    });
                }

                var result = await _service
                    .GetDSRouteVisitPlanUnapprove(rdsId, dsId);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        success = false,
                        message = ex.Message
                    });
            }
        }


        [HttpPost("save-ds-route-visit-plan")]
        public async Task<IActionResult> SaveDSRouteVisitPlan(
           [FromBody] SaveRouteVisitPlanRequest request)
        {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Invalid request."
                    });
                }

                if (request.RdsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "RDS ID is required."
                    });
                }

                if (request.DsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DS ID is required."
                    });
                }

                if (request.VisitPlan == null ||
                    request.VisitPlan.Count == 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Visit plan is required."
                    });
                }

                var result = await _service
                    .SaveDSRouteVisitPlanAsync(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        success = false,
                        message = ex.Message
                    });
            }
        }


        [HttpGet("ds-draft-list")]
        public async Task<IActionResult> GetDSDraftList(
         [FromQuery] int asmId)
        {
            try
            {
                if (asmId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "ASM ID is required."
                    });
                }

                var result = await _service
                    .GetDSDraftListAsync(asmId);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        success = false,
                        message = ex.Message
                    });
            }
        }
        //FinalDSOnboardingSubmit

        [HttpPost("final-ds-onboarding-submit")]
        public async Task<IActionResult> FinalDsOnboardingSubmit(
         [FromQuery] int rdsId, [FromQuery] int dsId, [FromQuery] int USP_USER_IDN, [FromQuery] string USP_GROUP_CODE)
        {
            try
            {
                if (rdsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "RDS ID is required."
                    });
                }

                if (dsId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DS ID is required."
                    });
                }
                var result = await _service
                    .FinalDSOnboardingSubmit(rdsId,dsId, USP_USER_IDN, USP_GROUP_CODE);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(
                    StatusCodes.Status500InternalServerError,
                    new
                    {
                        success = false,
                        message = ex.Message
                    });
            }
        }

        [HttpGet("get-ds-permisions-list")]
        public async Task<IActionResult> GetDSPermissionsList([FromQuery] int RDS_ID,[FromQuery]int? DS_ID,[FromQuery] string USP_USER_IDN)
        {
            var result = await _service.GetDSPermissionsList( RDS_ID, DS_ID, USP_USER_IDN);
            return Ok(result);
        }

        [HttpGet("get-tagged-route-list")]
        public async Task<IActionResult> GetTaggedRouteList([FromQuery] int RDS_ID, [FromQuery] int routeId, [FromQuery] int dsId)
        {
            var result = await _service.GetTaggedRouteList(RDS_ID,routeId,dsId);
            return Ok(result);
        }
        [HttpGet("get-untagged-route-list")]
        public async Task<IActionResult> GetUntaggedRouteList([FromQuery] int RDS_ID)
        {
            var result = await _service.GetUntaggedRouteList(RDS_ID);
            return Ok(result);
        }


        [HttpGet("get-ds-route-by-asm")]
        //[Authorize]
        public async Task<IActionResult> GetRouteListByAsm([FromQuery] int asId,[FromQuery] int? rdsId, [FromQuery] int? dsId)
        {
            var result = await _service.GetRouteListByAsm(asId, rdsId, dsId);
            return Ok(result);
        }


        [HttpGet("get-ds-previous-history")]
        [Authorize]
        public async Task<IActionResult> GetDSPreviousHistory( [FromQuery] int rdsId, [FromQuery] int dsId)
        {
            var result = await _service.GetDSPreviousHistory(rdsId, dsId);
            return Ok(result);
        }

        [HttpGet("get-ds-usp-approval-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSUspApprovalList([FromQuery] string type, [FromQuery] int? asm_id, [FromQuery] int? so_id, [FromQuery] int? rds_id)
        {
            var result = await _service.GetDSUspApprovalList(type,asm_id,so_id,rds_id);
            return Ok(result);
        }
        [HttpGet("get-ds-usp-route-approval-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSUspRouteApprovalList([FromQuery] string type, [FromQuery] int? asm_id, [FromQuery] int? so_id, [FromQuery] int? rds_id)
        {
            var result = await _service.GetDSUspRouteApprovalList(type, asm_id, so_id, rds_id);
            return Ok(result);
        }
        [HttpGet("get-ds-usp-route-visit-approval-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSUspRouteVisitApprovalList([FromQuery] string type, [FromQuery] int? asm_id, [FromQuery] int? so_id, [FromQuery] int? rds_id)
        {
            var result = await _service.GetDSUspRouteVisitApprovalList(type, asm_id, so_id, rds_id);
            return Ok(result);
        }
        /// </summary>
        [HttpPost("ds-mis-approve-reject")]
        [Authorize]
        public async Task<IActionResult> DSMISApproveReject([FromBody] DSApproveRejectRequest request)
        {
            // ---------- Validation ----------
            if (request == null)
                return BadRequest(new { status = false, message = "Request body is required." });

            if (request.Action != 1 && request.Action != 2)
                return BadRequest(new { status = false, message = "Action must be 1 (Approve) or 2 (Reject)." });

            if (string.IsNullOrWhiteSpace(request.UspUserId))
                return BadRequest(new { status = false, message = "UspUserId is required." });

            if (request.Keys == null || request.Keys.Count == 0)
                return BadRequest(new { status = false, message = "Please select at least one row." });

            foreach (var k in request.Keys)
            {
                if (k.DataType > 2)
                    return BadRequest(new { status = false, message = "DataType must be 0 (DS), 1 (Route) or 2 (Route Visit)." });

                if (k.RdsId <= 0)
                    return BadRequest(new { status = false, message = "RdsId is required." });

                if (k.DataType == 1 && string.IsNullOrWhiteSpace(k.RouteCode))
                    return BadRequest(new { status = false, message = "RouteCode is required for Route." });

                if (k.DataType != 1 && (k.KeyId == null || k.KeyId <= 0))
                    return BadRequest(new { status = false, message = "KeyId (DS ID) is required for DS / Route Visit." });
            }

            // ---------- Save + Mail ----------
            try
            {
                var message = await _service.DSMISApproveRejectAsync(
                    request.Action,
                    request.UspUserId,
                    request.UspGroupCode,
                    request.Remarks,
                    request.Keys);

                return Ok(new { status = true, message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = false, message = "Error occurred, data not saved." });
            }
        }



        [HttpGet("get-ds-usp-approval-MDM-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSUspApprovalMDMList([FromQuery] string type, [FromQuery] int? asm_id, [FromQuery] int? so_id, [FromQuery] int? rds_id)
        {
            var result = await _service.GetDSUspApprovalMDMList(type, asm_id, so_id, rds_id);
            return Ok(result);
        }
        [HttpGet("get-ds-usp-route-approval-MDM-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSUspRouteApprovalMDMList([FromQuery] string type, [FromQuery] int? asm_id, [FromQuery] int? so_id, [FromQuery] int? rds_id)
        {
            var result = await _service.GetDSUspRouteApprovalMDMList(type, asm_id, so_id, rds_id);
            return Ok(result);
        }
        [HttpGet("get-ds-usp-route-visit-approval-MDM-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSUspRouteVisitApprovalMDMList([FromQuery] string type, [FromQuery] int? asm_id, [FromQuery] int? so_id, [FromQuery] int? rds_id)
        {
            var result = await _service.GetDSUspRouteVisitApprovalMDMList(type, asm_id, so_id, rds_id);
            return Ok(result);
        }


        /// </summary>
        [HttpPost("ds-mdm-approve")]
        [Authorize]
        public async Task<IActionResult> DSMDMApproveAsync([FromBody] MDMApproveRejectRequest request)
        {
            // ---------- Validation ----------
            if (request == null)
                return BadRequest(new { status = false, message = "Request body is required." });

            if (request.DataType != 0 && request.DataType != 1 && request.DataType != 2)
                return BadRequest(new { status = false, message = "DataType must be 0 (DS), 1 (Route) or 2 (Route Visit)." });

            if (string.IsNullOrWhiteSpace(request.UspUserId))
                return BadRequest(new { status = false, message = "UspUserId is required." });

            if (request.Keys == null || request.Keys.Count == 0)
                return BadRequest(new { status = false, message = "Please select at least one row." });

            if (request.Action != 1 && request.Action != 2)
                return BadRequest(new { status = false, message = "Action must be 1 (Approve) or 2 (Reject)." });

            foreach (var k in request.Keys)
            {
                if (k.DataType > 2)
                    return BadRequest(new { status = false, message = "DataType must be 0 (DS), 1 (Route) or 2 (Route Visit)." });

                if (k.DataType != request.DataType)
                    return BadRequest(new { status = false, message = "All selected rows must match the request DataType." });

                if (k.RdsId <= 0)
                    return BadRequest(new { status = false, message = "RdsId is required." });

                if (k.DataType == 1 && string.IsNullOrWhiteSpace(k.RouteCode))
                    return BadRequest(new { status = false, message = "RouteCode is required for Route." });

                if (k.DataType != 1 && (k.KeyId == null || k.KeyId <= 0))
                    return BadRequest(new { status = false, message = "KeyId (DS ID) is required for DS / Route Visit." });

                k.RouteCode = k.RouteCode?.Trim();
            }

            // ---------- Save + Mail ----------
            try
            {
                var message = await _service.DSMDMApproveAsync(
                    request.Action,
                    request.DataType,
                    request.UspUserId.Trim(),
                    request.Remarks,
                    request.Keys);

                return Ok(new { status = true, message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "DSMDMApprove failed. DataType: {DataType}, UspUserId: {UspUserId}, KeyCount: {KeyCount}", request.DataType, request.UspUserId, request.Keys.Count);
                return StatusCode(500, new { status = false, message = "Error occurred, data not saved." });
            }
        }


        [HttpGet("get-asm-ds-route-status-report")]
        //[Authorize]
        public async Task<IActionResult> GetDSAsmRouteStatusReportAsync([FromQuery] int ASM_ID)
        {
            var result = await _service.GetDSAsmRouteStatusReportAsync(ASM_ID);
            return Ok(result);
        }

    }



}
