
using BISKFarm.Contracts.DTOs.Response.Product;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces.Product
{
    public interface IProductService
    {
        List<ProductResponseModel> GetProducts(long userId);
    }
}
