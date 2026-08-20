
using BISKFarm.Contracts.DTOs.Response.Product;
using BISKFarm.Domain.Interfaces.Repositories.Product;
using BISKFarm.Infrastructure.DataAccess;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation.Product
{
    public class ProductRepository : IProductRepository
    {
        private readonly AppDbContext _context;

        public ProductRepository(AppDbContext context)
        {
            _context = context;
        }

        public List<ProductResponseModel> GetProducts(long userId)
        {
                var targetData = _context.ITEM_MAST
                 .Select(prod => new ProductResponseModel
                 {
                     ITEM_ID = prod.ITEM_ID,
                     ITEM_CODE = prod.ITEM_CODE,
                     ITEM_DESC = prod.ITEM_DESC,

                     CONV_FACTOR = prod.CONV_FACTOR,
                     ITEM_CAT = prod.ITEM_CAT,

                     ITEM_CAT_NO = prod.ITEM_CAT_NO,
                     ITEM_STAT = prod.ITEM_STAT,
                     ITEM_BRAND = prod.ITEM_BRAND,
                     ITEM_SUB_CAT = prod.ITEM_SUB_CAT,
                     SUB_CAT_NO = prod.SUB_CAT_NO,
                     ITEM_SUB_CAT_NAME = prod.ITEM_SUB_CAT_NAME,
                     ITEM_SUB_CAT_DESC = prod.ITEM_SUB_CAT_DESC,
                     ITEM_VOL = prod.ITEM_VOL,
                     ITEM_WT = prod.ITEM_WT,
                     LAST_UPDATE_DATE = prod.LAST_UPDATE_DATE,
                     SYS_SL_NO = prod.SYS_SL_NO,
                     HSN_CODE = prod.HSN_CODE,
                     GST_PER = prod.GST_PER,
                     ALTER_FACT = prod.ALTER_FACT,
                     MOBILE_CAT = prod.MOBILE_CAT,
                     UMB_BRAND = prod.UMB_BRAND,
                    
                     BRAND_CODE = prod.BRAND_CODE,
                     VARIANT_CODE = prod.VARIANT_CODE,
                     SHELF_LIFE_DAYS = prod.SHELF_LIFE_DAYS,
                     RETAILER_MARGIN_PERC = prod.RETAILER_MARGIN_PERC,
                     CURR_MRP = prod.CURR_MRP
                 })
                .ToList();


            return targetData;
        }
       
    }
}
