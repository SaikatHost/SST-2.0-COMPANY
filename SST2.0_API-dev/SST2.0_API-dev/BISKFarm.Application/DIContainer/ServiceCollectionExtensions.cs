using BISKFarm.Application.Service.Implementation;
using BISKFarm.Application.Service.Implementation.Product;
using BISKFarm.Application.Service.Implementation.Score;
using BISKFarm.Application.Service.Implementation.Subsidy;
using BISKFarm.Application.Service.Implementation.Target;
using BISKFarm.Application.Service.Interfaces;
using BISKFarm.Application.Service.Interfaces.Product;
using BISKFarm.Application.Service.Interfaces.Score;
using BISKFarm.Application.Service.Interfaces.Subsidy;
using BISKFarm.Application.Service.Interfaces.Target;
using BISKFarm.Domain.Interfaces.Repositories;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BISKFarm.Application.DIContainer
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddService(this IServiceCollection services)
        {
            // Add services here...
            services.AddScoped<IReportGenerationServices, ReportGenerationServices>();
            services.AddScoped<IUserActivityService, UserActivityService>();
            services.AddScoped<IRoleBasedAccessControlService, RoleBasedAccessControlService>();
            services.AddScoped<IRDSOnboardingService, RDSOnboardingService>();
            services.AddScoped<ITargetService, TargetService>();
            services.AddScoped<IProductService, ProductService>();
            services.AddScoped<IScoreService, ScoreService>();
            services.AddScoped<ISubsidyService, SubsidyService>();


            //Saikat Mondal start
            //builder.Services.AddScoped<IMasterService, MasterService>();
            //builder.Services.AddScoped<IMasterRepositories, MasterRepositories>();
            //builder.Services.AddScoped<IDSOnboardingRepository, DSOnboardingRepository>();
            //builder.Services.AddScoped<IISRSIOnboardingRepository, ISRSIOnboardingRepository>();
            //builder.Services.AddScoped<IFileStorageService, FileStorageService>();
            //Saikat Mondal end



            return services;
        }
    }
}
