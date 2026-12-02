using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.Fjp;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.WebApi.Controllers.RDSOrderEntry;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace BISKFarm.WebApi.Controllers.FJPEntry
{
    [Route("api/[controller]")]
    [ApiController]
    public class FJPEntryController : ControllerBase
    {
        private readonly IFJPEntryRepository _service;
        private readonly IFileStorageService _fileStorageService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<FJPEntryController> _logger;
        public FJPEntryController(IFJPEntryRepository service, IFileStorageService fileStorageService, IConfiguration configuration, ILogger<FJPEntryController> logger)
        {
            _service = service;
            _fileStorageService = fileStorageService;
            _configuration = configuration;
            _logger = logger;
        }
        [HttpGet("get-fjp-month-plans")]
        //[Authorize]
        public async Task<IActionResult> GetFJPMonthPlans(
              [FromQuery] int MonthNo,
              [FromQuery] int YearNo,
              [FromQuery] int? bmID,
              [FromQuery] int? asmID,
              [FromQuery] int? soID,
              [FromQuery] int? isrID)
        {
            if (bmID == null && asmID == null && soID == null && isrID == null)
                return BadRequest(new { message = "Select BM, ASM, SO or ISR." });

            try
            {
                var result = await _service.GetFJPMonthPlans(MonthNo, YearNo, bmID, asmID, soID, isrID);
                return Ok(result);
            }
            catch (SqlException ex) when (ex.Number == 50000)   // message raised by the SP with RAISERROR
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("get-head-qtr")]
        public async Task<IActionResult> GetHeadQtr(
            [FromQuery] string State, [FromQuery] int? BM_ID, [FromQuery] int? ASM_ID,
            [FromQuery] int? SO_ID, [FromQuery] int MonthNo, [FromQuery] int YearNo)
        {
            try
            {
                var result = await _service.GetHeadQtr(State, BM_ID, ASM_ID, SO_ID, MonthNo, YearNo);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }


        [HttpGet("get-da-ta-bm-asm-so-isr")]
        public async Task<IActionResult> GetDaTa([FromQuery] DaTaRequest req)
        {
            try
            {
                var result = await _service.GetDaTa(req);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
        [HttpGet("get-rds-super-byso")]
        public async Task<IActionResult> GetRdsSuperBySO([FromQuery] int? soId = null, [FromQuery] bool superOnly = false)
        {
            try
            {
                var result = await _service.GetRdsSuperBySOAsync(soId, superOnly);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }
        [HttpGet("get-super-sub-town-by-super")]
        public async Task<IActionResult> GetRdsSubTownByRDS([FromQuery] int rdsId)
        {
            try
            {
                var result = await _service.GetRdsSubTownByRDSAsync(rdsId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }
        [HttpGet("get-active-route-by-rds")]
        public async Task<IActionResult> GetActiveRouteByRDS([FromQuery] int rdsId)
        {
            try
            {
                var result = await _service.GetActiveRouteByRDSAsync(rdsId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }
        [HttpGet("get-last-fjp-contact-by-rds")]
        public async Task<IActionResult> GetLastFjpContactByRDS(
            [FromQuery] int rdsId,
            [FromQuery] int? asmId = null,
            [FromQuery] int? soId = null)
        {
            try
            {
                var result = await _service.GetLastFjpContactByRDSAsync(rdsId, asmId, soId);
                return Ok(result ?? new { cont_person = "", cont_no = "" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpGet("get-leave-type-list")]
        public async Task<IActionResult> GetLeaveTypeList(
                [FromQuery] int userId,
                [FromQuery] int? asmId = null,
                [FromQuery] int? soId = null)
        {
            try
            {
                var result = await _service.GetLeaveTypeListAsync(userId, asmId, soId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpPost("save-fjp")]
        public async Task<IActionResult> SaveFjp([FromBody] SaveFjpRequest request)
        {
            try
            {
                var result = await _service.SaveFjpAsync(request);
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
        [HttpDelete("delete-fjp-day-plan")]
        public async Task<IActionResult> DeleteFjpDayPlan(
        [FromQuery] DateTime fjpDate,
        [FromQuery] int monthNo,
        [FromQuery] int yearNo,
        [FromQuery] int? bmId = null,
        [FromQuery] int? asmId = null,
        [FromQuery] int? soId = null,
        [FromQuery] int? isrId = null)
        {
            try
            {
                var result = await _service.DeleteFjpDayPlanAsync(bmId, asmId, soId, isrId, fjpDate, monthNo, yearNo);
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

    }
}
