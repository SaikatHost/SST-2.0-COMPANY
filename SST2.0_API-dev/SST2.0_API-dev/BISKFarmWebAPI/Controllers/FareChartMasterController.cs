using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.FareChart;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.WebApi.Controllers.RDSOrderEntry;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FareChartMasterController : ControllerBase
    {
        private readonly IFareChartMasterRepository _service;
        private readonly IFileStorageService _fileStorageService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<FareChartMasterController> _logger;
        public FareChartMasterController(IFareChartMasterRepository service, IFileStorageService fileStorageService, IConfiguration configuration, ILogger<FareChartMasterController> logger)
        {
            _service = service;
            _fileStorageService = fileStorageService;
            _configuration = configuration;
            _logger = logger;
        }

        [HttpGet("get-rds-town-list")]
        public async Task<IActionResult> GetRDSTownListBmAsmSo([FromQuery] int bmId, [FromQuery] int? asmId = null, [FromQuery] int? soId = null)
        {
            var result = await _service.GetRDSTownListBmAsmSo(bmId, asmId, soId);
            return Ok(result);
        }

        [HttpGet("get-fare-chart")]
        public async Task<IActionResult> GetFareChart(
              [FromQuery] int userId,
              [FromQuery] string groupCode,
              [FromQuery] int? bmId,
              [FromQuery] int? asmId,
              [FromQuery] int? soId,
              [FromQuery] int? isrId)
        {
            var (flags, fareChart) = await _service.GetFareChart(userId, groupCode, bmId, asmId, soId, isrId);

            return Ok(new
            {
                flags,
                fareChart
            });
        }
        [HttpPost("save-fare-chart")]
        public async Task<IActionResult> SaveFareChart([FromBody] FareChartSaveRequest request)
        {
            var action = request.Action?.ToUpper();

            if (action != "SAVE" && action != "SUBMIT")
                return BadRequest(new { status = 0, message = "Action must be SAVE or SUBMIT." });

            if (action == "SAVE" && (request.FareChart == null || request.FareChart.Count == 0))
                return BadRequest(new { status = 0, message = "Fare chart rows are required." });

            var result = await _service.SaveFareChart(request);

            if (result == null || (int)result.status != 1)
                return BadRequest(result);

            return Ok(result);
        }

        [HttpPost("fare-chart-approve")]
        public async Task<IActionResult> Approve([FromBody] FareChartApproveRequest req)
        {
            if (req.FcId <= 0)
                return BadRequest(new { success = false, message = "FcId is required." });

            if (req.BmId is null && req.AsmId is null && req.SoId is null && req.IsrId is null)
                return BadRequest(new { success = false, message = "Select at least one of BM, ASM or SO." });

            var rows = await _service.ApproveAsync(req);

           
            return Ok(new { success = true, message = "Fare chart approved.", rowsAffected = rows });
        }
        [HttpPost("fare-chart-unlock")]
        public async Task<IActionResult> Unlock([FromBody] FareChartApproveRequest req)
        {
            if (req.FcId <= 0)
                return BadRequest(new { success = false, message = "FcId is required." });

            if (req.BmId is null && req.AsmId is null && req.SoId is null && req.IsrId is null)
                return BadRequest(new { success = false, message = "Select at least one of BM, ASM or SO." });

            var rows = await _service.UnlockAsync(req);


            return Ok(new { success = true, message = "Fare chart approved.", rowsAffected = rows });
        }
        [HttpPost("fare-chart-bike-approve")]
        public async Task<IActionResult> BikeApproveUnapprove([FromBody] FareChartApproveRequest req)
        {
            if (req.FcId <= 0)
                return BadRequest(new { success = false, message = "FcId is required." });

            if (req.BmId is null && req.AsmId is null && req.SoId is null && req.IsrId is null)
                return BadRequest(new { success = false, message = "Select at least one of BM, ASM or SO." });

            var rows = await _service.BikeApproveUnapprove(req);


            return Ok(new { success = true, message = "Fare chart approved.", rowsAffected = rows });
        }

        [HttpGet("get-active-isr-si-by-asm")]
        public async Task<IActionResult> GetActiveIsrSiByAsmAsy([FromQuery] int asmId, [FromQuery] string action)
        {
            var result = await _service.GetActiveIsrSiByAsmAsy(asmId, action);
            return Ok(result);
        }

    }
}
