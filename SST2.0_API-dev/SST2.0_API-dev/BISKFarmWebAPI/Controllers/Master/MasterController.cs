using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Contracts.Constants;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Response;
using BISKFarm.Contracts.DTOs.Response.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers.Master
{
    [Route("api/[controller]")]
    [ApiController]
    
    public class MasterController : ControllerBase
    {
        private readonly IMasterService _service;
        public MasterController(IMasterService service)
        {
            _service = service;
        }

        [HttpPost("GetHierarchy")]
        //[Authorize]
        public async Task<IActionResult> GetHierarchy( [FromBody] HierarchyRequest request)
        {
            var result = await _service.GetHierarchyList(request);
            return Ok(result);
        }

        [HttpGet("get-dS-onboard-request-list")]
        //[Authorize]
        public async Task<IActionResult> GetDSOnBoardRequestList([FromQuery] int asmID)
        {
            var result = await _service.GetDSOnBoardRequestList(asmID);
            return Ok(result);
        }
    }
}
