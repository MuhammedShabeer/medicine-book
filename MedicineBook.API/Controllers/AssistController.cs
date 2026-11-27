using MedicineBook.API.Data;
using MedicineBook.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;

namespace MedicineBook.API.Controllers
{
    [ApiController]
    public class AssistController : ControllerBase
    {
        private const string AssistContentKey = "HuloolAssist_Content";
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public AssistController(ApplicationDbContext context, IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        private string GetEventsFilePath()
        {
            var contentRoot = _environment.ContentRootPath ?? Directory.GetCurrentDirectory();
            var dir = Path.Combine(contentRoot, "App_Data", "assist");
            if (!Directory.Exists(dir))
            {
                Directory.CreateDirectory(dir);
            }
            return Path.Combine(dir, "assist-events.ndjson");
        }

        // GET: /api/assist/content and /api/spectra/content
        [HttpGet("api/assist/content")]
        [HttpGet("api/spectra/content")]
        [AllowAnonymous]
        public async Task<IActionResult> GetContent()
        {
            var setting = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Key == AssistContentKey);
            if (setting == null || string.IsNullOrWhiteSpace(setting.Value))
            {
                return NotFound(new { message = "No custom content pack published yet." });
            }

            try
            {
                var doc = JsonDocument.Parse(setting.Value);
                return Ok(doc.RootElement);
            }
            catch
            {
                return Content(setting.Value, "application/json");
            }
        }

        // POST: /api/assist/content and /api/spectra/content (Admins only)
        [HttpPost("api/assist/content")]
        [HttpPost("api/spectra/content")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SaveContent([FromBody] JsonElement packJson)
        {
            var rawJson = packJson.GetRawText();
            var setting = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Key == AssistContentKey);
            if (setting == null)
            {
                _context.SystemSettings.Add(new SystemSetting { Key = AssistContentKey, Value = rawJson });
            }
            else
            {
                setting.Value = rawJson;
                _context.SystemSettings.Update(setting);
            }

            await _context.SaveChangesAsync();
            return Ok(new { status = "Success", message = "Content pack published successfully." });
        }

        // POST: /api/assist/events and /api/spectra/events
        [HttpPost("api/assist/events")]
        [HttpPost("api/spectra/events")]
        [AllowAnonymous]
        public async Task<IActionResult> RecordEvents([FromBody] JsonElement body)
        {
            try
            {
                List<JsonElement> eventList = new List<JsonElement>();

                if (body.ValueKind == JsonValueKind.Array)
                {
                    foreach (var item in body.EnumerateArray())
                    {
                        eventList.Add(item);
                    }
                }
                else if (body.ValueKind == JsonValueKind.Object && body.TryGetProperty("events", out var eventsProp) && eventsProp.ValueKind == JsonValueKind.Array)
                {
                    foreach (var item in eventsProp.EnumerateArray())
                    {
                        eventList.Add(item);
                    }
                }

                if (eventList.Count > 0)
                {
                    var filePath = GetEventsFilePath();
                    var lines = eventList.Select(e => e.GetRawText());
                    await System.IO.File.AppendAllLinesAsync(filePath, lines);

                    // Also log notable events into UserActivityLog if authenticated
                    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                    if (!string.IsNullOrEmpty(userId))
                    {
                        foreach (var ev in eventList)
                        {
                            if (ev.TryGetProperty("name", out var nameProp) && nameProp.GetString() == "assist_search")
                            {
                                var q = ev.TryGetProperty("props", out var props) && props.TryGetProperty("q", out var qProp) ? qProp.GetString() : "search";
                                var mod = props.TryGetProperty("module", out var modProp) ? modProp.GetString() : "Assist";
                                _context.UserActivityLogs.Add(new UserActivityLog
                                {
                                    UserId = userId,
                                    ActionType = "Assist",
                                    Details = $"[{mod}] {q}",
                                    Timestamp = DateTime.UtcNow
                                });
                            }
                        }
                        await _context.SaveChangesAsync();
                    }
                }

                return Ok(new { stored = eventList.Count });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // GET: /api/assist/events and /api/spectra/events (Admins only)
        [HttpGet("api/assist/events")]
        [HttpGet("api/spectra/events")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetEvents([FromQuery] bool all = false)
        {
            var filePath = GetEventsFilePath();
            if (!System.IO.File.Exists(filePath))
            {
                return Ok(new List<object>());
            }

            var lines = await System.IO.File.ReadAllLinesAsync(filePath);
            var events = new List<JsonElement>();
            foreach (var line in lines)
            {
                if (!string.IsNullOrWhiteSpace(line))
                {
                    try
                    {
                        var doc = JsonDocument.Parse(line);
                        events.Add(doc.RootElement.Clone());
                    }
                    catch { }
                }
            }

            return Ok(events);
        }
    }
}
