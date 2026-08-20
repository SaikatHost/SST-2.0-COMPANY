using BISKFarm.Contracts.DTOs.Response.Product;
using BISKFarm.Contracts.DTOs.Response.Target;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories.Product
{
    public interface IProductRepository
    {
        List<ProductResponseModel> GetProducts(long userId);
    }
}
