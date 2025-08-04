using System.ComponentModel.DataAnnotations;

namespace CustomerSupportPortal.API.Models
{
    public class Customer
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        [StringLength(20)]
        public string PhoneNumber { get; set; } = string.Empty;
        
        [Required]
        [StringLength(100)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        
        [StringLength(200)]
        public string? Address { get; set; }
        
        [StringLength(50)]
        public string? AccountType { get; set; }
        
        [StringLength(20)]
        public string? CustomerStatus { get; set; }
        
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        
        public DateTime? LastContactDate { get; set; }
        
        [StringLength(500)]
        public string? Notes { get; set; }
        
        // Navigation property
        public virtual ICollection<CallLog> CallLogs { get; set; } = new List<CallLog>();
    }
}