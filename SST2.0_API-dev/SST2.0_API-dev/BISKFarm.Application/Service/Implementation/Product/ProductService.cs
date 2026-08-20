using BISKFarm.Application.Service.Interfaces.Product;

using BISKFarm.Contracts.DTOs.Response.Product;
using BISKFarm.Domain.Interfaces.Repositories.Product;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Implementation.Product
{
    public class ProductService: IProductService
    {
        private readonly IProductRepository _iProductRepository;

        public ProductService(IProductRepository iProductRepository)
        {

            _iProductRepository = iProductRepository;
        }
        public List<ProductResponseModel> GetProducts(long userId)
        {

            return _iProductRepository.GetProducts(userId);
        }

       
    }
}
