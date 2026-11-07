using BISKFarm.Domain.Entities;
using BISKFarm.Domain.Interfaces.Repositories;
using BISKFarm.Infrastructure.DataAccess;

using Microsoft.Extensions.Logging;

using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Infrastructure.Repository.Implementation
{
    public class EmailTeplateRepository : IEmailTeplateRepository
    {
        private readonly AppDbContext _context;

        public EmailTeplateRepository(AppDbContext context)
        {
            _context = context;
        }
        public SST2_sysEmailTemplates? GetEmailTemplate(string? templateUniqueKey)
        {
            if (!string.IsNullOrEmpty(templateUniqueKey))
            {
                var data = _context.SST2_SysEmailTemplates.Where(r => r.TemplateKey == templateUniqueKey).FirstOrDefault();
                return data;
            }
            return null;
        }
    }
}
