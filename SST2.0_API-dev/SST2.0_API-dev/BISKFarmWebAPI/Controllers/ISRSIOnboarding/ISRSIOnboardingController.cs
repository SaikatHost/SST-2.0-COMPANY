using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.ISR_SIOnboarding;
using BISKFarm.Domain.Interfaces.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers.ISRSIOnboarding
{
    [Route("api/[controller]")]
    [ApiController]
    public class ISRSIOnboardingController : ControllerBase
    {
        private readonly IISRSIOnboardingRepository _service;
        private readonly IFileStorageService _fileStorageService;
        private readonly IConfiguration _configuration;
        public ISRSIOnboardingController(IISRSIOnboardingRepository service, IFileStorageService fileStorageService, IConfiguration configuration)
        {
            _service = service;
            _fileStorageService = fileStorageService;
            _configuration = configuration;
        }


        [HttpGet("get-town-List-by-asm")]
        //[Authorize]
        public async Task<IActionResult> GetTownByASM( [FromQuery] int asmID)
        {
            var result = await _service.GetTownByASMAsync(asmID);
            return Ok(result);
        }


        [HttpGet("get-town-type-channel")]
        public async Task<IActionResult> GetTownType([FromQuery] string channel)
        {
            var result = await _service.GetTownTypeAsync(channel);
            return Ok(result);
        }

        [HttpPost("save-information-isr-si")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> SaveISRSi(
                [FromForm] SaveISRSiRequest request)
        {
            try
            {
                // -----------------------------
                // Validation
                // -----------------------------

                if (string.IsNullOrWhiteSpace(request.DESIG_CODE))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Designation is required."
                    });
                }

                if (request.DESIG_CODE != "ISR" &&
                    request.DESIG_CODE != "SI")
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Designation must be ISR or SI."
                    });
                }

                if (string.IsNullOrWhiteSpace(request.EMP_NAME))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Name is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(request.MOBILE_NO))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Mobile number is required."
                    });
                }

                

                if (request.ASM_ID <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "ASM is required."
                    });
                }

            

                string panPath =
                    _configuration["DocumentStorage:ISR_SIPANPath"]!;

                string documentPath =
                    _configuration["DocumentStorage:ISR_SIBankDocumentPath"]!;

                string imagePath =
                    _configuration["DocumentStorage:ISR_SIPhotoPath"]!;

                string salaryDocumentPath =
                    _configuration["DocumentStorage:ISR_SISalaryDocumentPath"]!;


                // -----------------------------
                // Save files
                //
                // If no new file is selected,
                // send empty string.
                //
                // SP will keep previous value.
                // -----------------------------

                string? panFileName = null;

                if (request.PANFile != null)
                {
                    panFileName =
                        await _fileStorageService.SaveFileAsync(
                            request.PANFile,
                            panPath);
                }


                string? documentFileName = null;

                if (request.DocumentFile != null)
                {
                    documentFileName =
                        await _fileStorageService.SaveFileAsync(
                            request.DocumentFile,
                            documentPath);
                }


                string? imageFileName = null;

                if (request.ImageFile != null)
                {
                    imageFileName =
                        await _fileStorageService.SaveFileAsync(
                            request.ImageFile,
                            imagePath);
                }


                string? salaryDocumentFileName = null;

                if (request.SalaryDocumentFile != null)
                {
                    salaryDocumentFileName =
                        await _fileStorageService.SaveFileAsync(
                            request.SalaryDocumentFile,
                            salaryDocumentPath);
                }


                // -----------------------------
                // Save ISR / SI
                // -----------------------------

                var result = await _service.SaveISRSiAsync(
                    request,
                    panFileName ?? "",
                    documentFileName ?? "",
                    imageFileName ?? "",
                    salaryDocumentFileName ?? "");


                // -----------------------------
                // Database result
                // -----------------------------

                if (result.Result == 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = result.Message
                    });
                }


                return Ok(new
                {
                    success = true,
                    message = result.Message,
                    id = result.ID,
                    desigCode = result.DESIG_CODE
                });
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

        
        [HttpGet("get-isr-si-info")]
        public async Task<IActionResult> GetTownType([FromQuery] string desigCode, [FromQuery] int isrSiId, [FromQuery] int asmId)
        {
            var result = await _service.GetIsrSiListInfo(desigCode,isrSiId, asmId);
            return Ok(result);
        }

        [HttpGet("get-super-rds-by-soId")]
        public async Task<IActionResult> GetSuperByAsm( [FromQuery] int soId, [FromQuery] string action)
        {
            var result = await _service.GetSuperByAsmId(soId, action);
            return Ok(result);
        }

        [HttpPost("route-list-by-super-ids")]
        public async Task<IActionResult> GetRouteListBySuperIds(
           [FromBody] string superIdsJson)
        {
            if (string.IsNullOrWhiteSpace(superIdsJson))
            {
                return BadRequest("SUPER_IDS is required.");
            }

            var result = await _service.GetRouteListBySuperIdsAsync(superIdsJson);

            return Ok(result);
        }
        [HttpGet("get-rds-sub-list")]
        public async Task<IActionResult> GetRdsSubListSuper(
           [FromQuery] long superID)
        {
            var result = await _service.GetRdsSubListSuperAsy(superID);

            return Ok(result);
        }
        [HttpGet("get-isr-si-by-asm")]
        public async Task<IActionResult> GetIsrSiByAsm([FromQuery] int asmId, [FromQuery] string action)
        {
            var result = await _service.GetIsrSiByAsmAsy(asmId, action);
            return Ok(result);
        }

        [HttpGet("get-isr-si-draft-list-by-asm")]
        public async Task<IActionResult> GetIsrSiDraftListByAsm([FromQuery] int asmId)
        {
            var result = await _service.GetIsrSiDraftListByAsmAsy(asmId);
            return Ok(result);
        }

        [HttpPost("save-route-mast-unapprove")]
        public async Task<IActionResult> SaveRouteMastUnapprove(
              [FromBody] SaveRouteMastUnapproveRequest request)
        {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "Request data is required."
                    });
                }

                if (request.IS_ISR_SI != "ISR" &&
                    request.IS_ISR_SI != "SI")
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "IS_ISR_SI must be ISR or SI."
                    });
                }

                if (request.Routes == null ||
                    request.Routes.Count == 0)
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "Route data is required."
                    });
                }

                var result =
                    await _service.SaveRouteMastUnapproveAsync(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Result = 0,
                    Message = ex.Message
                });
            }
        }

        [HttpPost("send-route-request")]
        public async Task<IActionResult> SendRouteRequest(
              [FromBody] SendRouteRequestRequest request)
        {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "Request data is required."
                    });
                }

                if (request.IS_ISR_SI != "ISR" &&
                    request.IS_ISR_SI != "SI")
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "IS_ISR_SI must be ISR or SI."
                    });
                }

                if (request.Routes == null ||
                    request.Routes.Count == 0)
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "Route data is required."
                    });
                }

                var result =
                    await _service.SendRouteRequestAsync(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Result = 0,
                    Message = ex.Message
                });
            }
        }




        [HttpPost("save-one-route-mast-unapprove")]
        public async Task<IActionResult> SaveOneRouteMastUnapprove(
              [FromBody] SaveRouteMastUnapproveRequest request)
        {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "Request data is required."
                    });
                }

                if (request.IS_ISR_SI != "ISR" &&
                    request.IS_ISR_SI != "SI")
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "IS_ISR_SI must be ISR or SI."
                    });
                }

                if (request.Routes == null ||
                    request.Routes.Count == 0)
                {
                    return BadRequest(new
                    {
                        Result = 0,
                        Message = "Route data is required."
                    });
                }

                var result =
                    await _service.SaveOneRouteMastUnapproveAsync(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Result = 0,
                    Message = ex.Message
                });
            }
        }



        [HttpGet("get-route-list-by-isr-si")]
        public async Task<IActionResult> GetRouteListByIsrSi([FromQuery]int ISR_SI_ID, [FromQuery]string DESIG_CODE)
        {
            var result = await _service.GetRouteListByIsrSi(ISR_SI_ID, DESIG_CODE);
            return Ok(result);
        }

        [HttpPost("save-isr-si-route-visit-plan")]
        public async Task<IActionResult> SaveISRSiRouteVisitPlan(
             [FromBody] SaveISRSiRouteVisitPlanRequest request)
        {
            try
            {
                var result = await _service.SaveISRSiRouteVisitPlanAsync(request);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    Result = 0,
                    Message = ex.Message
                });
            }
        }

        [HttpGet("get-isr-si-route-visit-plan")]
        public async Task<IActionResult> GetIsrSiRouteVisitPlan([FromQuery] int ISR_SI_ID, [FromQuery] string DESIG_CODE)
        {
            var result = await _service.GetIsrSiRouteVisitPlan(ISR_SI_ID, DESIG_CODE);
            return Ok(result);
        }
        [HttpGet("get-isr-si-by-asm-mast")]
        public async Task<IActionResult> GetIsrSiByAsmMast([FromQuery] int asmId, [FromQuery] string action)
        {
            var result = await _service.GetIsrSiByAsmAsyMast(asmId, action);
            return Ok(result);
        }

        [HttpGet("get-isr-si-allow-edit-list")]
        public async Task<IActionResult> GetIsrSiAllowEditList([FromQuery] int ASM_ID, [FromQuery] string DESIG_CODE)
        {
            var result = await _service.GetIsrSiAllowEditList(ASM_ID, DESIG_CODE);
            return Ok(result);
        }

        [HttpGet("get-isr-si-permisions-list")]
        public async Task<IActionResult> GetIsrSiAllowEditList([FromQuery] string DESIG_CODE,[FromQuery] int ASM_ID,[FromQuery] int? ISR_SI_ID)
        {
            var result = await _service.GetIsrSipermisionsList(DESIG_CODE,ASM_ID,ISR_SI_ID);
            return Ok(result);
        }
        [HttpPost("submit-isr-si-approval")]
        public async Task<IActionResult> SubmitApproval(
        [FromBody] SubmitApprovalRequest request)
        {
            try
            {
                if (request == null)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Request data is required."
                    });
                }

                if (request.ASM_ID <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "ASM_ID is required."
                    });
                }

                if (request.ISR_SI_ID <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "ISR_SI_ID is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(request.DESIG_CODE))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DESIG_CODE is required."
                    });
                }

                request.DESIG_CODE =
                    request.DESIG_CODE.Trim().ToUpper();

                if (request.DESIG_CODE != "ISR" &&
                    request.DESIG_CODE != "SI")
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DESIG_CODE must be ISR or SI."
                    });
                }


                var result =
                    await _service.SubmitApprovalAsync(request);


                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }


        [HttpGet("get-isr-si-onboard-list")]
        //[Authorize]
        public async Task<IActionResult> GetIsrSiOnboardListByAsm([FromQuery] int ASM_ID)
        {
            var result = await _service.GetIsrSiOnboardListByAsm( ASM_ID);
            return Ok(result);
        }

        [HttpGet("get-isr-si-previous-approval-history")]
        [Authorize]
        public async Task<IActionResult> GetIsrSiPreviousApprovalHistory([FromQuery] int ASM_ID, [FromQuery] string DESIG_CODE, [FromQuery] int ISR_SI_ID)
        {
            var result = await _service.GetIsrSiPreviousApprovalHistory(ASM_ID,DESIG_CODE,ISR_SI_ID);
            return Ok(result);
        }


        [HttpGet("get-isr-si-approval-list-mis")]
        [Authorize]
        public async Task<IActionResult> GetUspIsrSiApprovalListMis([FromQuery] int type, [FromQuery] int? asm_id, [FromQuery] string PROFILE)
        {
            var result = await _service.GetUspIsrSiApprovalListMis(type, asm_id, PROFILE   );
            return Ok(result);
        }

        [HttpGet("get-isr-si-route-approval-list-mis")]
        [Authorize]
        public async Task<IActionResult> GetUspIsrSiRouteApprovalListMis([FromQuery] int type, [FromQuery] int? asm_id, [FromQuery] string PROFILE)
        {
            var result = await _service.GetUspIsrSiRouteApprovalListMis(type, asm_id, PROFILE);
            return Ok(result);
        }
        [HttpGet("get-isr-si-route-visit-approval-list-mis")]
        [Authorize]
        public async Task<IActionResult> GetUspIsrSiRouteVisitApprovalListMis([FromQuery] int type, [FromQuery] int? asm_id, [FromQuery] string PROFILE)
        {
            var result = await _service.GetUspIsrSiRouteVisitApprovalListMis(type, asm_id, PROFILE);
            return Ok(result);
        }

        [HttpPost("isr-si-mis-approve-reject")]
        [Authorize]
        public async Task<IActionResult> IsrSiMISApproveReject([FromBody] IsrSiApproveRejectRequest request)
        {
            // ---------- Validation ----------
            if (request == null)
                return BadRequest(new { status = false, message = "Request body is required." });

            if (request.Action != 1 && request.Action != 2)
                return BadRequest(new { status = false, message = "Action must be 1 (Approve) or 2 (Reject)." });

            if (string.IsNullOrWhiteSpace(request.UspUserId))
                return BadRequest(new { status = false, message = "UspUserId is required." });

            var profile = request.Profile?.Trim().ToUpperInvariant
                ();
            if (profile != "ISR" && profile != "SI")
                return BadRequest(new { status = false, message = "Profile must be ISR or SI." });

            if (request.Keys == null || request.Keys.Count == 0)
                return BadRequest(new { status = false, message = "Please select at least one row." });

            foreach (var k in request.Keys)
            {
                if (!Enum.IsDefined(typeof(ApprovalDataType), k.DataType))
                    return BadRequest(new { status = false, message = $"DataType must be 0 ({profile}), 1 (Route) or 2 (Route Visit)." });

                if (k.AsmId <= 0)
                    return BadRequest(new { status = false, message = "AsmId is required." });

                if (k.DataType == ApprovalDataType.Route && string.IsNullOrWhiteSpace(k.RouteCode))
                    return BadRequest(new { status = false, message = "RouteCode is required for Route." });

                if (k.DataType != ApprovalDataType.Route && (k.KeyId == null || k.KeyId <= 0))
                    return BadRequest(new { status = false, message = $"KeyId ({profile} ID) is required for {profile} / Route Visit." });
            }

            // ---------- Save + Mail ----------
            try
            {
                var message = await _service.IsrSiApproveRejectAsync(
                    request.Action,
                    request.UspUserId,
                    profile,
                    request.Remarks,
                    request.Keys);

                return Ok(new { status = true, message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { status = false, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = false, message = "Error occurred, data not saved." });
            }
        }


        [HttpGet("get-isr-si-approval-list-mdm")]
        [Authorize]
        public async Task<IActionResult> GetUspIsrSiApprovalListMdm([FromQuery] int type, [FromQuery] int? asm_id, [FromQuery] string PROFILE)
        {
            var result = await _service.GetUspIsrSiApprovalListMdm(type, asm_id, PROFILE);
            return Ok(result);
        }

        [HttpGet("get-isr-si-route-approval-list-mdm")]
        [Authorize]
        public async Task<IActionResult> GetUspIsrSiRouteApprovalListMdm([FromQuery] int type, [FromQuery] int? asm_id, [FromQuery] string PROFILE)
        {
            var result = await _service.GetUspIsrSiRouteApprovalListMdm(type, asm_id, PROFILE);
            return Ok(result);
        }
        [HttpGet("get-isr-si-route-visit-approval-list-mdm")]
        //[Authorize]
        public async Task<IActionResult> GetUspIsrSiRouteVisitApprovalListMdm([FromQuery] int type, [FromQuery] int? asm_id, [FromQuery] string PROFILE)
        {
            var result = await _service.GetUspIsrSiRouteVisitApprovalListMdm(type, asm_id, PROFILE);
            return Ok(result);
        }

        [HttpPost("isr-si-mdm-approve-reject")]
        [Authorize]
        public async Task<IActionResult> IsrSiMDMApproveReject([FromBody] IsrSiApproveRejectRequest request)
        {
            // ---------- Validation ----------
            if (request == null)
                return BadRequest(new { status = false, message = "Request body is required." });

            if (request.Action != 1 && request.Action != 2)
                return BadRequest(new { status = false, message = "Action must be 1 (Approve) or 2 (Reject)." });

            if (string.IsNullOrWhiteSpace(request.UspUserId))
                return BadRequest(new { status = false, message = "UspUserId is required." });

            var profile = request.Profile?.Trim().ToUpperInvariant
                ();
            if (profile != "ISR" && profile != "SI")
                return BadRequest(new { status = false, message = "Profile must be ISR or SI." });

            if (request.Keys == null || request.Keys.Count == 0)
                return BadRequest(new { status = false, message = "Please select at least one row." });

            foreach (var k in request.Keys)
            {
                if (!Enum.IsDefined(typeof(ApprovalDataType), k.DataType))
                    return BadRequest(new { status = false, message = $"DataType must be 0 ({profile}), 1 (Route) or 2 (Route Visit)." });

                if (k.AsmId <= 0)
                    return BadRequest(new { status = false, message = "AsmId is required." });

                if (k.DataType == ApprovalDataType.Route && string.IsNullOrWhiteSpace(k.RouteCode))
                    return BadRequest(new { status = false, message = "RouteCode is required for Route." });

                if (k.DataType != ApprovalDataType.Route && (k.KeyId == null || k.KeyId <= 0))
                    return BadRequest(new { status = false, message = $"KeyId ({profile} ID) is required for {profile} / Route Visit." });
            }

            // ---------- Save + Mail ----------
            try
            {
                var message = await _service.IsrSiApproveRejectMDMAsync(
                    request.Action,
                    request.UspUserId,
                    profile,
                    request.Remarks,
                    request.Keys);

                return Ok(new { status = true, message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { status = false, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = false, message = "Error occurred, data not saved." });
            }
        }

        [HttpGet("get-isr-si-route-request")]
        //[Authorize]
        public async Task<IActionResult> GetRouteRequestReport([FromQuery] RouteRequestReportRequest request)
        {
            var result = await _service.GetRouteRequestReportAsync(request);
            return Ok(result);
        }

        [HttpPost("isr-si-route-request-action")]
         // [Authorize]
        public async Task<IActionResult> IsrSiMISApproveReject([FromQuery]int ISR_SI_ID, [FromQuery] string IS_ISR_SI, [FromQuery] int ROUTE_REQUEST_STATUS, [FromQuery] int ROUTE_APPROVE_NUMBER_HOS, [FromQuery] string? REMARKS)
        {
            // ---------- Validation ----------
            //IsrSiRouteRequestApproveReject(int ISR_SI_ID,string IS_ISR_SI, int ROUTE_REQUEST_STATUS,int ROUTE_APPROVE_NUMBER_HOS,string ?REMARKS)
            // ---------- Save + Mail ----------
            try
            {
                var message = await _service.IsrSiRouteRequestApproveReject(
                      ISR_SI_ID, IS_ISR_SI, ROUTE_REQUEST_STATUS, ROUTE_APPROVE_NUMBER_HOS, REMARKS);

                return Ok(new { status = true, message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { status = false, message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { status = false, message = "Error occurred, data not saved." });
            }
        }


        [HttpGet("get-asm-route-status-report")]
        //[Authorize]
        public async Task<IActionResult> GetRouteRequestReport([FromQuery] int ASM_ID, [FromQuery] string IS_ISR_SI)
        {
            var result = await _service.GetAsmRouteStatusReportAsync(ASM_ID,IS_ISR_SI);
            return Ok(result);
        }






    }
}
