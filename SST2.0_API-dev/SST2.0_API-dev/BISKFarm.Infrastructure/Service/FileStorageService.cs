using BISKFarm.Application.Service.Interfaces;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
namespace BISKFarm.Infrastructure.Service
{
    public class FileStorageService : IFileStorageService
    {

        public async Task<string?> SaveFileAsync(
        IFormFile? file,
        string folderPath)
        {
            if (file == null || file.Length == 0)
                return null;

            // Maximum 1 MB
            if (file.Length > 1024 * 1024)
            {
                throw new Exception(
                    $"File {file.FileName} cannot be more than 1 MB.");
            }

            // Create directory if it doesn't exist
            if (!Directory.Exists(folderPath))
            {
                Directory.CreateDirectory(folderPath);
            }

            // Get extension
            string extension = Path.GetExtension(file.FileName)
                                   .ToLowerInvariant();

            // Generate unique file name
            string uniqueFileName =
                $"{Guid.NewGuid():N}{extension}";

            string fullPath = Path.Combine(
                folderPath,
                uniqueFileName);

            // Save physical file
            await using var stream = new FileStream(
                fullPath,
                FileMode.CreateNew,
                FileAccess.Write,
                FileShare.None);

            await file.CopyToAsync(stream);

            // IMPORTANT:
            // Return only filename, NOT full path
            return uniqueFileName;
        }
    }
}
