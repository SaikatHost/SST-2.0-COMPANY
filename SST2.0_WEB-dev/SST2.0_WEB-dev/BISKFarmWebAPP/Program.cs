using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews().AddRazorRuntimeCompilation();
builder.Services.AddSession();

builder.Services.AddControllers();


var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

// Document paths returned by the onboarding API are stored outside wwwroot.
// Expose only that document root as read-only files for the authenticated UI.
var candidateDocumentRoots = new[]
{
    @"C:\BISK_FARM_API_NEW\Document\SST_DOCUMENT_ISR_SI",
    @"C:\BISK_FARM_API_NEW\Document\SST_DOCUMENT",
    @"C:\BISK_FARM_API_NEW\Document"
};

foreach (var docRoot in candidateDocumentRoots)
{
    if (Directory.Exists(docRoot))
    {
        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = new PhysicalFileProvider(docRoot),
            RequestPath = "/documents"
        });
    }
}

app.UseRouting();
app.UseSession();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Login}/{action=Index}/{id?}");

app.Run();
