using BISKFarm.Application.Service.Implementation.Target;
using BISKFarm.Application.Service.Interfaces.Product;
using BISKFarm.Application.Service.Interfaces.Target;
using BISKFarm.Contracts.DTOs.Response.Common;
using BISKFarm.Contracts.DTOs.Response.Product;
using BISKFarm.Contracts.DTOs.Response.Target;
using BISKFarm.WebApi.Controllers.Base;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarm.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductController : BaseController
    {
        private readonly IConfiguration _configuration;
        private readonly IProductService _productService;
        public ProductController(IConfiguration configuration, IProductService productService)
        {
            _configuration = configuration;
            _productService = productService;
        }
        [HttpGet]
        [Route("getAllProducts")]
        [Authorize]
        public IActionResult Index([FromQuery] long userId)
        {
            ResponseEntityModel result = new ResponseEntityModel();
            try
            {
                List<ProductResponseModel> dataList = _productService.GetProducts(userId);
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
    }
}
