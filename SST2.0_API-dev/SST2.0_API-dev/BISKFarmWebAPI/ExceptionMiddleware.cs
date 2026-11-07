namespace BISKFarm.WebApi
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;

        public ExceptionMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task Invoke(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.Message);
                context.Response.StatusCode = 500;
                context.Response.ContentType = "application/json";

                var response = new ApiResponse
                {
                    IsValid = false,
                    ErrorMsg = "An unexpected error occurred. Please try again later.",
                    StatusCode = 500,
                    StackTrace = null
                };

                await context.Response.WriteAsync(
                    System.Text.Json.JsonSerializer.Serialize(response)
                );
            }
        }
    }

}
