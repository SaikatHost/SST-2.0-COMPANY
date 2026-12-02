using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.DTOs.Request.RdsOrderSave;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.WebApi.Controllers.DSOnboarding;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers.RDSOrderEntry
{
    [Route("api/[controller]")]
    [ApiController]
    public class RDSOrderEntryController : ControllerBase
    {
        private readonly IRDSOrderEntryRepository _service;
        private readonly IFileStorageService _fileStorageService;
        private readonly IConfiguration _configuration;
        private readonly ILogger<RDSOrderEntryController> _logger;
        public RDSOrderEntryController(IRDSOrderEntryRepository service, IFileStorageService fileStorageService, IConfiguration configuration, ILogger<RDSOrderEntryController> logger)
        {
            _service = service;
            _fileStorageService = fileStorageService;
            _configuration = configuration;
            _logger = logger;
        }

        [HttpGet("get-rds-order-no")]
        [Authorize]
        public async Task<IActionResult> GetRDSOrderNo(
              [FromQuery] int MonthNo,
              [FromQuery] int YearNo,
              [FromQuery] int rdsID,                            
              [FromQuery] bool? IsUpload = true)
        {
            var result = await _service.GetRDSOrderNo(MonthNo, YearNo, rdsID, IsUpload);
            return Ok(result);
        }
        [HttpGet("get-rds-sch-b-days")]
        [Authorize]
        public async Task<IActionResult> GetRDSSchBDays([FromQuery] int rdsID)
        {
        
            var result = await _service.GetRDSSchBDays( rdsID);
            return Ok(result);
        }

        [HttpGet("get-rds-order-view")]
        [Authorize]
        public async Task<IActionResult> GetRDSOrderView([FromQuery] string orderNo, [FromQuery] int rdsID)
        {
            if (string.IsNullOrWhiteSpace(orderNo) || rdsID <= 0)
                return BadRequest(new { message = "OrderNo and rdsID are required." });

            var result = await _service.GetRDSOrderView(orderNo, rdsID);

            if (result.Header == null && !result.Items.Any())
                return NotFound(new { message = "Order not found." });

            return Ok(result);
        }

        [HttpGet("get-rds-order-entry")]
        [Authorize]
        public async Task<IActionResult> GetRDSSchBDays([FromQuery]int RDS_ID, [FromQuery] int NormDays)
        {
            //GetRDSOrderEntry(int RDS_ID,int NormDays)
            var result = await _service.GetRDSOrderEntry(RDS_ID, NormDays);
            return Ok(result);
        }
        [HttpPost("save-rds-order")]
        [Authorize]
        public async Task<IActionResult> SaveRdsOrder([FromBody] RdsOrderSaveRequest request)
        {
            var (success, message, data) = await _service.Save_RDS_Order(request);

            if (!success)
                return BadRequest(new { success, message });

            return Ok(new { success, message, data });
        }
        [HttpPost("submit-rds-order")]
        [Authorize]
        public async Task<IActionResult> SubmitRdsOrder([FromBody] RdsOrderSaveRequest request)
        {
            var (success, message, data) = await _service. Submit_RDS_Order(request);

            if (!success)
                return BadRequest(new { success, message });

            return Ok(new { success, message, data });
        }
        [HttpPost("resend-rds-order-mail")]
        [Authorize]
        public async Task<IActionResult> ResendRdsOrderMail([FromBody] RdsOrderResendRequest request)
        {
            var (success, message) = await _service.Resend_RDS_Order_Mail(request.RdsId, request.RdsOrderNo);

            if (!success)
                return BadRequest(new { success, message });

            return Ok(new { success, message });
        }
    }
}
