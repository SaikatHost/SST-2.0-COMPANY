using BISKFarm.Contracts.DTOs.Common;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.Service.Interfaces.Core
{
    public interface IEmailService
    {
        Task SendEmailAsync(EmailRequest request);

    }

}