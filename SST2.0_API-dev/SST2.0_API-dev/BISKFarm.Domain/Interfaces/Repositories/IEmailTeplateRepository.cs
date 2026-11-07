using BISKFarm.Domain.Entities;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Domain.Interfaces.Repositories
{
    public interface IEmailTeplateRepository
    {
        SST2_sysEmailTemplates? GetEmailTemplate(string? templateUniqueKey);
    }
}
