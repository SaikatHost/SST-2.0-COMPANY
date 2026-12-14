using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.FareChart;
using BISKFarm.Contracts.DTOs.Request.Fjp;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.WebApi.Controllers.RDSOrderEntry;
using DocumentFormat.OpenXml.Wordprocessing;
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
              [FromQuery] int? rsmID,
              [FromQuery] int? bmID,
              [FromQuery] int? asmID,
              [FromQuery] int? soID,
              [FromQuery] int? isrID)
        {
            if (rsmID == null && bmID == null && asmID == null && soID == null && isrID == null)
                return BadRequest(new { message = "Select BM, ASM, SO or ISR." });

            try
            {
                var result = await _service.GetFJPMonthPlans(MonthNo, YearNo, rsmID, bmID, asmID, soID, isrID);
                return Ok(result);
            }
            catch (SqlException ex) when (ex.Number == 50000)   // message raised by the SP with RAISERROR
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("get-head-qtr")]
        public async Task<IActionResult> GetHeadQtr(
            [FromQuery] string? State, [FromQuery] int? BM_ID, [FromQuery] int? RSM_ID, [FromQuery] int? ASM_ID,
            [FromQuery] int? SO_ID, [FromQuery] int MonthNo, [FromQuery] int YearNo)
        {
            try
            {
                var result = await _service.GetHeadQtr(State, BM_ID, RSM_ID, ASM_ID, SO_ID, MonthNo, YearNo);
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
        [FromQuery] int? rsmId =null,
        [FromQuery] int? bmId = null,
        [FromQuery] int? asmId = null,
        [FromQuery] int? soId = null,
        [FromQuery] int? isrId = null)
        {
            try
            {
                var result = await _service.DeleteFjpDayPlanAsync(rsmId, bmId, asmId, soId, isrId, fjpDate, monthNo, yearNo);
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }


        [HttpGet("get-asm-market-work-by-date")]
        public async Task<IActionResult> GetAsmMarketWorkByDate(
            [FromQuery] int asmId,
            [FromQuery] DateTime fjpDate,
            [FromQuery] int monthNo,
            [FromQuery] int yearNo)
        {
            try
            {
                var result = await _service.GetAsmMarketWorkByDateAsync(asmId, fjpDate, monthNo, yearNo);
                return Ok(result);          // null when no Market Work entry
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpPost("submit-fjp")]
        public async Task<IActionResult> SubmitFjp([FromBody] SubmitFjpRequest request)
        {
            try
            {
                var result = await _service.SubmitFjpAsync(request);
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }


        [HttpPost("unlock-fjp")]
        public async Task<IActionResult> UnlockFjp([FromBody] UnlockFjpRequest request)
        {
            try
            {
                var result = await _service.UnlockFjpAsync(request);
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
        [HttpGet("get-misc-expense")]
        public async Task<IActionResult> GetMiscExpense(
                [FromQuery] int monthNo,
                [FromQuery] int yearNo,
                [FromQuery] int? rsmId = null,
                [FromQuery] int? bmId = null,
                [FromQuery] int? asmId = null,
                [FromQuery] int? soId = null)
        {
            try
            {
                var result = await _service.GetMiscExpenseAsync(rsmId, bmId, asmId, soId, monthNo, yearNo);
                return Ok(result);
            }
            catch (SqlException ex) when (ex.Number == 50000)   // RAISERROR from the SP
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpGet("get-miscellaneous-expenses-type")]
        public async Task<IActionResult> GetMiscellaneousExpensesType([FromQuery] string GroupCode)
        {
            var result = await _service.GetMiscellaneousExpensesTypeAsync(GroupCode);
            return Ok(result);
        }

        [HttpPost("insert-update-delete-submit-MiscExpense")]
        public async Task<IActionResult> SaveMiscExpense([FromBody] MiscellaneousEntryRequest request)
        {
            try
            {
                var result = await _service.SaveMiscExpenseAsync(request);
                return result.Success ? Ok(result) : BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        [HttpGet("get-ter-report")]
        [ProducesResponseType(typeof(TerReportResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetTerReport([FromQuery] TerReportRequest request)
        {
            if (new[] { request.RsmId, request.BmId, request.AsmId, request.SoId }.All(id => (id ?? 0) <= 0))
                return BadRequest(new { message = "Pass one of RsmId, BmId, AsmId or SoId." });
            if (request.Month is < 1 or > 12)
                return BadRequest(new { message = "Month must be between 1 and 12." });
            if (request.Year is < 2000 or > 2100)
                return BadRequest(new { message = "Year is invalid." });

            try
            {
                var result = await _service.GetTerReportAsync(request);

                if (result.Days.Count == 0)
                    return NotFound(new { message = "No submitted FJP found for this employee and month." });

                return Ok(result);
            }
            catch (Exception ex)
            {
                // Replace with _commonRepository.addSysLog(...) if you prefer the SST2 sys log.
                _logger.LogError(ex, "TER report failed. RSM={RsmId} BM={BmId} ASM={AsmId} SO={SoId} {Month}/{Year}",
                    request.RsmId, request.BmId, request.AsmId, request.SoId, request.Month, request.Year);

                return StatusCode(StatusCodes.Status500InternalServerError,
                    new { message = "Failed to generate TER report." });
            }
        }

        [HttpGet("get-bm-market-work-by-date")]
        public async Task<IActionResult> GetBmMarketWorkByDate(
           [FromQuery] int bmId,
           [FromQuery] DateTime fjpDate,
           [FromQuery] int monthNo,
           [FromQuery] int yearNo)
        {
            try
            {
                var result = await _service.GetBmMarketWorkByDateAsync(bmId, fjpDate, monthNo, yearNo);
                return Ok(result);          // null when no Market Work entry
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }


    }

}
