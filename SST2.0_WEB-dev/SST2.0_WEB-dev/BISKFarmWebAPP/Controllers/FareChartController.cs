using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace BISKFarmWebAPP.Controllers
{
    public class FareChartController : Controller
    {
        private static readonly HttpClient Http = new HttpClient { Timeout = TimeSpan.FromSeconds(15) };
        private readonly IConfiguration _config;

        public FareChartController(IConfiguration config)
        {
            _config = config;
        }

        public IActionResult Index()
        {
            return View();
        }

        // GET /FareChart/GetDistance?from=Akra, WEST BENGAL, India&to=Amtala, WEST BENGAL, India&halt=...
        // Calls Google Distance Matrix server-side (browser calls are blocked by CORS).
        // Km = From -> To  +  (To -> Halt, only when Halt is given and is not the To town)
        // Each leg is rounded to whole Km; a 0 Km leg counts as 1 Km.
        // Returns { km, fromToKm, toHaltKm }.
        [HttpGet]
        public async Task<IActionResult> GetDistance(string from, string to, string? halt)
        {
            if (string.IsNullOrWhiteSpace(from) || string.IsNullOrWhiteSpace(to))
                return BadRequest(new { message = "From and To are required" });

            var key = _config["GoogleMaps:ApiKey"];
            if (string.IsNullOrWhiteSpace(key))
                return StatusCode(500, new { message = "Google Maps API key is not configured" });

            try
            {
                var fromToKm = await GetLegKm(from, to, key);
                if (fromToKm == null)
                    return NotFound(new { message = "Distance not found" });

                var toHaltKm = 0;
                var haltIsOther = !string.IsNullOrWhiteSpace(halt)
                                  && !string.Equals(halt.Trim(), to.Trim(), StringComparison.OrdinalIgnoreCase);
                if (haltIsOther)
                {
                    var leg = await GetLegKm(to, halt!, key);
                    if (leg == null)
                        return NotFound(new { message = "Night halt distance not found" });
                    toHaltKm = leg.Value;
                }

                return Json(new { km = fromToKm.Value + toHaltKm, fromToKm = fromToKm.Value, toHaltKm });
            }
            catch (Exception)
            {
                return StatusCode(502, new { message = "Could not reach Google Maps" });
            }
        }

        // One Google Distance Matrix leg in whole Km (min 1), or null if Google can't find a route.
        private static async Task<int?> GetLegKm(string origin, string destination, string key)
        {
            var url = "https://maps.googleapis.com/maps/api/distancematrix/json"
                    + "?origins=" + Uri.EscapeDataString(origin.Trim())
                    + "&destinations=" + Uri.EscapeDataString(destination.Trim())
                    + "&departure_time=now"
                    + "&key=" + Uri.EscapeDataString(key);

            using var doc = JsonDocument.Parse(await Http.GetStringAsync(url));
            var root = doc.RootElement;
            if (root.GetProperty("status").GetString() != "OK") return null;

            var element = root.GetProperty("rows")[0].GetProperty("elements")[0];
            if (element.GetProperty("status").GetString() != "OK") return null;

            var km = (int)Math.Round(element.GetProperty("distance").GetProperty("value").GetDouble() / 1000);
            return km == 0 ? 1 : km;
        }
    }
}
