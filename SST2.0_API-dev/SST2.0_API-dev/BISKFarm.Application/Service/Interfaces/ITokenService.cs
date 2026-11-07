using BISKFarm.Contracts.DTOs.Response;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces
{
    public interface ITokenService
    {
        string? GenerateToken(UserTokenBuilderModel data);
    }
}
