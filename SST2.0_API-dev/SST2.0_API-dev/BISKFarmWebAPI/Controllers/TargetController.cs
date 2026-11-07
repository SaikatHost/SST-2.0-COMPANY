using BISKFarm.Application.Service.Interfaces.Target;
using BISKFarm.Contracts.DTOs.Request;
using BISKFarm.Contracts.DTOs.Request.Target;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Target;
using BISKFarm.WebApi.Controllers.Base;
using CsvHelper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Globalization;
using System.Text.Json;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TargetController : BaseController
    {
        private readonly IConfiguration _configuration;
        private readonly ITargetService _iTargetService;

        public TargetController(IConfiguration configuration, ITargetService iTargetService)
        {
            _configuration = configuration;
            _iTargetService = iTargetService;
        }

        [HttpGet]
        [Route("getAllTargetList")]
        [Authorize]
        public IActionResult getAllTargetList([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<TargetListResponseModel> dataList = _iTargetService.GetTargets(userId);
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
        [Route("uploadTarget")]
        [Authorize]
        public IActionResult uploadTarget([FromForm] TargetRequest Data)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                if (Data.EXCEL_FILE == null || Data.EXCEL_FILE.Length == 0)
                    return BadRequest("CSV file is required.");

                using var reader = new StreamReader(Data.EXCEL_FILE.OpenReadStream());
                using var csv = new CsvReader(reader, CultureInfo.InvariantCulture);
                TargetFormRequest targetFormRequest = new TargetFormRequest();
                targetFormRequest.SOURCE_ID=Data.SOURCE_ID;
                targetFormRequest.csvData=csv.GetRecords<TargetCsvModel>().ToList();
               
                //if (Data.EXCEL_FILE != null)
                //{
                //    //string? PANFileName = this.UploadFileRDSSuperProfile(Data.EXCEL_FILE);
                    
                //}

                result = _iTargetService.UploadTarget(targetFormRequest);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                throw;
            }
            return Ok(result);
        }


        private string? UploadFileRDSSuperProfile(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return null;

            string? rootUploadPath = Path.Combine(Directory.GetCurrentDirectory(), "UploadedFiles/target");
            string? monthlyFolder = DateTime.Now.ToString("yyyy-MM");
            string? uploadPath = Path.Combine(rootUploadPath, monthlyFolder);

            if (!Directory.Exists(uploadPath))
                Directory.CreateDirectory(uploadPath);

            string? fileExtension = Path.GetExtension(file.FileName);
            string? uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
            string? fullPath = Path.Combine(uploadPath, uniqueFileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                file.CopyTo(stream);
            }

            string? relativePath = Path.Combine(monthlyFolder, uniqueFileName).Replace("\\", "/");
            return relativePath;
        }
    }
}
