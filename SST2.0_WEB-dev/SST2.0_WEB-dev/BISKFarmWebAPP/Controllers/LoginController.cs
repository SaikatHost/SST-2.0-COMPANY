using BISKFarmWebAPP.Models;

using Microsoft.AspNetCore.Mvc;

using System.Diagnostics;

namespace BISKFarmWebAPP.Controllers
{
    public class LoginController : Controller
    {
        private readonly ILogger<LoginController> _logger;

        public LoginController(ILogger<LoginController> logger)
        {
            _logger = logger;
        }

        public IActionResult Index()
        {
            return View();
        }

        public IActionResult ForgotPassword()
        {
            return View();
        }
        public IActionResult ChangePassword()
        {
            return View();
        }
        public IActionResult LogOut()
        {
            HttpContext.Session.Clear();
            // Just return a view or redirect to login
            return RedirectToAction("Index");
        }
    }
}
