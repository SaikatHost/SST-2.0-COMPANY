using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class TargetController : Controller
    {

        private readonly ILogger<TargetController> _logger;

        public TargetController(ILogger<TargetController> logger)
        {
            _logger = logger;
        }
        // GET: TargetController
        public IActionResult Index()
        {
            return View();
        }

        // GET: TargetController/Details/5
        public IActionResult Details(int id)
        {
            return View();
        }

        // GET: TargetController/Create
        public IActionResult Create()
        {
            return View();
        }

        // POST: TargetController/Create
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Create(IFormCollection collection)
        {
            try
            {
                return RedirectToAction(nameof(Index));
            }
            catch
            {
                return View();
            }
        }

        // GET: TargetController/Edit/5
        public IActionResult Edit(int id)
        {
            return View();
        }

        // POST: TargetController/Edit/5
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Edit(int id, IFormCollection collection)
        {
            try
            {
                return RedirectToAction(nameof(Index));
            }
            catch
            {
                return View();
            }
        }

        // GET: TargetController/Delete/5
        public IActionResult Delete(int id)
        {
            return View();
        }

        // POST: TargetController/Delete/5
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult Delete(int id, IFormCollection collection)
        {
            try
            {
                return RedirectToAction(nameof(Index));
            }
            catch
            {
                return View();
            }
        }
    }
}
