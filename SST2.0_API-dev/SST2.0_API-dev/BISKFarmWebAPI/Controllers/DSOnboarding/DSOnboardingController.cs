using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.DSOnboarding;
using BISKFarm.Domain.Interfaces.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using BISKFarm.Application.Service.Interfaces;

namespace BISKFarm.WebApi.Controllers.DSOnboarding
{
    [Route("api/[controller]")]
    [ApiController]
    public class DSOnboardingController : ControllerBase
    {
        private readonly IDSOnboardingRepository _service;
        private readonly IFileStorageService _fileStorageService;
        private readonly IConfiguration _configuration;
        public DSOnboardingController(IDSOnboardingRepository service, IFileStorageService fileStorageService, IConfiguration configuration)
        {
            _service = service;
            _fileStorageService = fileStorageService;
            _configuration = configuration;
        }

        [HttpGet("get-existing-dS-List")]
        //[Authorize]
        public async Task<IActionResult> GetExistingDSList([FromQuery] int DS_ID)
        {
            var result = await _service.GetExistingDSList(DS_ID);
            return Ok(result);
        }
        [HttpGet("get-town-List-by-rds")]
        //[Authorize]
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
        //[Authorize]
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
         [FromQuery] int rdsId, [FromQuery] int dsId)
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
                    .FinalDSOnboardingSubmit(rdsId,dsId);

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
        public async Task<IActionResult> GetDSPermissionsList([FromQuery] int RDS_ID,[FromQuery]int? DS_ID)
        {
            var result = await _service.GetDSPermissionsList( RDS_ID, DS_ID);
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


    }



}
